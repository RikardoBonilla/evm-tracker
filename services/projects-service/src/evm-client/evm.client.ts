import {
  BadGatewayException,
  HttpException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DEFAULT_EVM_SERVICE_TIMEOUT_MS,
  EVALUATE_PATH,
  EVM_SERVICE_TIMEOUT_MS_ENV,
  EVM_SERVICE_URL_ENV,
} from './evm-client.constants';
import { EvmActivityInput, EvmEvaluation } from './evm.types';

const TIMEOUT_ERROR = 'TimeoutError';
const INVALID_JSON_ERROR = 'SyntaxError';

/**
 * Reads error.name without instanceof: errors thrown inside Node's fetch (TimeoutError, SyntaxError)
 * can come from another JavaScript realm, where instanceof Error is false.
 */
function errorName(error: unknown): string {
  return typeof error === 'object' && error !== null && 'name' in error ? String(error.name) : '';
}

function parseTimeout(value: unknown): number {
  const timeoutMs = Number(value);
  if (!Number.isInteger(timeoutMs) || timeoutMs <= 0) {
    throw new Error(`${EVM_SERVICE_TIMEOUT_MS_ENV} must be a positive integer, got "${value}"`);
  }
  return timeoutMs;
}

/** Calls evm-service. Failures become HTTP errors this service can return as they are. */
@Injectable()
export class EvmClient {
  private readonly logger = new Logger(EvmClient.name);
  private readonly evaluateUrl: string;
  private readonly timeoutMs: number;

  constructor(config: ConfigService) {
    this.evaluateUrl = new URL(EVALUATE_PATH, config.getOrThrow<string>(EVM_SERVICE_URL_ENV)).href;
    this.timeoutMs = parseTimeout(
      config.get(EVM_SERVICE_TIMEOUT_MS_ENV, DEFAULT_EVM_SERVICE_TIMEOUT_MS),
    );
  }

  async evaluate(activities: EvmActivityInput[]): Promise<EvmEvaluation> {
    try {
      const response = await fetch(this.evaluateUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activities }),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      if (!response.ok) {
        throw new BadGatewayException(`evm-service answered with status ${response.status}`);
      }
      return (await response.json()) as EvmEvaluation;
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  /**
   * 503 when evm-service is down or too slow: the dependency is not available.
   * 502 when it answers but the answer is unusable: it is available, but wrong.
   */
  private toHttpError(error: unknown): HttpException {
    if (error instanceof HttpException) {
      this.logger.error(error.message);
      return error;
    }
    const name = errorName(error);
    const detail = String(error);
    if (name === INVALID_JSON_ERROR) {
      this.logger.error('evm-service answered with invalid JSON', detail);
      return new BadGatewayException('evm-service answered with an invalid response');
    }
    const message =
      name === TIMEOUT_ERROR
        ? `evm-service did not respond within ${this.timeoutMs} ms`
        : 'evm-service is not available';
    this.logger.error(message, detail);
    return new ServiceUnavailableException(message);
  }
}
