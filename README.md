# MINI ERP / CRM

A full-stack Enterprise Resource Planning (ERP) and Customer Relationship Management (CRM) application built as a production-quality project demonstrating real-world business workflows.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Tech Stack](#3-tech-stack)
4. [Project Structure](#4-project-structure)
5. [Prerequisites](#5-prerequisites)
6. [Environment Variables](#6-environment-variables)
7. [Database Setup](#7-database-setup)
8. [Backend Setup](#8-backend-setup)
9. [Frontend Setup](#9-frontend-setup)
10. [Running the Full Application](#10-running-the-full-application)
11. [Test Credentials](#11-test-credentials)
12. [API Information](#12-api-information)
13. [Architecture](#13-architecture)
14. [Key Business Workflows](#14-key-business-workflows)
15. [Security](#15-security)
16. [Responsive UI](#16-responsive-ui)
17. [Testing & QA](#17-testing--qa)
18. [Deployment](#18-deployment)
19. [Release](#19-release)
20. [Known Limitations](#20-known-limitations)
21. [Future Enhancements](#21-future-enhancements)

---

## 1. Project Overview

### Detailed Documentation
For deep dives into specific areas, see the following companion documents:
- [API Reference](docs/API.md) — Endpoints, parameters, pagination, and error formats.
- [Postman Collection](docs/Mini-ERP-CRM.postman_collection.json) — Importable collection with authentication scripts.
- [Architecture](docs/ARCHITECTURE.md) — System flow, RBAC, and database models.
- [Deployment](docs/DEPLOYMENT.md) — Detailed local and production setup.
- [Known Limitations](docs/LIMITATIONS.md) — Current system constraints.

---

**MINI ERP / CRM** is a full-stack web application designed for small-to-medium businesses that need to manage their customers, products, inventory, and sales in one place.

The system is designed for internal business users operating across four roles: administration, sales, warehouse, and accounts. Each role has specific access rights enforced at the API level.

### Main Business Workflows

| Workflow | Description |
|---|---|
| **Customer CRM** | Create and manage customers, track status (Lead → Active → Inactive), assign follow-up tasks |
| **Product Management** | Manage the product catalogue with SKU, pricing, categories, and warehouse location |
| **Inventory Control** | Log stock IN / OUT movements with reasons, track movement history, detect low stock |
| **Sales Challans** | Create draft challans with multiple products, confirm to deduct stock, cancel if needed |
| **Follow-ups** | Schedule and track customer follow-ups with assignee, due date, and status |
| **Dashboard** | Operational overview: KPIs, recent challans, low-stock alerts, today's follow-ups |

---

## 2. Features

### Authentication
- JWT-based login with `bcrypt` password hashing
- Session restoration on page refresh via token persistence
- Secure logout
- Role-based access control enforced at every API endpoint

### Roles

| Role | Primary Access |
|---|---|
| `ADMIN` | Full access to all modules |
| `SALES` | CRM, customers, challans, follow-ups |
| `WAREHOUSE` | Products, inventory, stock movements |
| `ACCOUNTS` | Read access to challans and products |

### Customers
- Create, edit customers with full contact details
- Customer types: Retail, Wholesale, Distributor
- Customer status: Lead, Active, Inactive
- Follow-up date and notes fields
- Search by name / mobile / email
- Pagination and status/type filtering
- Customer details page with embedded follow-up timeline
- Delete (ADMIN only)

### Products
- Create and edit products with name, SKU (unique), category, warehouse location, unit price
- Initial stock and minimum stock alert threshold
- Search by name / SKU
- Category and warehouse filtering
- Pagination
- Delete (ADMIN only)

### Inventory
- Stock IN: add stock with reason, logged to movement history
- Stock OUT: deduct stock with reason, logged to movement history
- Negative stock protection: stock-out is rejected if quantity exceeds current stock
- Low-stock detection: products at or below minimum stock threshold surfaced in dashboard
- Full stock movement log with product, quantity, type (IN/OUT), reason, created-by user, and timestamp

### Sales Challans
- Automatic challan number generation (`CH-<timestamp>`)
- Select customer and add multiple products with quantities
- Duplicate product in same challan rejected
- Pre-creation stock check: rejected with clear error if stock is insufficient
- Status: **Draft → Confirmed** or **Draft → Cancelled**
- On confirmation: stock is deducted atomically via a database transaction
- Product name, SKU, and unit price are snapshotted at creation time (decoupled from future product changes)
- Total quantity stored
- Created-by and created-at recorded

### Follow-ups
- Create follow-ups against a customer with note, optional due date/time, and assignee
- Status: Pending, Completed, Cancelled
- Reopen (set any completed/cancelled follow-up back to Pending)
- Overdue state: derived in the frontend (Pending + followUpAt in the past — not a database status)
- Assignment via `GET /api/users/assignable` (only ADMIN and SALES users returned, only safe fields)
- ADMIN can delete; SALES can manage their assigned follow-ups
- Customer Details shows full follow-up timeline
- Dashboard shows today's due and overdue follow-ups (ADMIN and SALES only)

### Dashboard
- KPI cards: Total Customers, Total Products, Low Stock Items, Total Challans
- Recent Challans table with status badges and item count
- Today's Follow-ups widget (pending + overdue for the day)
- Challan summary (Draft / Confirmed / Cancelled counts)
- Manual refresh button

---

## 3. Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| TypeScript | Type safety |
| Vite 8 | Build tool and dev server |
| React Router v7 | Client-side routing |
| Axios | HTTP client |
| Tailwind CSS v4 | Utility-first styling |
| Lucide React | Icon library |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express v5 | HTTP server framework |
| TypeScript | Type safety |
| Prisma v7 | ORM and database toolkit |
| PostgreSQL (Neon) | Managed relational database |
| `@prisma/adapter-pg` | Prisma pg driver adapter |
| `bcryptjs` | Password hashing |
| `jsonwebtoken` | JWT creation and verification |
| `zod` | Request input validation |
| `helmet` | HTTP security headers |
| `cors` | Cross-Origin Resource Sharing |
| `morgan` | HTTP request logging |

---

## 4. Project Structure

```
mini-erp-crm/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema and models
│   │   ├── seed.ts              # Seed script for initial users
│   │   └── migrations/          # Prisma migration history
│   └── src/
│       ├── config/              # Database connection
│       ├── controllers/         # Request handlers (thin layer)
│       ├── middleware/          # authenticate, authorize
│       ├── routes/              # Express route definitions
│       ├── services/            # Business logic
│       ├── types/               # Shared TypeScript types
│       ├── utils/               # JWT helpers, token utilities
│       ├── validators/          # Zod validation schemas
│       └── server.ts            # Express app entry point
└── frontend/
    └── src/
        ├── components/
        │   ├── common/          # Badge, Button, Card, Skeleton, EmptyState, etc.
        │   ├── followups/       # FollowUpCard, FollowUpModal, CustomerFollowUps, DashboardFollowUps
        │   └── layout/          # Sidebar, Header, AppShell, PageHeader
        ├── config/              # Navigation config, route constants
        ├── context/             # AuthContext
        ├── hooks/               # useAuth, useDashboard, useFollowUps, etc.
        ├── pages/
        │   ├── auth/            # Login page
        │   ├── customers/       # CustomerList, CustomerDetails
        │   ├── products/        # ProductList, ProductDetail
        │   ├── inventory/       # InventoryList
        │   ├── challans/        # ChallanList, ChallanDetail, CreateChallan
        │   └── dashboard/       # Dashboard, KpiCards, RecentChallansCard
        ├── services/            # API service modules (axios wrappers)
        ├── types/               # Shared TypeScript types
        └── utils/               # Permissions, token helpers, constants
```

---

## 5. Prerequisites

- **Node.js** v18 or later (v20+ recommended)
- **npm** v9 or later
- **PostgreSQL** database (local or hosted, e.g. Supabase, Neon, Railway)
- **Git**

---

## 6. Environment Variables

### Backend (`backend/.env`)

Create `backend/.env` using `backend/.env.example` as a template:

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=<your-secret-key-min-32-chars>
FRONTEND_URL=http://localhost:5173
DATABASE_URL=<your-neon-postgresql-connection-string>
```

| Variable | Purpose |
|---|---|
| `PORT` | Port the Express server listens on |
| `NODE_ENV` | Environment mode (`development` or `production`) |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens — keep private |
| `FRONTEND_URL` | Allowed CORS origin for the frontend |
| `DATABASE_URL` | PostgreSQL connection string (used by Prisma) |

### Frontend (`frontend/.env`)

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the backend API used by the frontend HTTP client |

> **Important:** Never commit real secret values. Both `.env` files are listed in `.gitignore` and are not tracked by version control.

---

## 7. Database Setup

This project uses **Prisma** with **PostgreSQL**.

### Step 1 — Install backend dependencies

```bash
cd backend
npm install
```

### Step 2 — Configure your database

Set `DATABASE_URL` in `backend/.env` to your PostgreSQL connection string.

Example (Neon):
```
DATABASE_URL=postgresql://<user>:<password>@<host>.neon.tech/<dbname>?sslmode=require
```

### Step 3 — Apply the schema

The project includes a complete migration history. Apply all migrations:

```bash
cd backend
npx prisma migrate deploy
```

> If you are setting up a fresh database for development and want to apply the schema directly without migration history:
> ```bash
> npx prisma db push
> ```

### Step 4 — Generate Prisma client

```bash
npx prisma generate
```

### Step 5 — Seed initial users

```bash
npm run seed
```

This creates the four default users (see [Test Credentials](#11-test-credentials)).

---

## 8. Backend Setup

```bash
# From project root
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your values

# Generate Prisma client
npx prisma generate

# Apply database migrations
npx prisma migrate deploy

# Seed initial users
npm run seed

# Development mode (hot reload)
npm run dev

# Production build
npm run build

# Production run
npm start
```

The backend runs on `http://localhost:5000` by default.

Health check endpoint: `GET http://localhost:5000/api/health`

---

## 9. Frontend Setup

```bash
# From project root
cd frontend

# Install dependencies
npm install

# Configure environment
# Create frontend/.env with VITE_API_URL=http://localhost:5000/api

# Development mode
npm run dev

# Production build
npm run build

# Preview production build locally
npm run preview
```

The development server runs on `http://localhost:5173` by default.

---

## 10. Running the Full Application

Follow these steps in order:

### 1. Start the database

Ensure your PostgreSQL database is running and accessible at the `DATABASE_URL` configured in `backend/.env`.

### 2. Start the backend

```bash
cd backend
npm run dev
```

Backend: `http://localhost:5000`  
Health check: `http://localhost:5000/api/health`

### 3. Start the frontend

```bash
cd frontend
npm run dev
```

Frontend: `http://localhost:5173`

### 4. Open the application

Navigate to [http://localhost:5173](http://localhost:5173) in your browser.

---

## 11. Test Credentials

The seed script (`backend/prisma/seed.ts`) creates the following default users:

| Role | Email | Password |
|---|---|---|
| `ADMIN` | `admin@minierp.com` | `Admin@123` |
| `SALES` | `sales@minierp.com` | `Sales@123` |
| `WAREHOUSE` | `warehouse@minierp.com` | `Warehouse@123` |
| `ACCOUNTS` | `accounts@minierp.com` | `Accounts@123` |

> Run `npm run seed` from the `backend/` directory to create these users if they do not already exist.

---

## 12. API Information

All API routes are prefixed with `/api`. Authentication uses **JWT Bearer tokens**.

### Authentication Header

```
Authorization: Bearer <token>
```

### API Groups

| Group | Base Path | Auth Required | Notes |
|---|---|---|---|
| Authentication | `/api/auth` | No (login), Yes (me) | Login returns JWT |
| Customers | `/api/customers` | Yes | RBAC: create/edit = ADMIN/SALES, delete = ADMIN |
| Products | `/api/products` | Yes | RBAC: create/edit = ADMIN/WAREHOUSE, delete = ADMIN |
| Stock IN | `/api/products/:id/stock-in` | Yes | ADMIN/WAREHOUSE only |
| Stock OUT | `/api/products/:id/stock-out` | Yes | ADMIN/WAREHOUSE only |
| Stock Movements | `/api/products/:id/stock-movements` | Yes | All authenticated |
| Low Stock | `/api/products/low-stock` | Yes | All authenticated |
| Challans | `/api/challans` | Yes | RBAC: create/confirm/cancel = ADMIN/SALES |
| Follow-ups (global) | `/api/followups` | Yes | ADMIN/SALES only |
| Follow-ups (customer) | `/api/customers/:id/follow-ups` | Yes | RBAC enforced |
| Assignable Users | `/api/users/assignable` | Yes | ADMIN/SALES only; returns safe fields only |

### Key Behaviours

- All list endpoints support **pagination** via `?page=<n>&limit=<n>` (default: page 1, limit 10, max 100)
- Customer, product, and challan lists support **search** via `?search=<query>`
- Customer list supports **status** and **customerType** filtering
- Challan list supports **status** filtering
- All errors return `{ "success": false, "message": "..." }` — no stack traces exposed
- HTTP status codes used: 200, 201, 400, 401, 403, 404, 409, 500

---

## 13. Architecture

### Application Architecture

```
Browser
  │
  ▼
React Frontend (Vite, TypeScript)
  │  axios HTTP client
  │  Authorization: Bearer <token>
  ▼
Express REST API (Node.js, TypeScript)
  │
  ├── authenticate middleware  ← validates JWT, attaches user to request
  ├── authorize middleware     ← checks role against allowed roles
  │
  ▼
Controllers (thin: validate input, call service, send response)
  │
  ▼
Services (business logic: checks, calculations, data access)
  │
  ▼
Prisma ORM
  │
  ▼
Neon PostgreSQL (managed cloud database)
```

### Authentication Flow

```
POST /api/auth/login
  → validate email + password with bcrypt
  → sign JWT (userId, role, 7d expiry)
  → return token

Subsequent requests:
  → Authorization: Bearer <token>
  → authenticate middleware verifies token
  → req.user = { userId, role }
  → authorize middleware checks req.user.role
  → controller proceeds if allowed
```

### RBAC

| Role | Allowed Operations |
|---|---|
| `ADMIN` | All operations across all modules |
| `SALES` | CRM (customers, follow-ups), challans |
| `WAREHOUSE` | Products, inventory (stock IN/OUT) |
| `ACCOUNTS` | Read-only access to challans and products |

> **Important:** Backend authorization is authoritative. Frontend permission checks control UI visibility only and do not replace server-side enforcement. A role violation always returns `403 Forbidden` from the API regardless of frontend state.

---

## 14. Key Business Workflows

### Customer Workflow

```
Create Customer (ADMIN/SALES)
  → Set status: Lead / Active / Inactive
  → Add follow-up notes and scheduled follow-up date
  → Manage follow-up tasks via Customer Details
```

### Inventory Workflow

```
Stock IN
  → Add quantity with reason
  → StockMovement record created (type: IN)
  → currentStock increases

Stock OUT
  → Subtract quantity with reason
  → currentStock checked ≥ requested quantity
  → If insufficient → rejected (409 error)
  → StockMovement record created (type: OUT)
  → currentStock decreases
```

### Challan Workflow

```
Create Challan (DRAFT)
  → Select customer + products + quantities
  → Stock availability checked pre-creation
  → Product snapshot (name, SKU, price) stored in ChallanItem
  → Challan number auto-generated

Confirm Challan (DRAFT → CONFIRMED)
  → Stock re-validated inside a database transaction
  → All stock deductions and StockMovement records committed atomically
  → If ANY operation fails → full rollback, no partial deduction
  → Challan status set to CONFIRMED only if all writes succeed

Cancel Challan (DRAFT → CANCELLED)
  → Only DRAFT challans can be cancelled
  → No stock impact (DRAFT did not deduct stock)
  → CONFIRMED challans cannot be cancelled
```

### Follow-up Workflow

```
Create Follow-up (PENDING)
  → Set note, optional due date, optional assignee

Status Transitions:
  PENDING  → COMPLETED
  PENDING  → CANCELLED
  COMPLETED / CANCELLED → PENDING (Reopen)

Overdue:
  Derived in the frontend only.
  A follow-up is considered overdue when:
    status === PENDING AND followUpAt < current time
  OVERDUE is NOT stored in the database.
```

---

## 15. Security

- **Passwords** are hashed with `bcryptjs` (salt rounds: 12). Plaintext passwords are never stored or returned.
- **JWT tokens** are signed with a secret key stored in environment variables, not in source code.
- **API responses** never include `passwordHash` or any sensitive credential fields.
- **Input validation** uses Zod on all create/update endpoints. Malformed requests return 400 with field-level error messages.
- **RBAC** is enforced in the `authorize` middleware on every restricted route — it cannot be bypassed from the frontend.
- **Security headers** are applied via `helmet`.
- **CORS** is restricted to the configured `FRONTEND_URL`.

---

## 16. Responsive UI

The frontend has been manually verified across the following viewport sizes:

- 1440px (desktop)
- 1280px (desktop)
- 1024px (tablet)
- 768px (tablet)
- 600px (mobile/tablet)
- 430px (mobile)
- 390px (mobile)
- 375px (mobile)

All major pages — Login, Dashboard, Customers, Customer Details, Products, Inventory, Challans — were verified for no horizontal overflow, no clipped controls, and no broken layouts.

---

## 17. Testing & QA

The following verification was performed before release:

| Area | Method |
|---|---|
| Backend TypeScript | `tsc` — zero errors |
| Backend build | `npm run build` — exits code 0 |
| Frontend TypeScript | `tsc -b` — zero errors |
| Frontend build | `npm run build` — exits code 0 |
| Frontend ESLint | `eslint src` — zero errors |
| Authentication | Manual: login, refresh, logout, invalid credentials, expired token |
| RBAC | Manual + `verify-users.ts` script: all 4 roles tested for 403/200 |
| Assignable Users API | `verify-users.ts`: 11/11 checks pass — Unauthenticated, ADMIN, SALES, WAREHOUSE, ACCOUNTS, safe response, role filtering |
| Customer CRUD | Manual: create, edit, search, filter, delete |
| Product CRUD | Manual: create, edit, search, filter, delete |
| Inventory | Manual: stock IN, stock OUT, low-stock detection, negative-stock protection |
| Challan workflow | Manual: create, confirm (stock deduction), cancel, invalid transition |
| Follow-up workflow | Manual: create, edit, assign, complete, cancel, reopen, delete, overdue |
| Responsive | Manual: 375px to 1440px across all major pages |
| Network stability | DevTools: no repeated `/me` calls, no request loops |
| Release audit | Formal 60-point case-study requirements audit: 60/60 PASS |

> The project uses manual verification and custom `tsx` test scripts. A full automated test suite (Jest, Playwright, etc.) is listed as a future enhancement.

---

## 18. Deployment

### Local Development

Follow the [Running the Full Application](#10-running-the-full-application) instructions above.

### Production Build (Local)

**Backend:**
```bash
cd backend
npm run build       # compiles TypeScript to dist/
npm start           # runs compiled dist/server.js
```

**Frontend:**
```bash
cd frontend
npm run build       # outputs to frontend/dist/
npm run preview     # serves the production build locally
```

### Public Deployment

Public cloud deployment is not currently configured. The application can be run locally using the instructions above.

To deploy to a cloud platform, you would typically:
1. Host the PostgreSQL database on a managed service (e.g. Supabase, Neon, Railway)
2. Deploy the Express backend to a Node.js hosting platform (e.g. Railway, Render, Fly.io)
3. Deploy the Vite frontend as a static site (e.g. Vercel, Netlify, Cloudflare Pages)
4. Update `FRONTEND_URL` (backend) and `VITE_API_URL` (frontend) with the production URLs

---

## 19. Release

The current release state is tracked in Git.

```bash
git log --oneline -5
```

The final release commit is tagged `Phase 11: Final production release`. A subsequent patch (`fix: wrap confirmChallan writes in prisma transaction for atomicity`) was applied to resolve a low-severity atomicity issue identified in the Step 3 API audit.

See `git log` for the current release commit hash.

A release archive (`mini-erp-crm-release.zip`) is included in the project directory. It was generated from the HEAD commit using:

```bash
git archive --format=zip --output=mini-erp-crm-release.zip HEAD
```

---

## 20. Known Limitations

| Limitation | Notes |
|---|---|
| No public cloud deployment | Application runs locally only |
| No Docker / docker-compose | Manual setup required |
| No CI/CD pipeline | No automated GitHub Actions or similar |
| No automated test suite | Manual + scripted verification only; no Jest/Playwright |
| No PDF invoice generation | Challan confirmation does not produce a printable PDF |
| No file/image upload | Product images are not supported |
| No email notifications | Follow-up due-date reminders are not sent by email |
| No real-time updates | Dashboard data requires manual refresh; no WebSocket/SSE |
| Single database | No read-replica or connection pooling for scale |

---

## 21. Future Enhancements

The following enhancements are planned but not yet implemented:

- **Docker / docker-compose** for one-command local setup
- **CI/CD pipeline** (GitHub Actions) for automated build and test
- **Automated test suite** (Jest unit tests, Playwright end-to-end)
- **PDF challan generation** for printable/shareable documents
- **Email notifications** for follow-up reminders
- **Advanced reporting** and export (CSV, Excel)
- **Product image upload** via cloud object storage
- **Real-time dashboard** using WebSockets or Server-Sent Events
- **Public deployment** on a managed cloud platform

---

*MINI ERP / CRM — built as a full-stack project demonstration.*
