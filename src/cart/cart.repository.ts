import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import type { PoolClient } from 'pg';

// 담은 결과
export interface CartItem {
  product_id: number;
  quantity: number;
}

// 장바구니에 보여줄 상품 (담은 결과 + 이름, 가격)
export interface CartProduct extends CartItem {
  name: string;
  price: number;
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

  // 보기 — 담은 상품의 이름과 가격까지 가져옴
  async findItems(userId: number): Promise<CartProduct[]> {
    const result = await this.db.pool.query<CartProduct>(
      `SELECT cart_items.product_id, products.name, products.price, cart_items.quantity
       FROM cart_items
       JOIN products ON products.id = cart_items.product_id
       WHERE cart_items.user_id = $1
       ORDER BY cart_items.created_at, cart_items.product_id`,
      [userId],
    );
    return result.rows;
  }

  // 수량 바꾸기 — 장바구니에 없는 상품이면 undefined
  async updateQuantity(
    userId: number,
    productId: number,
    quantity: number,
  ): Promise<CartItem | undefined> {
    const result = await this.db.pool.query<CartItem>(
      `UPDATE cart_items
       SET quantity = $3
       WHERE user_id = $1 AND product_id = $2
       RETURNING product_id, quantity`,
      [userId, productId, quantity],
    );
    return result.rows[0];
  }

  // 전부 꺼내기 — 장바구니를 비우면서 담겨 있던 상품을 돌려줌 (주문할 때 트랜잭션 안에서 사용)
  async takeItems(client: PoolClient, userId: number): Promise<CartItem[]> {
    const result = await client.query<CartItem>(
      'DELETE FROM cart_items WHERE user_id = $1 RETURNING product_id, quantity',
      [userId],
    );
    return result.rows;
  }

  // 빼기 — 뺐으면 true, 장바구니에 없는 상품이면 false
  async removeItem(userId: number, productId: number): Promise<boolean> {
    const result = await this.db.pool.query(
      'DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2',
      [userId, productId],
    );
    return result.rowCount === 1;
  }
}
