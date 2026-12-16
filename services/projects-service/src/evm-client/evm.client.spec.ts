import { BadGatewayException, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EvmClient } from './evm.client';
import { EvmEvaluation } from './evm.types';

const EVM_URL = 'http://evm-service:3001';
const TIMEOUT_MS = 1500;

const DEVELOPMENT = {
  name: 'Development',
  budgetAtCompletion: 20000,
  plannedProgressPercent: 50,
  actualProgressPercent: 40,
  actualCost: 10000,
};

function configWith(values: Record<string, unknown>): ConfigService {
  return {
    getOrThrow: (key: string) => values[key],
    get: (key: string, defaultValue: unknown) => values[key] ?? defaultValue,
  } as unknown as ConfigService;
}

function namedError(name: string): Error {
  const error = new Error(name);
  error.name = name;
  return error;
}

describe('EvmClient', () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch');
  const client = new EvmClient(
    configWith({ EVM_SERVICE_URL: EVM_URL, EVM_SERVICE_TIMEOUT_MS: TIMEOUT_MS }),
  );

  beforeAll(() => jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined));
  beforeEach(() => fetchMock.mockReset());
  afterAll(() => jest.restoreAllMocks());

  it('POSTs the activities to /evm/evaluate with a timeout and returns the evaluation', async () => {
    const evaluation = { activities: [], project: {} } as unknown as EvmEvaluation;
    fetchMock.mockResolvedValue(new Response(JSON.stringify(evaluation), { status: 200 }));

    await expect(client.evaluate([DEVELOPMENT])).resolves.toEqual(evaluation);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${EVM_URL}/evm/evaluate`);
    expect(init).toMatchObject({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activities: [DEVELOPMENT] }),
    });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('503 when evm-service is not reachable', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));

    const error = await client.evaluate([]).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ServiceUnavailableException);
    expect((error as Error).message).toBe('evm-service is not available');
  });

  it('503 when the failure is not even an Error object', async () => {
    fetchMock.mockRejectedValue('connection reset');

    await expect(client.evaluate([])).rejects.toThrow(ServiceUnavailableException);
  });

  it('503 with the waiting time when evm-service times out', async () => {
    fetchMock.mockRejectedValue(namedError('TimeoutError'));

    await expect(client.evaluate([])).rejects.toThrow(
      new ServiceUnavailableException(`evm-service did not respond within ${TIMEOUT_MS} ms`),
    );
  });

  it('502 when evm-service answers with an error status', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 500 }));

    await expect(client.evaluate([])).rejects.toThrow(
      new BadGatewayException('evm-service answered with status 500'),
    );
  });

  it('502 when evm-service answers with invalid JSON', async () => {
    fetchMock.mockResolvedValue(new Response('not json', { status: 200 }));

    await expect(client.evaluate([])).rejects.toThrow(BadGatewayException);
  });

  it('uses a 5 second timeout when none is configured', () => {
    expect(() => new EvmClient(configWith({ EVM_SERVICE_URL: EVM_URL }))).not.toThrow();
  });

  it.each([['0'], ['-1'], ['abc'], ['1.5']])('refuses to start with timeout "%s"', (timeout) => {
    expect(
      () =>
        new EvmClient(configWith({ EVM_SERVICE_URL: EVM_URL, EVM_SERVICE_TIMEOUT_MS: timeout })),
    ).toThrow('EVM_SERVICE_TIMEOUT_MS must be a positive integer');
  });
});
