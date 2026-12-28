import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from './product.repository';

const PAGE_SIZE = 10; // 한 페이지에 보여줄 상품 수

@Injectable()
export class ProductsService {
  constructor(private readonly productRepository: ProductRepository) {}

  // 상품 목록 (한 페이지씩, 검색어가 있으면 이름으로 찾음)
  async listProducts(search: string, page: number) {
    const offset = (page - 1) * PAGE_SIZE;
    const products = await this.productRepository.findPage(
      search,
      PAGE_SIZE,
      offset,
    );
    const total = await this.productRepository.count(search);
    return { products, page, totalPages: Math.ceil(total / PAGE_SIZE) };
  }

  async getProduct(id: number) {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundException('상품을 찾을 수 없습니다');
    }
    return product;
  }
}
