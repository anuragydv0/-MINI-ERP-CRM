# Mini ERP / CRM — API Reference

## Base URL

```
http://localhost:5000/api
```

---

## Authentication

All protected endpoints require a JWT Bearer token.

### Obtain a Token

```
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@minierp.com",
  "password": "Admin@123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "<jwt>",
    "user": { "id": "...", "name": "...", "email": "...", "role": "ADMIN" }
  }
}
```

### Use the Token

Add to every subsequent request:

```
Authorization: Bearer <token>
```

---

## Roles & Authorization

| Role | Permissions |
|---|---|
| `ADMIN` | Full access to all endpoints |
| `SALES` | CRM, customers, challans, follow-ups |
| `WAREHOUSE` | Products, inventory (stock IN/OUT) |
| `ACCOUNTS` | Read-only: challans, products |

> **Backend authorization is authoritative.** Frontend permission checks are UI-only; role violations always return `403 Forbidden` from the API.

---

## Endpoint Reference

### Authentication

| Method | Path | Auth | Role |
|---|---|---|---|
| `POST` | `/auth/login` | No | Any |
| `GET` | `/auth/me` | Yes | Any |
| `GET` | `/health` | No | Any |

---

### Customers

| Method | Path | Auth | Role |
|---|---|---|---|
| `GET` | `/customers` | Yes | Any |
| `GET` | `/customers/:id` | Yes | Any |
| `POST` | `/customers` | Yes | ADMIN, SALES |
| `PUT` | `/customers/:id` | Yes | ADMIN, SALES |
| `DELETE` | `/customers/:id` | Yes | ADMIN |

#### Create / Update Customer — Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | Yes | min 2 chars |
| `mobile` | string | Yes | min 10 chars |
| `email` | string | No | valid email format |
| `businessName` | string | No | |
| `gstNumber` | string | No | |
| `customerType` | enum | Yes | `RETAIL` \| `WHOLESALE` \| `DISTRIBUTOR` |
| `address` | string | Yes | min 5 chars |
| `status` | enum | No | `LEAD` \| `ACTIVE` \| `INACTIVE` (default: `LEAD`) |
| `followUpDate` | ISO datetime | No | |
| `notes` | string | No | |

---

### Products

| Method | Path | Auth | Role |
|---|---|---|---|
| `GET` | `/products` | Yes | Any |
| `GET` | `/products/low-stock` | Yes | Any |
| `GET` | `/products/:id` | Yes | Any |
| `POST` | `/products` | Yes | ADMIN, WAREHOUSE |
| `PUT` | `/products/:id` | Yes | ADMIN, WAREHOUSE |
| `DELETE` | `/products/:id` | Yes | ADMIN |

#### Create / Update Product — Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | Yes | min 2 chars |
| `sku` | string | Yes | must be unique |
| `category` | string | Yes | |
| `unitPrice` | number | Yes | > 0 |
| `currentStock` | integer | No | ≥ 0, default 0 |
| `minimumStock` | integer | No | ≥ 0, default 0 |
| `warehouse` | string | Yes | |

---

### Inventory

| Method | Path | Auth | Role |
|---|---|---|---|
| `POST` | `/products/:productId/stock-in` | Yes | ADMIN, WAREHOUSE |
| `POST` | `/products/:productId/stock-out` | Yes | ADMIN, WAREHOUSE |
| `GET` | `/products/:productId/stock-movements` | Yes | Any |

#### Stock IN / OUT — Body

```json
{ "quantity": 50, "reason": "Supplier delivery" }
```

> Stock OUT is rejected if `quantity > currentStock` — negative stock is impossible.

---

### Challans

| Method | Path | Auth | Role |
|---|---|---|---|
| `GET` | `/challans` | Yes | Any |
| `GET` | `/challans/summary` | Yes | Any |
| `GET` | `/challans/:id` | Yes | Any |
| `POST` | `/challans` | Yes | ADMIN, SALES |
| `POST` | `/challans/:id/confirm` | Yes | ADMIN, SALES |
| `POST` | `/challans/:id/cancel` | Yes | ADMIN, SALES |

#### Create Challan — Body

```json
{
  "customerId": "<uuid>",
  "items": [
    { "productId": "<uuid>", "quantity": 5 },
    { "productId": "<uuid>", "quantity": 2 }
  ]
}
```

#### Status Transitions

```
DRAFT  →  CONFIRMED   (stock deducted atomically via DB transaction)
DRAFT  →  CANCELLED   (no stock impact)
CONFIRMED / CANCELLED  →  any  (rejected — invalid transition)
```

---

### Follow-Ups

| Method | Path | Auth | Role |
|---|---|---|---|
| `GET` | `/followups` | Yes | ADMIN, SALES |
| `GET` | `/followups/:id` | Yes | ADMIN, SALES |
| `PUT` | `/followups/:id` | Yes | ADMIN, SALES |
| `PATCH` | `/followups/:id/status` | Yes | ADMIN, SALES |
| `DELETE` | `/followups/:id` | Yes | ADMIN |
| `GET` | `/customers/:customerId/follow-ups` | Yes | Any |
| `POST` | `/customers/:customerId/follow-ups` | Yes | ADMIN, SALES |

#### Create Follow-Up — Body

```json
{
  "note": "Discuss renewal terms",
  "followUpAt": "2026-09-15T10:30:00.000Z",
  "assignedToId": "<uuid>"
}
```

#### Status Values

| Value | Description |
|---|---|
| `PENDING` | Active — not yet actioned |
| `COMPLETED` | Actioned successfully |
| `CANCELLED` | Dismissed / no longer needed |

> **OVERDUE is not an API status.** It is derived on the frontend: `status === PENDING AND followUpAt < now()`.

---

### Users

| Method | Path | Auth | Role |
|---|---|---|---|
| `GET` | `/users/assignable` | Yes | ADMIN, SALES |

Returns ADMIN and SALES users only. Response fields: `id`, `name`, `email`, `role`. No `passwordHash` returned.

---

## Pagination

All list endpoints (`/customers`, `/products`, `/challans`) support:

| Parameter | Default | Maximum | Description |
|---|---|---|---|
| `page` | 1 | — | Page number |
| `limit` | 10 | 100 | Records per page |

**Response envelope:**

```json
{
  "success": true,
  "data": [...],
  "page": 1,
  "limit": 10,
  "total": 42,
  "totalPages": 5
}
```

---

## Search & Filtering

| Endpoint | Parameter | Searches |
|---|---|---|
| `GET /customers` | `?search=` | name, mobile, email (case-insensitive) |
| `GET /customers` | `?status=` | `LEAD` \| `ACTIVE` \| `INACTIVE` |
| `GET /customers` | `?customerType=` | `RETAIL` \| `WHOLESALE` \| `DISTRIBUTOR` |
| `GET /products` | `?search=` | name, SKU (case-insensitive) |
| `GET /products` | `?category=` | exact category string |
| `GET /products` | `?warehouse=` | exact warehouse string |
| `GET /challans` | `?search=` | challan number (case-insensitive) |
| `GET /challans` | `?status=` | `DRAFT` \| `CONFIRMED` \| `CANCELLED` |

---

## Error Format

All errors return a consistent JSON structure:

```json
{
  "success": false,
  "message": "Human-readable error description"
}
```

Validation errors include field-level detail where applicable. No stack traces or secrets are exposed in error responses.

---

## HTTP Status Codes

| Code | Meaning |
|---|---|
| `200` | Success (read, update, action) |
| `201` | Created (resource successfully created) |
| `400` | Bad request (validation failure, insufficient stock, invalid status transition) |
| `401` | Unauthenticated (missing or invalid token) |
| `403` | Forbidden (authenticated but insufficient role) |
| `404` | Resource not found |
| `409` | Conflict (e.g. duplicate SKU) |
| `500` | Unexpected server error |

---

## Postman Collection

Import `docs/Mini-ERP-CRM.postman_collection.json` into Postman for a complete, runnable collection with pre-built test scripts that auto-capture JWT tokens and resource IDs.
