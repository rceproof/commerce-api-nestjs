import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { DatabaseError } from 'pg';
import { UserRepository } from './user.repository';

// 없는 이메일일 때 대신 비교할 가짜 값
const DUMMY_HASH = bcrypt.hashSync('dummy_password', 12);

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
  ) {}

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

  // 로그인 — 맞으면 토큰, 틀리면 401
  async login(email: string, password: string): Promise<string> {
    const user = await this.userRepository.findByEmail(email);
    const hash = user?.password ?? DUMMY_HASH;
    const isMatch = await bcrypt.compare(password, hash);

    if (!user || !isMatch) {
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다',
      );
    }
    return this.jwtService.sign({ userId: user.id });
  }

  // 내 정보
  async getMe(userId: number) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('회원을 찾을 수 없습니다');
    }
    return user;
  }
}
