import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ActivitiesModule } from './activities/activities.module';
import { HealthModule } from './health/health.module';
import { IndicatorsModule } from './indicators/indicators.module';
import { MONGODB_URI_ENV } from './app.constants';
import { ProjectsModule } from './projects/projects.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ uri: config.getOrThrow<string>(MONGODB_URI_ENV) }),
    }),
    ProjectsModule,
    ActivitiesModule,
    IndicatorsModule,
    HealthModule,
  ],
})
export class AppModule {}
