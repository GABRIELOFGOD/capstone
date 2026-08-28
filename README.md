# Capstone Backend API

A production-focused Node.js and Express backend for an e-commerce application built with Prisma and PostgreSQL. The API supports authentication, user profiles, product catalog management, cart operations, and order checkout flows.

## Overview

This project exposes a REST API for:

- User registration and login
- JWT-based authentication and role checks
- Profile management
- Category and product management
- Product browsing and filtering
- Cart operations
- Checkout and order lifecycle management
- Admin access for catalog and order management

## Tech Stack

- Node.js
- TypeScript
- Express
- PostgreSQL
- Prisma ORM
- JWT authentication
- bcrypt password hashing

## Project Structure

```bash
.
├── prisma/
│   └── schema.prisma
├── src/
│   ├── config/
│   ├── controller/
│   ├── middleware/
│   ├── routes/
│   ├── types/
│   ├── utils/
│   └── index.ts
├── .env
├── package.json
├── tsconfig.json
└── README.md
```

## Prerequisites

Before running the project, make sure you have:

- Node.js 18+ installed
- PostgreSQL running locally or in your preferred environment
- A `.env` file configured in the project root
- npm installed

## Environment Variables

Create a `.env` file in the project root with the following values:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/capstone?schema=public"
JWT_SECRET="your_super_secure_secret_key"
PORT=5000
```

Notes:

- `DATABASE_URL` is required for Prisma and database access.
- `JWT_SECRET` is required for signing and verifying JWT tokens.
- `PORT` is optional and defaults to `5000`.

## Installation

```bash
npm install
```

## Database Setup

Generate the Prisma client and sync the schema with PostgreSQL:

```bash
npm run prisma:generate
npm run prisma:push
```

If you want to create a migration instead of direct schema sync:

```bash
npm run prisma:migrate
```

## Running the Server

Development mode:

```bash
npm run dev
```

Production build:

```bash
npm run start
```

## API Base URL

```bash
http://localhost:5000
```

## Auth Routes

### Public Routes

#### Register user

```http
POST /api/auth/register
```

Request body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "StrongPassword123!"
}
```

#### Login user

```http
POST /api/auth/login
```

Request body:

```json
{
  "email": "john@example.com",
  "password": "StrongPassword123!"
}
```

Response includes a JWT token.

## User Routes

All user routes require authentication.

### Get current profile

```http
GET /api/users/me
```

### Update current profile

```http
PATCH /api/users/me
```

Example body:

```json
{
  "name": "John Updated",
  "email": "john.updated@example.com"
}
```

## Catalog Routes

### List categories

```http
GET /api/categories
```

### Create category (admin only)

```http
POST /api/categories
```

### Update category (admin only)

```http
PATCH /api/categories/:id
```

### Delete category (admin only)

```http
DELETE /api/categories/:id
```

### List products

```http
GET /api/products
```

Supports query params:

- `page`
- `limit`
- `search`
- `categoryId`

### Get single product by ID or slug

```http
GET /api/products/:idOrSlug
```

### Create product (admin only)

```http
POST /api/products
```

### Update product (admin only)

```http
PATCH /api/products/:id
```

### Delete product (admin only)

```http
DELETE /api/products/:id
```

## Cart Routes

All cart routes require authentication.

### View cart

```http
GET /api/cart
```

### Add item to cart

```http
POST /api/cart/items
```

Example body:

```json
{
  "productId": "uuid-here",
  "quantity": 2
}
```

### Update cart item quantity

```http
PATCH /api/cart/items/:productId
```

### Remove cart item

```http
DELETE /api/cart/items/:productId
```

### Clear cart

```http
DELETE /api/cart
```

## Order Routes

All order routes require authentication.

### Create order (checkout)

```http
POST /api/orders
```

Example body:

```json
{
  "shippingAddress": "12 Main Street, Lagos"
}
```

### Get current user orders

```http
GET /api/orders
```

### Get single order by ID

```http
GET /api/orders/:id
```

### Cancel order

```http
PATCH /api/orders/:id/cancel
```

### Admin: get all orders

```http
GET /api/orders/admin/all
```

### Admin: update order status

```http
PATCH /api/orders/admin/:id/status
```

Example body:

```json
{
  "status": "PROCESSING"
}
```

## Role Model

The backend currently supports two roles:

- `CUSTOMER`
- `ADMIN`

Admin-only routes are protected by JWT role checks.

## Database Models

The Prisma schema includes:

- `User`
- `Category`
- `Product`
- `ProductImage`
- `Cart`
- `CartItem`
- `Order`
- `OrderItem`

### Important business rules

- Users have unique emails.
- Categories have unique names and slugs.
- Products have unique slugs and optional SKU values.
- Each user can have a single cart.
- Cart items are unique per cart and product.
- Orders are linked to the customer who created them.
- Orders use transactional stock deduction during checkout.
- Cancellations restore the reserved stock.

## Error Handling

The API uses a centralized error handler and returns a consistent response shape for failures:

```json
{
  "status": "error",
  "statusCode": 400,
  "message": "A readable error message"
}
```

## Health Check

```http
GET /health
```

Returns:

```json
{
  "status": "ok"
}
```

## Contributing

1. Create a feature branch.
2. Install dependencies with `npm install`.
3. Use the existing Prisma schema as the source of truth.
4. Keep API handlers focused and consistent with the project structure.
5. Validate with TypeScript checks before submitting changes.
6. Apply Prisma schema changes only when necessary and migrate accordingly.

## Useful Commands

```bash
npm install
npm run dev
npm run start
npm run prisma:generate
npm run prisma:push
npm run prisma:migrate
```

## Notes for Contributors

- Use the `JWT_SECRET` environment variable in all environments.
- Avoid exposing passwords in responses.
- Validate incoming requests before Prisma writes.
- Keep route logic separate from database logic.
- Use the Prisma transaction pattern for order and checkout operations.
- Prefer explicit selects and DTO-style response shaping.

## License

ISC
