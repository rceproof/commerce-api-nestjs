import { Module } from '@nestjs/common';
import { PointChargeRepository } from './point-charge.repository';
import { PointsController } from './points.controller';
import { PointsService } from './points.service';

@Module({
  controllers: [PointsController],
  providers: [PointsService, PointChargeRepository],
})
export class PointsModule {}
