import { ApiError, errorMessage, NO_RESPONSE_MESSAGE, request } from './http';

jest.mock('../config/api-url', () => ({ API_URL: 'http://api.test' }));

const fetchMock = jest.fn();
globalThis.fetch = fetchMock;

const jsonResponse = (status: number, body: unknown) =>
  ({ ok: status < 400, status, json: async () => body }) as Response;

describe('request', () => {
  beforeEach(() => fetchMock.mockReset());

  it('sends JSON to the API URL and returns the parsed body', async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { id: 'p1' }));

    await expect(request('POST', '/projects', { name: 'Website' })).resolves.toEqual({ id: 'p1' });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.test/projects',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"name":"Website"}',
      }),
    );
  });

  it('sends no body or content type on GET', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, []));

    await request('GET', '/projects');

    expect(fetchMock.mock.calls[0][1]).toMatchObject({ headers: undefined, body: undefined });
  });

  it('returns nothing for 204 No Content', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 204 } as Response);

    await expect(request('DELETE', '/projects/p1')).resolves.toBeUndefined();
  });

  it('turns an API error into an ApiError with the API message (e.g. the 503)', async () => {
    fetchMock.mockResolvedValue(jsonResponse(503, { message: 'evm-service is not available' }));

    const error = await request('GET', '/projects/p1/indicators').catch((caught) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 503, message: 'evm-service is not available' });
  });

  it('an error without a JSON body still has a message', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => {
        throw new SyntaxError('not json');
      },
    } as unknown as Response);

    await expect(request('GET', '/projects')).rejects.toMatchObject({
      status: 500,
      message: 'Request failed with status 500',
    });
  });

  it('gives up when the server does not answer in time', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) =>
          init.signal?.addEventListener('abort', () => reject(new Error('aborted'))),
        ),
    );

    const pending = request('GET', '/projects').catch((caught) => caught);
    jest.advanceTimersByTime(10_000);

    await expect(pending).resolves.toMatchObject({ status: 0, message: NO_RESPONSE_MESSAGE });
    jest.useRealTimers();
  });

  it('no answer at all (server down, wrong URL) explains what to check', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    await expect(request('GET', '/projects')).rejects.toMatchObject({
      status: 0,
      message: NO_RESPONSE_MESSAGE,
    });
  });
});

describe('errorMessage', () => {
  it('joins validation messages, one per line', () => {
    expect(
      errorMessage({ message: ['name should not be empty', 'BAC must be positive'] }, 400),
    ).toBe('name should not be empty\nBAC must be positive');
  });

  it('falls back to the status when there is no message', () => {
    expect(errorMessage(null, 404)).toBe('Request failed with status 404');
    expect(errorMessage({ message: 42 }, 400)).toBe('Request failed with status 400');
  });
});
