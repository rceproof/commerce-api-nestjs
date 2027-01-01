import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRepository } from '../auth/user.repository';
import { CartRepository } from '../cart/cart.repository';
import { DatabaseService } from '../database/database.service';
import { ProductRepository } from '../products/product.repository';
import { type OrderItem, OrderRepository } from './order.repository';
import { CardPaymentService } from './card-payment.service';

@Injectable()
export class OrdersService {
  constructor(
    private readonly db: DatabaseService,
    private readonly cartRepository: CartRepository,
    private readonly productRepository: ProductRepository,
    private readonly orderRepository: OrderRepository,
    private readonly userRepository: UserRepository,
    private readonly cardPaymentService: CardPaymentService,
  ) {}

  // 주문하기 — 하나라도 실패하면 장바구니와 재고까지 전부 되돌아감
  createOrder(userId: number) {
    return this.db.transaction(async (client) => {
      const cartItems = await this.cartRepository.takeItems(client, userId);
      if (cartItems.length === 0) {
        throw new BadRequestException('장바구니가 비어 있습니다');
      }

      // 항상 상품 번호 순서로 — 두 주문이 서로를 기다리다 멈추는 것 방지
      cartItems.sort((a, b) => a.product_id - b.product_id);

      const items: OrderItem[] = [];
      let total = 0;
      for (const { product_id, quantity } of cartItems) {
        const product = await this.productRepository.takeStock(
          client,
          product_id,
          quantity,
        );
        if (!product) {
          throw new ConflictException(
            `${product_id}번 상품의 재고가 부족합니다`,
          );
        }
        const { name, price } = product;
        items.push({ product_id, name, price, quantity });
        total += price * quantity;
      }

      const id = await this.orderRepository.insertOrder(client, userId, total);
      for (const item of items) {
        await this.orderRepository.insertItem(client, id, item);
      }
      return { id, total, items };
    });
  }

  // 내 주문 목록
  listOrders(userId: number) {
    return this.orderRepository.findByUser(userId);
  }

  // 내 주문 상세 — 주문한 상품까지 같이 보여줌
  async getOrder(id: number, userId: number) {
    const order = await this.orderRepository.findById(id, userId);
    if (!order) {
      throw new NotFoundException('주문을 찾을 수 없습니다');
    }
    const items = await this.orderRepository.findItems(id);
    return { ...order, items };
  }

  // 포인트로 결제 — 결제 표시와 포인트 차감을 한 번에
  async payWithPoints(id: number, userId: number) {
    const { items } = await this.getOrder(id, userId); // 내 주문이 아니면 여기서 404
    return this.db.transaction(async (client) => {
      const order = await this.orderRepository.payWithPoints(client, id);
      if (!order) {
        throw new ConflictException('이미 결제했거나 취소된 주문입니다');
      }
      await this.cardPaymentService.blockIfPending(client, id);
      const points = await this.userRepository.usePoints(
        client,
        userId,
        order.total,
      );
      if (points === undefined) {
        throw new BadRequestException('포인트가 부족합니다');
      }
      return { ...order, items, points };
    });
  }

  // 주문 취소 — 상태 바꾸기, 환불, 재고 되돌리기를 한 번에
  async cancelOrder(id: number, userId: number) {
    const { items } = await this.getOrder(id, userId); // 내 주문이 아니면 여기서 404
    return this.db.transaction(async (client) => {
      const order = await this.orderRepository.cancel(client, id);
      if (!order) {
        throw new ConflictException('이미 취소된 주문입니다');
      }
      await this.cardPaymentService.blockIfPending(client, id);
      if (order.payment_method === 'card') {
        await this.cardPaymentService.refund(client, id);
      }
      for (const { product_id, quantity } of items) {
        await this.productRepository.returnStock(client, product_id, quantity);
      }
      if (order.payment_method === 'point') {
        await this.userRepository.addPoints(client, userId, order.total);
      }
      return { ...order, items };
    });
  }
}
