import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

// 담은 결과
export interface CartItem {
  product_id: number;
  quantity: number;
}

@Injectable()
export class CartRepository {
  constructor(private readonly db: DatabaseService) {}

  // 담기 — 이미 담은 상품이면 수량을 더함 (최대 99개)
  async addItem(
    userId: number,
    productId: number,
    quantity: number,
  ): Promise<CartItem> {
    const result = await this.db.pool.query<CartItem>(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, 99)
       RETURNING product_id, quantity`,
      [userId, productId, quantity],
    );
    return result.rows[0];
  }
}
