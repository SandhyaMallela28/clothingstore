# ClothingStore — Multi-Vendor eCommerce Platform

A production-ready multi-vendor marketplace for clothing and jewellery built with a modern enterprise stack.

## Project Structure

```
clothingstore/
├── server/          # Node.js + Express backend API
├── client/          # React customer storefront (port 3000)
├── admin/           # React admin dashboard (port 3001)
├── vendor/          # React vendor dashboard (port 3002)
├── nginx/           # Nginx reverse proxy config
├── docker-compose.yml
└── docker-compose.dev.yml
```

## Tech Stack

**Backend:** Node.js, Express, MongoDB (Mongoose), Redis, Socket.io, BullMQ, JWT, Cloudinary, Razorpay, Stripe

**Frontend:** React 18, Vite, Tailwind CSS, Redux Toolkit, React Query, Framer Motion, Recharts

**DevOps:** Docker, Docker Compose, Nginx, PM2, GitHub Actions

## Quick Start — Development

### 1. Start infrastructure
```bash
docker compose -f docker-compose.dev.yml up -d
```
This starts MongoDB (port 27017), Redis (port 6379), and Mongo Express (port 8081).

### 2. Configure environment
```bash
cp server/.env.example server/.env
# Edit server/.env with your credentials
```

### 3. Run backend
```bash
cd server
npm install
npm run dev          # starts on port 5000
```

### 4. Run frontends (separate terminals)
```bash
cd client && npm install && npm run dev    # port 3000
cd admin && npm install && npm run dev     # port 3001
cd vendor && npm install && npm run dev    # port 3002
```

## Production — Docker Compose

```bash
# Copy and fill environment files
cp server/.env.example server/.env

# Build and start all services
docker compose up -d --build

# View logs
docker compose logs -f server
```

### Service URLs (production)
| Service        | URL                        |
|---------------|----------------------------|
| Customer Store | http://localhost           |
| Admin Panel    | http://admin.localhost     |
| Vendor Portal  | http://vendor.localhost    |
| API            | http://localhost/api/v1    |
| Mongo Express  | http://localhost:8081 (dev)|

## Key Features

### Customer (client/)
- Product browsing with filters, search, variants
- Shopping cart with real-time sync
- Checkout with Razorpay / Stripe / COD
- Order tracking with live updates
- Wishlist, wallet, loyalty points
- Product reviews and ratings

### Admin (admin/)
- Dashboard with revenue/order analytics
- Vendor management with approval workflow
- Product moderation (approve/reject)
- Order management and status updates
- User management (lock/unlock, role changes)
- Coupon and banner management
- Blog post management
- Platform settings (payment, email, security, SEO)

### Vendor (vendor/)
- Store dashboard with earnings overview
- Product management (add/edit with variants)
- Order fulfillment with tracking
- Inventory management with low-stock alerts
- Analytics (revenue, orders, top products)
- Wallet with withdrawal requests
- Promotions (store-level coupons)
- Customer chat via Socket.io
- Reviews overview

## Environment Variables

See `server/.env.example` for all required variables including:
- MongoDB connection
- Redis connection
- JWT secrets
- Cloudinary credentials
- Razorpay / Stripe keys
- SMTP / SendGrid for emails

## GitHub Actions CI/CD

The pipeline (`.github/workflows/ci.yml`) runs on every push:
1. **Server tests** against real MongoDB + Redis
2. **Build checks** for all 3 frontend apps
3. **Docker build & push** to Docker Hub (main branch only)
4. **SSH deploy** to production server (main branch only)

Required GitHub secrets: `DOCKER_USERNAME`, `DOCKER_TOKEN`, `PROD_HOST`, `PROD_USER`, `PROD_SSH_KEY`
