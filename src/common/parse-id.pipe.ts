import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const MAX_ID = 2147483647; // INTEGER의 최댓값

// 주소의 번호 검사 — 1부터 INTEGER의 최댓값까지만 통과
@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const id = Number(value);
    if (!/^\d+$/.test(value) || id < 1 || id > MAX_ID) {
      throw new BadRequestException('번호가 올바르지 않습니다');
    }
    return id;
  }
}
