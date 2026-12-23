import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const products = [
  {
    name: 'Mechanical Keyboard 75%',
    description:
      'Compact wireless mechanical keyboard with hot-swappable switches and PBT keycaps.',
    priceCents: 11900, // $119.00
    stock: 15,
    imageUrl:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80',
  },
  {
    name: 'Wireless Gaming Mouse',
    description:
      'Lightweight 2.4GHz wireless mouse with 12000 DPI optical sensor.',
    priceCents: 5900, // $59.00
    stock: 20,
    imageUrl:
      'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80',
  },
  {
    name: '27" 4K IPS Monitor',
    description:
      'Color-accurate UHD display with thin bezels and USB-C power delivery.',
    priceCents: 34900, // $349.00
    stock: 2, // Low stock for validation testing
    imageUrl:
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80',
  },
  {
    name: 'USB-C Multiport Hub',
    description:
      '7-in-1 aluminum adapter with HDMI 4K, Ethernet, SD reader, and PD charging.',
    priceCents: 4500, // $45.00
    stock: 30,
    imageUrl:
      'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=800&q=80',
  },
  {
    name: 'Studio Monitor Headphones',
    description:
      'Closed-back reference headphones with memory foam ear cushions.',
    priceCents: 14900, // $149.00
    stock: 8,
    imageUrl:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
  },
  {
    name: 'Ergonomic Desk Mat',
    description:
      'Large waterproof microfiber desk pad with stitched edges (90x40 cm).',
    priceCents: 2400, // $24.00
    stock: 25,
    imageUrl:
      'https://images.unsplash.com/photo-1616469829581-73993eb86b02?w=800&q=80',
  },
  {
    name: 'Limited Edition Wrist Rest',
    description:
      'Solid walnut wood wrist rest tailored for 75% mechanical keyboards.',
    priceCents: 3900, // $39.00
    stock: 0, // Out of stock for validation testing
    imageUrl:
      'https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&q=80',
  },
];

async function main() {
  console.log('Seeding products...');

  for (const product of products) {
    const existing = await prisma.product.findFirst({
      where: { name: product.name },
    });

    if (!existing) {
      await prisma.product.create({ data: product });
    }
  }

  console.log(
    `Seed completed. Total products in DB: ${await prisma.product.count()}`,
  );
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
