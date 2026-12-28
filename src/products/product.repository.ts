import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

// products 테이블의 한 줄
export interface Product {
  id: number;
  name: string;
  price: number;
}

@Injectable()
export class ProductRepository {
  constructor(private readonly db: DatabaseService) {}

  // 상품 목록 — offset개를 건너뛰고 limit개만 가져옴
  async findPage(limit: number, offset: number): Promise<Product[]> {
    const result = await this.db.pool.query<Product>(
      'SELECT * FROM products ORDER BY id LIMIT $1 OFFSET $2',
      [limit, offset],
    );
    return result.rows;
  }

  // 전체 상품 개수
  async count(): Promise<number> {
    const result = await this.db.pool.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM products',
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
}
