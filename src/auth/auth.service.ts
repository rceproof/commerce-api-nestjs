import { ConflictException, Injectable } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { DatabaseError } from 'pg';
import { UserRepository } from './user.repository';

@Injectable()
export class AuthService {
  constructor(private readonly userRepository: UserRepository) {}

  // 회원가입 — 비밀번호는 암호화해서 저장
  async signup(email: string, password: string) {
    const hashedPassword = await bcrypt.hash(password, 12);

    try {
      return await this.userRepository.createUser(email, hashedPassword);
    } catch (err) {
      // 23505: 이미 있는 값이라 DB가 거부함
      if (err instanceof DatabaseError && err.code === '23505') {
        throw new ConflictException('이미 가입된 이메일입니다');
      }
      throw err;
    }
  }
}
