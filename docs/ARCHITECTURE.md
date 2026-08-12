# Architecture Documentation

## 1. High-Level Flow

```
Browser
    ↓
React + TypeScript + Vite
    ↓
REST API
    ↓
Node.js + Express + TypeScript
    ↓
Controllers
    ↓
Services
    ↓
Prisma ORM
    ↓
Neon PostgreSQL
```

## 2. Frontend Architecture

The frontend is a single-page application (SPA) built with React, TypeScript, and Vite.

### Structure

- **`pages/`**: Top-level route components (e.g., Dashboard, Login, Customers, Products, Challans).
- **`components/`**: Reusable UI elements (e.g., `Card`, `Button`, `Badge`) and domain-specific widgets (e.g., `FollowUpCard`).
- **`layout/`**: Application shell, including Sidebar and Header navigation.
- **`services/`**: API interaction layer (Axios wrappers for data fetching).
- **`hooks/`**: Custom React hooks (`useAuth`, `useDashboard`) encapsulating state and data fetching logic.
- **`context/`**: Global state management, primarily the `AuthContext` for user session and role data.
- **`routing/`**: Client-side route definitions using React Router.

### Permissions

Frontend permissions are strictly UX-level restrictions designed to improve usability. The UI hides buttons, links, and pages that the current user's role cannot access. **The backend remains authoritative for actual authorization.**

## 3. Backend Architecture

The backend is a REST API built with Node.js, Express, and TypeScript. It follows a layered architecture:

```
Route → middleware (auth/RBAC) → validation (Zod) → Controller → Service → Prisma ORM → Database
```

### Layers

- **Routes (`src/routes/`)**: Map HTTP endpoints (e.g., `POST /api/customers`) to their respective controllers. They also apply authentication and RBAC middleware.
- **Middleware (`src/middleware/`)**: Global and route-specific logic. `authenticate` verifies JWTs. `authorize` enforces RBAC.
- **Validation (`src/validators/`)**: Zod schemas that validate incoming request payloads before they reach the controller.
- **Controllers (`src/controllers/`)**: Thin handlers that parse the HTTP request, invoke the appropriate service, and return the HTTP response.
- **Services (`src/services/`)**: The core business logic layer. Performs business rule checks, calculations, and orchestrates database calls.
- **Prisma (`prisma/`)**: Database access layer. Prisma Client provides type-safe queries.

## 4. Authentication Flow

1. **Login**: Client sends email/password to `POST /api/auth/login`.
2. **JWT Issued**: Backend verifies credentials with `bcrypt` and issues a JSON Web Token (JWT) containing the user ID and role.
3. **Frontend Stores State**: The frontend receives the JWT, stores it locally, and updates the `AuthContext`.
4. **API Requests**: The frontend attaches the token as an `Authorization: Bearer <token>` header to all protected API requests.
5. **`authenticate` middleware**: Validates the JWT signature and expiration. If invalid or missing, returns **`401 Unauthenticated`**.
6. **`authorize` middleware**: Checks if the authenticated user's role is permitted to access the route. If authenticated but lacking the required role, returns **`403 Forbidden`**.

## 5. Role-Based Access Control (RBAC)

The system enforces four strict roles:

| Role | Permissions |
|---|---|
| `ADMIN` | Full access across all modules, including destructive actions (delete). |
| `SALES` | Access to Customer CRM, Challan creation/management, and Follow-ups. |
| `WAREHOUSE` | Access to Product catalog, Inventory (Stock IN/OUT), and Stock Movements. |
| `ACCOUNTS` | Read-only access to Challans and Products for auditing/invoicing purposes. |

> **Security Note**: While the frontend hides unavailable actions, the backend `authorize` middleware strictly enforces these rules on every incoming request.

## 6. Database Architecture

The application uses **Neon PostgreSQL** as its managed database, accessed via the **Prisma ORM**.

### Core Models

- **`User`**: System users (ADMIN, SALES, WAREHOUSE, ACCOUNTS).
- **`Customer`**: CRM entities containing contact details, type, and status.
- **`Product`**: Inventory items containing SKU, pricing, minimum stock thresholds, and current stock.
- **`StockMovement`**: Immutable ledger of inventory changes (IN/OUT) with quantity, reason, and creator.
- **`Challan`**: Sales documents linked to a customer. Tracks overall status (DRAFT/CONFIRMED/CANCELLED).
- **`ChallanItem`**: Individual products within a challan. Stores a historical snapshot of the product name, SKU, and price at the time of creation.
- **`FollowUp`**: CRM tasks linked to a customer and assigned to a user, tracking notes and scheduled dates.

## 7. Core Business Flows

### Customer Workflow
Create Customer → Update Status (Lead/Active/Inactive) → Schedule Follow-ups → Create Challans.

### Product & Inventory Workflow
- **Stock IN**: Increase stock quantity. Requires a mandatory reason. Logs a `StockMovement` (type: IN).
- **Stock OUT**: Decrease stock quantity. Requires a mandatory reason. Rejected if requested quantity exceeds available stock. Logs a `StockMovement` (type: OUT).

### Sales Challan Workflow
1. **DRAFT**: Challan created with customer and items. Pre-creation stock check validates availability. No stock is deducted yet.
2. **CONFIRMED**: Status changes to Confirmed. Stock is deducted.
   - **Transaction Safety**: Confirmation uses a database transaction (`prisma.$transaction`). Stock deduction, `StockMovement` creation, and status updates occur atomically. If any step fails (e.g., concurrent stock depletion), the entire operation rolls back safely.
3. **CANCELLED**: Draft challan is voided. No stock impact.

### Follow-Up Workflow
- **Status Transitions**: `PENDING` → `COMPLETED` or `CANCELLED`.
- **Reopen**: `COMPLETED` or `CANCELLED` → `PENDING`.
- **Overdue**: This is a derived state calculated dynamically on the frontend. If a follow-up is `PENDING` and its `followUpAt` date is in the past, it displays as Overdue. It is not stored as a distinct database status.

## 8. Security Architecture

- **JWT**: Stateless, signed tokens for authentication.
- **RBAC**: Four strict roles enforced at the route level.
- **Input Validation**: Strict Zod schemas reject malformed or unexpected data before processing.
- **Safe API Responses**: Database queries explicitly select safe fields. Password hashes are never returned in API payloads.
- **Environment Variables**: All secrets (JWT keys, database connection strings) are loaded via environment variables and are never committed to source control.
