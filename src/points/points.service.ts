import { Injectable } from '@nestjs/common';
import { PointChargeRepository } from './point-charge.repository';

@Injectable()
export class PointsService {
  constructor(private readonly pointChargeRepository: PointChargeRepository) {}

  // 충전 준비 — 결제창에 넘길 주문번호와 금액을 만듦
  prepare(userId: number, amount: number) {
    return this.pointChargeRepository.create(userId, amount);
  }
}
