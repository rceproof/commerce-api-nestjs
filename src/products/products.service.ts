import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class ProductsService {
  listProducts() {
    return [
      { id: 1, name: '노트북', price: 1200000 },
      { id: 2, name: '마우스', price: 25000 },
    ];
  }

  getProduct(id: number) {
    const products = this.listProducts();

    for (const p of products) {
      if (p.id === id) {
        return p;
      }
    }

    throw new NotFoundException('상품을 찾을 수 없습니다');
  }
}
