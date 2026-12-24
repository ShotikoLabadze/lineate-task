# Mini E-Commerce Checkout

A full-stack e-commerce checkout app built with **NestJS**, **Next.js (App Router)**, **Prisma**, **PostgreSQL**, and **TanStack Query**.

Users can browse products, manage a persistent shopping cart, and place orders with real-time stock validation and server-side pricing.

## Tech Stack

- **Backend (`api/`):** NestJS, TypeScript, Prisma 6, PostgreSQL 16, Jest
- **Frontend (`web/`):** Next.js (App Router), TypeScript, Tailwind CSS, TanStack Query
- **Infrastructure:** Docker & Docker Compose, pnpm

## Project Structure

```text
.
├── api/                 # NestJS REST API + Prisma schema, migrations & seed
├── web/                 # Next.js frontend (feature-based structure)
│   └── features/
│       ├── products/    # Catalog API, hooks & components
│       ├── cart/        # Client-side CartContext (localStorage) & checkout UI
│       └── orders/      # Order creation & confirmation views
└── docker-compose.yml   # PostgreSQL, API, and Web services
```

## Key Architectural Decisions

- **Prices stored in cents (`priceCents`):** All monetary values are stored and calculated as integers (cents) instead of floats. This completely avoids JavaScript/SQL floating-point precision bugs (like `0.1 + 0.2 = 0.30000000000000004`).
- **Server-side pricing & price snapshots:** The client only sends `productId` and `quantity` when placing an order. The backend fetches the real prices from PostgreSQL, computes the totals, and saves a snapshot (`unitPriceCents`) on each `OrderItem` so future price changes never alter past orders.
- **Concurrency-safe stock updates:** Order creation runs inside a Prisma `$transaction`. Stock is decremented using an atomic `updateMany` with a `stock: { gte: quantity }` condition. If two users try to buy the last item at the exact same time, only one succeeds and the other gets a clean `409 Conflict` instead of overselling.
- **Server state vs. Client state:**
  - **TanStack Query** handles all server state (products, orders, caching, loading/error states, and automatic cache invalidation after checkout).
  - **React Context (`CartContext`)** handles client-only cart state with `localStorage` persistence and hydration-safe loading for Next.js.

## Getting Started

You can run the project either **locally** (recommended for development) or **fully containerized** with Docker Compose.

### Option 1: Local Development

**Prerequisites:** Node.js 20+, pnpm, and Docker Desktop.

1. **Start PostgreSQL:**

   ```bash
   docker compose up -d db
   ```

2. **Setup & run the Backend (`api/`):**

   ```bash
   cd api
   cp ../.env.example .env   # or configure DATABASE_URL in api/.env
   pnpm install
   pnpm prisma migrate dev
   pnpm prisma db seed
   pnpm start:dev
   ```

   The API will be available at `http://localhost:3001/api`.

3. **Setup & run the Frontend (`web/`):**
   In a new terminal:
   ```bash
   cd web
   pnpm install
   pnpm dev
   ```
   The app will be available at `http://localhost:3000`.

### Option 2: Full-Stack Docker Compose

Run PostgreSQL, the NestJS API (with automatic Prisma migrations), and the Next.js frontend with a single command:

```bash
docker compose up --build
```

- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:3001/api`

To seed the database inside Docker (if starting with a fresh volume):

```bash
docker compose exec api npx prisma db seed
```

## Running Tests

Unit tests cover server-side price calculation, duplicate item aggregation, stock validation, and concurrency handling (`409 Conflict`):

```bash
cd api
pnpm test
```

## API Endpoints

| Method | Endpoint            | Description                                              |
| :----- | :------------------ | :------------------------------------------------------- |
| `GET`  | `/api/health`       | Health check                                             |
| `GET`  | `/api/products`     | List all products                                        |
| `GET`  | `/api/products/:id` | Get a single product by ID                               |
| `GET`  | `/api/orders`       | List all orders                                          |
| `GET`  | `/api/orders/:id`   | Get order details by ID                                  |
| `POST` | `/api/orders`       | Create a new order (validates stock & calculates totals) |
