import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsNotEmpty({ message: '이메일을 입력해주세요' })
  @IsString({ message: '이메일을 입력해주세요' })
  email: string;

  @IsNotEmpty({ message: '비밀번호를 입력해주세요' })
  @IsString({ message: '비밀번호를 입력해주세요' })
  password: string;
}
