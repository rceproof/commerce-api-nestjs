import { IsInt, IsString, IsUUID, Length } from 'class-validator';

// 결제창에서 카드 입력이 끝나면 토스가 알려주는 값
export class ConfirmCardDto {
  @IsString({ message: '결제 키가 필요합니다' })
  @Length(1, 200, { message: '결제 키가 올바르지 않습니다' })
  paymentKey: string;

  // 토스는 orderId라고 부르지만 우리가 넘긴 order_uid
  @IsUUID(undefined, { message: '주문번호가 올바르지 않습니다' })
  orderId: string;

  @IsInt({ message: '금액이 올바르지 않습니다' })
  amount: number;
}
