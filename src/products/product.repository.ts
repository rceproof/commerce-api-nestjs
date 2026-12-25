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

  // 상품 전체 목록
  async findAll(): Promise<Product[]> {
    const result = await this.db.pool.query<Product>(
      'SELECT * FROM products ORDER BY id',
    );
    return result.rows;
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
