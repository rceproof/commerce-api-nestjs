import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseError } from 'pg';
import { CartRepository } from './cart.repository';

@Injectable()
export class CartService {
  constructor(private readonly cartRepository: CartRepository) {}

  // 장바구니 담기
  async addItem(userId: number, productId: number, quantity: number) {
    try {
      return await this.cartRepository.addItem(userId, productId, quantity);
    } catch (err) {
      // 23503: 외래 키가 가리키는 값이 없어서 DB가 거부함 ( 회원이 현재 없는 상품을 담으려 할 때 )
      if (err instanceof DatabaseError && err.code === '23503') {
        throw new NotFoundException('상품을 찾을 수 없습니다');
      }
      throw err;
    }
  }

  // 장바구니 보기
  getItems(userId: number) {
    return this.cartRepository.findItems(userId);
  }

  // 수량 바꾸기
  async updateQuantity(userId: number, productId: number, quantity: number) {
    const item = await this.cartRepository.updateQuantity(
      userId,
      productId,
      quantity,
    );
    if (!item) {
      throw new NotFoundException('장바구니에 없는 상품입니다');
    }
    return item;
  }

  // 빼기
  async removeItem(userId: number, productId: number): Promise<void> {
    const removed = await this.cartRepository.removeItem(userId, productId);
    if (!removed) {
      throw new NotFoundException('장바구니에 없는 상품입니다');
    }
  }
}
