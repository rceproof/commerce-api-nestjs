import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from './product.repository';

@Injectable()
export class ProductsService {
  constructor(private readonly productRepository: ProductRepository) {}

  listProducts() {
    return this.productRepository.findAll();
  }

  async getProduct(id: number) {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundException('상품을 찾을 수 없습니다');
    }
    return product;
  }
}
