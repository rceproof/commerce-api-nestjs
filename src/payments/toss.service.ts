import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const TOSS_API = 'https://api.tosspayments.com/v1/payments';

// 이 오류는 이미 승인됐을 수도 있어서 실패로 보지 않음
const UNKNOWN_CODES = [
  'IDEMPOTENT_REQUEST_PROCESSING',
  'ALREADY_PROCESSED_PAYMENT',
  'ALREADY_PROCESSING_REQUEST',
];

// 승인 결과 (unknown: 응답을 못 받아서 승인됐는지 모름)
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
}
