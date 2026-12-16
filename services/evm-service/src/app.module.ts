import { Module } from '@nestjs/common';
import { EvmModule } from './evm/evm.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [EvmModule, HealthModule],
})
export class AppModule {}
