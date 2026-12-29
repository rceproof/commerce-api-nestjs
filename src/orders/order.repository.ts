import { Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';

// 주문한 상품 (이름과 가격은 주문한 순간의 값)
export interface OrderItem {
  product_id: number;
  name: string;
  price: number;
  quantity: number;
}

@Injectable()
export class OrderRepository {
  // 주문 저장 — 새로 생긴 주문 번호를 돌려줌
  async insertOrder(
    client: PoolClient,
    userId: number,
    total: number,
  ): Promise<number> {
    const result = await client.query<{ id: number }>(
      'INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING id',
      [userId, total],
    );
    return result.rows[0].id;
  }

  // 주문한 상품 한 줄 저장
  async insertItem(
    client: PoolClient,
    orderId: number,
    item: OrderItem,
  ): Promise<void> {
    await client.query(
      `INSERT INTO order_items (order_id, product_id, name, price, quantity)
       VALUES ($1, $2, $3, $4, $5)`,
      [orderId, item.product_id, item.name, item.price, item.quantity],
    );
  }
}
