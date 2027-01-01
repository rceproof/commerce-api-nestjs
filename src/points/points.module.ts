import { Module } from '@nestjs/common';
import { PointChargeRepository } from './point-charge.repository';
import { PointsController } from './points.controller';
import { PointsService } from './points.service';
import { AuthModule } from '../auth/auth.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [AuthModule, PaymentsModule],
  controllers: [PointsController],
  providers: [PointsService, PointChargeRepository],
})
export class PointsModule {}
