import { IsInt, Max, Min } from 'class-validator';

export class ChargePointsDto {
  @Max(2_000_000, { message: '한 번에 200만 원까지 충전할 수 있습니다' })
  @Min(1_000, { message: '1,000원부터 충전할 수 있습니다' })
  @IsInt({ message: '충전 금액은 정수여야 합니다' })
  amount: number;
}
