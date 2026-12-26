import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class SignupDto {
  @IsEmail({}, { message: '올바른 이메일을 입력해주세요' })
  email: string;

  @MaxLength(72, { message: '비밀번호는 72자까지 쓸 수 있습니다' })
  @MinLength(8, { message: '비밀번호는 8자 이상이어야 합니다' })
  @IsString({ message: '비밀번호를 입력해주세요' })
  password: string;
}
