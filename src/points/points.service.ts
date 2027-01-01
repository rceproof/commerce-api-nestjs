import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { UserRepository } from '../auth/user.repository';
import { DatabaseService } from '../database/database.service';
import { TossService } from '../payments/toss.service';
import { PointChargeRepository } from './point-charge.repository';

@Injectable()
export class PointsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly pointChargeRepository: PointChargeRepository,
    private readonly tossService: TossService,
    private readonly userRepository: UserRepository,
  ) {}

  // 충전 준비 — 결제창에 넘길 주문번호와 금액을 만듦
  prepare(userId: number, amount: number) {
    return this.pointChargeRepository.create(userId, amount);
  }

  // 충전 승인 — 토스가 승인하면 포인트를 더함
  async confirm(
    userId: number,
    paymentKey: string,
    orderUid: string,
    amount: number,
  ) {
    const { result, points } = await this.db.transaction(async (client) => {
      const charge = await this.pointChargeRepository.lock(
        client,
        orderUid,
        userId,
      );
      if (!charge) {
        throw new NotFoundException('충전 정보를 찾을 수 없습니다');
      }
      if (charge.status !== 'ready') {
        throw new ConflictException('이미 처리된 충전입니다');
      }
      if (charge.amount !== amount) {
        throw new BadRequestException('결제 금액이 일치하지 않습니다');
      }

      const result = await this.tossService.confirm(
        paymentKey,
        orderUid,
        charge.amount,
      );
      // 결과를 모르면 준비(ready)로 두고 결제 키만 저장 (같은 요청으로 다시 확인할 수 있음)
      const status = result.status === 'unknown' ? 'ready' : result.status;
      await this.pointChargeRepository.saveResult(
        client,
        charge.id,
        status,
        paymentKey,
      );
      if (result.status !== 'done') {
        return { result, points: null };
      }
      const points = await this.userRepository.addPoints(
        client,
        userId,
        charge.amount,
      );
      return { result, points };
    });

    // 결과를 저장(COMMIT)한 뒤에 던짐
    if (result.status === 'failed') {
      throw new BadRequestException(result.message);
    }
    if (result.status === 'unknown') {
      throw new ServiceUnavailableException(
        '결제 결과를 확인하지 못했습니다. 잠시 후 다시 시도해주세요',
      );
    }
    return { amount, points };
  }
}
