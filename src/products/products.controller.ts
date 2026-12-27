import { Controller, Get, Param } from '@nestjs/common';
import { ParseIdPipe } from '../common/parse-id.pipe';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  listProducts() {
    return this.productsService.listProducts();
  }

  @Get(':id')
  getProduct(@Param('id', ParseIdPipe) id: number) {
    return this.productsService.getProduct(id);
  }
}
