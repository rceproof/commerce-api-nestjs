import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const TOSS_API = 'https://api.tosspayments.com/v1/payments';

// 이 오류는 이미 승인됐을 수도 있어서 실패로 보지 않음
const UNKNOWN_CODES = [
  'IDEMPOTENT_REQUEST_PROCESSING',
  'ALREADY_PROCESSED_PAYMENT',
  'ALREADY_PROCESSING_REQUEST',
];

// 토스가 이 상태라고 하면 돈이 안 나간 결제 (만료, 승인 실패, 취소)
const NOT_PAID_STATUSES = ['EXPIRED', 'ABORTED', 'CANCELED'];

// 승인·취소·조회 결과 (unknown: 응답을 못 받아서 처리됐는지 모름)
export type TossResult =
  | { status: 'done' }
  | { status: 'failed'; message: string }
  | { status: 'unknown' };

@Injectable()
export class TossService {
  private readonly authorization: string;

  constructor(config: ConfigService) {
    // 토스 규칙: 시크릿 키 뒤에 콜론(:)을 붙여 base64로 바꿔서 보냄
    const secretKey = config.getOrThrow<string>('TOSS_SECRET_KEY');
    this.authorization = `Basic ${Buffer.from(`${secretKey}:`).toString('base64')}`;
  }

  // 결제 승인 — 여기서 실제로 돈이 나감
  async confirm(
    paymentKey: string,
    orderUid: string,
    amount: number,
  ): Promise<TossResult> {
    try {
      const res = await fetch(`${TOSS_API}/confirm`, {
        method: 'POST',
        headers: {
          Authorization: this.authorization,
          'Content-Type': 'application/json',
          'Idempotency-Key': orderUid, // 같은 요청을 두 번 보내도 한 번만 결제됨
        },
        body: JSON.stringify({ paymentKey, orderId: orderUid, amount }),
        signal: AbortSignal.timeout(30_000), // 30초 안에 답이 없으면 그만 기다림
      });
      if (res.ok) {
        return { status: 'done' };
      }

      const error = (await res.json()) as { code: string; message: string };
      if (res.status >= 500 || UNKNOWN_CODES.includes(error.code)) {
        return { status: 'unknown' };
      }
      return { status: 'failed', message: error.message };
    } catch {
      return { status: 'unknown' }; // 시간 초과나 네트워크 문제
    }
  }

  // 결제 취소 — 결제한 금액을 전부 카드로 돌려줌
  async cancel(paymentKey: string): Promise<TossResult> {
    try {
      const res = await fetch(
        `${TOSS_API}/${encodeURIComponent(paymentKey)}/cancel`,
        {
          method: 'POST',
          headers: {
            Authorization: this.authorization,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ cancelReason: '회원이 주문을 취소함' }),
          signal: AbortSignal.timeout(30_000),
        },
      );
      if (res.ok) {
        return { status: 'done' };
      }

      const error = (await res.json()) as { code: string; message: string };
      if (error.code === 'ALREADY_CANCELED_PAYMENT') {
        return { status: 'done' }; // 지난번 요청 때 이미 돌려줬음
      }
      if (res.status >= 500) {
        return { status: 'unknown' };
      }
      return { status: 'failed', message: error.message };
    } catch {
      return { status: 'unknown' };
    }
  }

  // 결제 조회 — 답을 못 받은 결제가 실제로 승인됐는지 물어봄 (돈은 안 움직임)
  async check(paymentKey: string, orderUid: string): Promise<TossResult> {
    try {
      const res = await fetch(`${TOSS_API}/${encodeURIComponent(paymentKey)}`, {
        headers: { Authorization: this.authorization },
        signal: AbortSignal.timeout(10_000),
      });
      if (res.status === 404) {
        return { status: 'failed', message: '토스에 없는 결제입니다' };
      }
      if (!res.ok) {
        return { status: 'unknown' };
      }

      const payment = (await res.json()) as { orderId: string; status: string };
      if (payment.orderId !== orderUid) {
        return { status: 'failed', message: '다른 주문의 결제입니다' };
      }
      if (payment.status === 'DONE') {
        return { status: 'done' };
      }
      if (NOT_PAID_STATUSES.includes(payment.status)) {
        return { status: 'failed', message: '승인되지 않은 결제입니다' };
      }
      return { status: 'unknown' }; // 아직 처리 중
    } catch {
      return { status: 'unknown' };
    }
  }
}
