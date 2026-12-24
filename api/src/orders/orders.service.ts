import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersRepository } from './orders.repository';

@Injectable()
export class OrdersService {
  constructor(private readonly ordersRepository: OrdersRepository) {}

  async create(dto: CreateOrderDto) {
    const quantityByProductId = new Map<string, number>();
    for (const item of dto.items) {
      const currentQty = quantityByProductId.get(item.productId) ?? 0;
      quantityByProductId.set(item.productId, currentQty + item.quantity);
    }

    const aggregatedItems = Array.from(quantityByProductId.entries()).map(
      ([productId, quantity]) => ({ productId, quantity }),
    );
    const productIds = aggregatedItems.map((item) => item.productId);

    return this.ordersRepository.runInTransaction(async (tx) => {
      const products = await this.ordersRepository.findProductsByIds(
        tx,
        productIds,
      );
      const productsMap = new Map(
        products.map((product) => [product.id, product]),
      );

      for (const item of aggregatedItems) {
        if (!productsMap.has(item.productId)) {
          throw new NotFoundException(
            `Product with ID "${item.productId}" not found`,
          );
        }
      }

      let subtotalCents = 0;
      const orderItemsData: Array<{
        productId: string;
        quantity: number;
        unitPriceCents: number;
      }> = [];

      for (const item of aggregatedItems) {
        const product = productsMap.get(item.productId)!;

        const updated = await this.ordersRepository.decrementStockIfAvailable(
          tx,
          item.productId,
          item.quantity,
        );

        if (!updated) {
          throw new ConflictException(
            `Insufficient stock for product "${product.name}"`,
          );
        }

        subtotalCents += product.priceCents * item.quantity;
        orderItemsData.push({
          productId: item.productId,
          quantity: item.quantity,
          unitPriceCents: product.priceCents,
        });
      }

      const totalCents = subtotalCents;

      return this.ordersRepository.createOrderWithItems(tx, {
        status: OrderStatus.CONFIRMED,
        subtotalCents,
        totalCents,
        items: orderItemsData,
      });
    });
  }

  async findAll() {
    return this.ordersRepository.findAll();
  }

  async findOne(id: string) {
    const order = await this.ordersRepository.findById(id);

    if (!order) {
      throw new NotFoundException(`Order with ID "${id}" not found`);
    }

    return order;
  }
}
