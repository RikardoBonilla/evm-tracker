import { Module } from '@nestjs/common';
import { ActivitiesModule } from '../activities/activities.module';
import { EvmClientModule } from '../evm-client/evm-client.module';
import { IndicatorsController } from './indicators.controller';
import { IndicatorsService } from './indicators.service';

@Module({
  imports: [ActivitiesModule, EvmClientModule],
  controllers: [IndicatorsController],
  providers: [IndicatorsService],
})
export class IndicatorsModule {}
