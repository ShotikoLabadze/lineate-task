import { Injectable } from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

const orderWithItemsInclude = {
  items: {
    include: {
      product: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  },
} satisfies Prisma.OrderInclude;

export type OrderWithItems = Prisma.OrderGetPayload<{
  include: typeof orderWithItemsInclude;
}>;

@Injectable()
export class OrdersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async runInTransaction(
    callback: (tx: Prisma.TransactionClient) => any,
  ): Promise<any> {
    return this.prisma.$transaction(callback);
  }

  async findProductsByIds(tx: Prisma.TransactionClient, productIds: string[]) {
    return tx.product.findMany({
      where: { id: { in: productIds } },
    });
  }

  async decrementStockIfAvailable(
    tx: Prisma.TransactionClient,
    productId: string,
    quantity: number,
  ) {
    const result = await tx.product.updateMany({
      where: {
        id: productId,
        stock: { gte: quantity },
      },
      data: {
        stock: { decrement: quantity },
      },
    });

    return result.count === 1;
  }

  async createOrderWithItems(
    tx: Prisma.TransactionClient,
    data: {
      status: OrderStatus;
      subtotalCents: number;
      totalCents: number;
      items: Array<{
        productId: string;
        quantity: number;
        unitPriceCents: number;
      }>;
    },
  ) {
    return tx.order.create({
      data: {
        status: data.status,
        subtotalCents: data.subtotalCents,
        totalCents: data.totalCents,
        items: {
          create: data.items,
        },
      },
      include: orderWithItemsInclude,
    });
  }

  async findAll() {
    return this.prisma.order.findMany({
      include: orderWithItemsInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    return this.prisma.order.findUnique({
      where: { id },
      include: orderWithItemsInclude,
    });
  }
}
