import { Injectable } from '@nestjs/common';

@Injectable()
export class ProductsService {
  listProducts() {
    return [
      { id: 1, name: '노트북', price: 1200000 },
      { id: 2, name: '마우스', price: 25000 },
    ];
  }
}
