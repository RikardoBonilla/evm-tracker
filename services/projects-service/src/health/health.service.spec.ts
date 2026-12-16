import { ServiceUnavailableException } from '@nestjs/common';
import { Connection, ConnectionStates } from 'mongoose';
import { DATABASE_PING_TIMEOUT_MS } from './health.constants';
import { HealthService } from './health.service';

function fakeConnection(readyState: ConnectionStates, ping: () => Promise<unknown>): Connection {
  return { readyState, db: { admin: () => ({ ping }) } } as unknown as Connection;
}

describe('HealthService', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('reports ok when MongoDB is connected and answers the ping', async () => {
    const service = new HealthService(
      fakeConnection(ConnectionStates.connected, () => Promise.resolve({ ok: 1 })),
    );
    await expect(service.check()).resolves.toEqual({ status: 'ok', database: 'up' });
  });

  it('answers 503 without pinging when Mongoose is not connected', async () => {
    const ping = jest.fn();
    const service = new HealthService(fakeConnection(ConnectionStates.disconnected, ping));
    await expect(service.check()).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(ping).not.toHaveBeenCalled();
  });

  it('answers 503 when the connection has no database handle', async () => {
    const connection = { readyState: ConnectionStates.connected, db: undefined };
    const service = new HealthService(connection as unknown as Connection);
    await expect(service.check()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('answers 503 when the ping fails', async () => {
    const service = new HealthService(
      fakeConnection(ConnectionStates.connected, () => Promise.reject(new Error('down'))),
    );
    await expect(service.check()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('answers 503 when the ping takes longer than the timeout', async () => {
    jest.useFakeTimers();
    const service = new HealthService(
      fakeConnection(ConnectionStates.connected, () => new Promise(() => undefined)),
    );
    const result = service.check();
    jest.advanceTimersByTime(DATABASE_PING_TIMEOUT_MS);
    await expect(result).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
