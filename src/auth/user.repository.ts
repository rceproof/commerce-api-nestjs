import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

// 가입 결과 (비밀번호는 뺌)
export interface NewUser {
  id: number;
  email: string;
  created_at: Date;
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
}
