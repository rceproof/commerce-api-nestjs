import { IsInt, Max, Min } from 'class-validator';

export class AddCartItemDto {
  @Max(2147483647, { message: '상품 번호가 올바르지 않습니다' }) // INTEGER의 최댓값
  @Min(1, { message: '상품 번호가 올바르지 않습니다' })
  @IsInt({ message: '상품 번호가 올바르지 않습니다' })
  productId: number;

  @Max(99, { message: '수량은 99개까지 담을 수 있습니다' })
  @Min(1, { message: '수량은 1개 이상이어야 합니다' })
  @IsInt({ message: '수량은 정수여야 합니다' })
  quantity: number;
}
