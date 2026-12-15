import { Module } from '@nestjs/common';
import { EvmModule } from './evm/evm.module';

@Module({
  imports: [EvmModule],
})
export class AppModule {}
