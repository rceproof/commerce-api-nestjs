import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { ParseIdPipe } from '../common/parse-id.pipe';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  listProducts(
    @Query('search', new DefaultValuePipe('')) search: string,
    @Query('page', new DefaultValuePipe('1'), ParseIdPipe) page: number,
  ) {
    return this.productsService.listProducts(search, page);
  }

  @Get(':id')
  getProduct(@Param('id', ParseIdPipe) id: number) {
    return this.productsService.getProduct(id);
  }
}
