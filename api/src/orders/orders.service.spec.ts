import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OrderStatus } from '@prisma/client';
import { OrdersRepository } from './orders.repository';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let repository: {
    runInTransaction: jest.Mock;
    findProductsByIds: jest.Mock;
    decrementStockIfAvailable: jest.Mock;
    createOrderWithItems: jest.Mock;
    findAll: jest.Mock;
    findById: jest.Mock;
  };

  const mockTx = {};

  beforeEach(async () => {
    repository = {
      runInTransaction: jest.fn((callback) => callback(mockTx)),
      findProductsByIds: jest.fn(),
      decrementStockIfAvailable: jest.fn(),
      createOrderWithItems: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: OrdersRepository,
          useValue: repository,
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('creates an order and calculates subtotalCents and totalCents on the server', async () => {
    const productA = {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'Mechanical Keyboard 75%',
      priceCents: 11900,
      stock: 10,
    };
    const productB = {
      id: '22222222-2222-2222-2222-222222222222',
      name: 'Wireless Gaming Mouse',
      priceCents: 5900,
      stock: 5,
    };

    repository.findProductsByIds.mockResolvedValue([productA, productB]);
    repository.decrementStockIfAvailable.mockResolvedValue(true);
    repository.createOrderWithItems.mockImplementation((_tx, data) => ({
      id: 'order-1',
      ...data,
    }));

    const result = await service.create({
      items: [
        { productId: productA.id, quantity: 2 },
        { productId: productB.id, quantity: 1 },
      ],
    });

    const expectedTotal = 11900 * 2 + 5900 * 1; // 29700

    expect(repository.runInTransaction).toHaveBeenCalledTimes(1);
    expect(repository.decrementStockIfAvailable).toHaveBeenCalledWith(
      mockTx,
      productA.id,
      2,
    );
    expect(repository.decrementStockIfAvailable).toHaveBeenCalledWith(
      mockTx,
      productB.id,
      1,
    );
    expect(repository.createOrderWithItems).toHaveBeenCalledWith(mockTx, {
      status: OrderStatus.CONFIRMED,
      subtotalCents: expectedTotal,
      totalCents: expectedTotal,
      items: [
        { productId: productA.id, quantity: 2, unitPriceCents: 11900 },
        { productId: productB.id, quantity: 1, unitPriceCents: 5900 },
      ],
    });
    expect(result.subtotalCents).toBe(expectedTotal);
    expect(result.totalCents).toBe(expectedTotal);
  });

  it('throws NotFoundException when a product does not exist', async () => {
    repository.findProductsByIds.mockResolvedValue([]);

    await expect(
      service.create({
        items: [
          {
            productId: '99999999-9999-9999-9999-999999999999',
            quantity: 1,
          },
        ],
      }),
    ).rejects.toThrow(NotFoundException);

    expect(repository.decrementStockIfAvailable).not.toHaveBeenCalled();
    expect(repository.createOrderWithItems).not.toHaveBeenCalled();
  });

  it('throws ConflictException when stock is insufficient (updateMany count is 0)', async () => {
    const product = {
      id: '33333333-3333-3333-3333-333333333333',
      name: '27" 4K IPS Monitor',
      priceCents: 34900,
      stock: 1,
    };

    repository.findProductsByIds.mockResolvedValue([product]);
    repository.decrementStockIfAvailable.mockResolvedValue(false);

    await expect(
      service.create({
        items: [{ productId: product.id, quantity: 2 }],
      }),
    ).rejects.toThrow(ConflictException);

    expect(repository.createOrderWithItems).not.toHaveBeenCalled();
  });

  it('aggregates duplicate productIds before checking stock and creating order items', async () => {
    const product = {
      id: '44444444-4444-4444-4444-444444444444',
      name: 'Studio Monitor Headphones',
      priceCents: 14900,
      stock: 8,
    };

    repository.findProductsByIds.mockResolvedValue([product]);
    repository.decrementStockIfAvailable.mockResolvedValue(true);
    repository.createOrderWithItems.mockImplementation((_tx, data) => ({
      id: 'order-2',
      ...data,
    }));

    const result = await service.create({
      items: [
        { productId: product.id, quantity: 1 },
        { productId: product.id, quantity: 2 },
      ],
    });

    expect(repository.findProductsByIds).toHaveBeenCalledWith(mockTx, [
      product.id,
    ]);
    expect(repository.decrementStockIfAvailable).toHaveBeenCalledTimes(1);
    expect(repository.decrementStockIfAvailable).toHaveBeenCalledWith(
      mockTx,
      product.id,
      3,
    );
    expect(repository.createOrderWithItems).toHaveBeenCalledWith(mockTx, {
      status: OrderStatus.CONFIRMED,
      subtotalCents: 14900 * 3,
      totalCents: 14900 * 3,
      items: [{ productId: product.id, quantity: 3, unitPriceCents: 14900 }],
    });
    expect(result.subtotalCents).toBe(44700);
  });
});
