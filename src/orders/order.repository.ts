import { Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';

// 주문 (orders 테이블에서 회원에게 보여줄 칸)
export interface Order {
  id: number;
  total: number;
  status: 'active' | 'cancelled';
  payment_method: 'point' | 'card' | null; // null이면 아직 결제 안 함
  created_at: Date;
}

// 주문한 상품 (이름과 가격은 주문한 순간의 값)
export interface OrderItem {
  product_id: number;
  name: string;
  price: number;
  quantity: number;
}

@Injectable()
export class OrderRepository {
  constructor(private readonly db: DatabaseService) {}

  // 내 주문 목록 — 최근 주문부터
  async findByUser(userId: number): Promise<Order[]> {
    const result = await this.db.pool.query<Order>(
      `SELECT id, total, status, payment_method, created_at
       FROM orders
       WHERE user_id = $1
       ORDER BY id DESC`,
      [userId],
    );
    return result.rows;
  }

  // 내 주문 하나 — 없거나 다른 회원의 주문이면 undefined
  async findById(id: number, userId: number): Promise<Order | undefined> {
    const result = await this.db.pool.query<Order>(
      `SELECT id, total, status, payment_method, created_at
       FROM orders
       WHERE id = $1 AND user_id = $2`,
      [id, userId],
    );
    return result.rows[0];
  }

  // 주문한 상품들
  async findItems(orderId: number): Promise<OrderItem[]> {
    const result = await this.db.pool.query<OrderItem>(
      `SELECT product_id, name, price, quantity
       FROM order_items
       WHERE order_id = $1
       ORDER BY product_id`,
      [orderId],
    );
    return result.rows;
  }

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

  // 주문 취소 — 취소된 주문을 돌려줌, 이미 취소된 주문이면 undefined
  async cancel(client: PoolClient, id: number): Promise<Order | undefined> {
    const result = await client.query<Order>(
      `UPDATE orders
       SET status = 'cancelled'
       WHERE id = $1 AND status = 'active'
       RETURNING id, total, status, payment_method, created_at`,
      [id],
    );
    return result.rows[0];
  }

  // 포인트로 결제 표시 — 이미 결제했거나 취소된 주문이면 undefined
  async payWithPoints(
    client: PoolClient,
    id: number,
  ): Promise<Order | undefined> {
    const result = await client.query<Order>(
      `UPDATE orders
       SET payment_method = 'point'
       WHERE id = $1 AND status = 'active' AND payment_method IS NULL
       RETURNING id, total, status, payment_method, created_at`,
      [id],
    );
    return result.rows[0];
  }

  // 카드로 결제 표시 (승인이 끝난 뒤 트랜잭션 안에서 사용)
  async payWithCard(client: PoolClient, id: number): Promise<void> {
    await client.query(
      `UPDATE orders
       SET payment_method = 'card'
       WHERE id = $1`,
      [id],
    );
  }

  // 내 주문을 잠그면서 조회 — 트랜잭션이 끝날 때까지 다른 요청은 기다림
  async lock(
    client: PoolClient,
    id: number,
    userId: number,
  ): Promise<Order | undefined> {
    const result = await client.query<Order>(
      `SELECT id, total, status, payment_method, created_at
       FROM orders
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [id, userId],
    );
    return result.rows[0];
  }
}
