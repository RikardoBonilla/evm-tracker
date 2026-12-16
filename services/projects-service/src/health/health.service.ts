import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, ConnectionStates } from 'mongoose';
import { DATABASE_PING_TIMEOUT_MS, DATABASE_UNAVAILABLE_MESSAGE } from './health.constants';
import { HealthResponseDto } from './health.response.dto';

@Injectable()
export class HealthService {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  /** Healthy only if Mongoose is connected and MongoDB answers a ping in time; otherwise 503. */
  async check(): Promise<HealthResponseDto> {
    if (this.connection.readyState !== ConnectionStates.connected || !(await this.pingDatabase())) {
      throw new ServiceUnavailableException(DATABASE_UNAVAILABLE_MESSAGE);
    }
    return { status: 'ok', database: 'up' };
  }

  private async pingDatabase(): Promise<boolean> {
    const database = this.connection.db;
    if (!database) {
      return false;
    }
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<boolean>((resolve) => {
      timer = setTimeout(() => resolve(false), DATABASE_PING_TIMEOUT_MS);
    });
    const ping = database
      .admin()
      .ping()
      .then(() => true)
      .catch(() => false);
    try {
      return await Promise.race([ping, timeout]);
    } finally {
      clearTimeout(timer);
    }
  }
}
