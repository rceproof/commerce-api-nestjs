import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

// 가입 결과 (비밀번호는 뺌)
export interface NewUser {
  id: number;
  email: string;
  created_at: Date;
}

export interface LoginUser {
  id: number;
  password: string;
}

@Injectable()
export class UserRepository {
  constructor(private readonly db: DatabaseService) {}

  // 회원 저장
  async createUser(email: string, hashedPassword: string): Promise<NewUser> {
    const result = await this.db.pool.query<NewUser>(
      `INSERT INTO users (email, password)
       VALUES ($1, $2)
       RETURNING id, email, created_at`,
      [email, hashedPassword],
    );
    return result.rows[0];
  }

  // 이메일로 회원 찾기 (없으면 undefined)
  async findByEmail(email: string): Promise<LoginUser | undefined> {
    const result = await this.db.pool.query<LoginUser>(
      'SELECT id, password FROM users WHERE lower(email) = lower($1)',
      [email],
    );
    return result.rows[0];
  }

  // 번호로 회원 찾기 (비밀번호는 안 가져옴)
  async findById(id: number): Promise<NewUser | undefined> {
    const result = await this.db.pool.query<NewUser>(
      'SELECT id, email, created_at FROM users WHERE id = $1',
      [id],
    );
    return result.rows[0];
  }
}
