import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import type { PoolClient } from 'pg';

// products 테이블의 한 줄
export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

@Injectable()
export class ProductRepository {
  constructor(private readonly db: DatabaseService) {}

  // 상품 목록 — 이름에 search가 들어간 상품을 offset개 건너뛰고 limit개만 가져옴
  async findPage(
    search: string,
    limit: number,
    offset: number,
  ): Promise<Product[]> {
    const result = await this.db.pool.query<Product>(
      'SELECT * FROM products WHERE name ILIKE $1 ORDER BY id LIMIT $2 OFFSET $3',
      [`%${search}%`, limit, offset],
    );
    return result.rows;
  }

  // 이름에 search가 들어간 상품 개수
  async count(search: string): Promise<number> {
    const result = await this.db.pool.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM products WHERE name ILIKE $1',
      [`%${search}%`],
    );
    return result.rows[0].count;
  }

  // 번호로 상품 하나 (없으면 null)
  async findById(id: number): Promise<Product | null> {
    const result = await this.db.pool.query<Product>(
      'SELECT * FROM products WHERE id = $1',
      [id],
    );
    return result.rows[0] ?? null;
  }

  // 재고 줄이기 — 재고가 모자라면 undefined (주문할 때 트랜잭션 안에서 사용)
  async takeStock(
    client: PoolClient,
    id: number,
    quantity: number,
  ): Promise<Product | undefined> {
    const result = await client.query<Product>(
      `UPDATE products
       SET stock = stock - $2
       WHERE id = $1 AND stock >= $2
       RETURNING *`,
      [id, quantity],
    );
    return result.rows[0];
  }

  // 재고 되돌리기 (주문을 취소할 때 트랜잭션 안에서 사용)
  async returnStock(
    client: PoolClient,
    id: number,
    quantity: number,
  ): Promise<void> {
    await client.query(
      `UPDATE products
       SET stock = stock + $2
       WHERE id = $1`,
      [id, quantity],
    );
  }
}
