# ApexMfg Mini ERP — Work Orders & Live Operations Dashboard

A full-stack manufacturing operations management application built for the Round 2 Technical POC. It enables Admins to create, assign, edit, filter, and delete work orders while Operators manage their assigned queue, with real-time multi-session updates and a persistent audit trail.

---

## 1. Tech Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, Axios, Socket.IO Client, Lucide React |
| **Backend** | Node.js, Express 4, TypeScript, Zod (validation), JWT (`jsonwebtoken`), `bcryptjs`, Socket.IO, Helmet, Morgan |
| **Database & ORM** | PostgreSQL, Prisma ORM (`@prisma/client`), Prisma Migrations (`prisma migrate dev`) |
| **Testing & Tooling** | Vitest, Supertest, Postman Collection (`docs/postman_collection.json`), Docker Compose (optional) |

---

## 2. Prerequisites

- **Node.js** `v20+` (verified on `v24.17.0`)
- **npm** `v10+`
- **PostgreSQL** `v14+` running locally (or via the included `docker-compose.yml`)

---

## 3. Step-by-Step Setup & Run Guide

### Step 1: Clone / Open the Project

```bash
git clone <your-repo-url>
cd HKround2
```

### Step 2: Start PostgreSQL (Skip if already running locally)

If you do not have PostgreSQL running locally, you can start one with Docker Compose:

```bash
docker compose up -d
```

### Step 3: Configure Environment Variables

Create `.env` files from the provided `.env.example` templates (never commit `.env` with real credentials).

**Backend (`backend/.env`):**

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/hkround2"
JWT_SECRET="replace-with-a-strong-random-secret"
JWT_EXPIRES_IN="8h"
CORS_ORIGIN="http://localhost:5173"
```

**Frontend (`frontend/.env`):**

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### Step 4: Install Backend Dependencies, Migrate Database & Seed Demo Data

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```

> **Note:** `npx prisma db seed` executes `tsx prisma/seed.ts` (configured under `"prisma.seed"` in `backend/package.json`) and seeds 1 Admin, 2 Operators, 15 Work Orders, and initial Audit Log entries.

### Step 5: Start the Backend Server

```bash
npm run dev
```

The Express API + Socket.IO server will start on **`http://localhost:5000`**.

### Step 6: Install & Start the Frontend Application

Open a **second terminal** from the project root:

```bash
cd frontend
npm install
npm run dev
```

The React application will start on **`http://localhost:5173`**.

### Step 7: Inspect Database (Optional)

To visually inspect PostgreSQL tables (`User`, `WorkOrder`, `ActivityLog`) in your browser:

```bash
cd backend
npx prisma studio
```

---

## 4. Seeded Demo Accounts (Local Evaluation Only)

All demo accounts use **bcrypt-hashed passwords** (`bcryptjs`, 10 salt rounds) and clearly fictional company data:

| Role | Username | Email | Password | Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin@apexmfg.demo` | `Admin@123` | Manage all work orders, assign operators, delete orders, view dashboard & audit log |
| **Operator A** | `operator1` | `aarav@apexmfg.demo` | `Operator@123` | View own assigned orders, transition status (`Pending → In Progress → Completed`) |
| **Operator B** | `operator2` | `priya@apexmfg.demo` | `Operator@123` | View own assigned orders, transition status (`Pending → In Progress → Completed`) |

Seed data includes **1 Admin**, **2 Operators**, and **15 Work Orders** spanning `Pending`, `In Progress`, and `Completed` statuses, `Low`/`Medium`/`High` priorities, and past/future due dates (including overdue items).

---

## 5. API Documentation

Import [`docs/postman_collection.json`](./docs/postman_collection.json) into Postman, or use the endpoints below:

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticates user with `username` (or email) & `password`; returns JWT + user profile |
| `GET` | `/api/auth/me` | Authenticated | Returns current logged-in user profile |
| `GET` | `/api/users/operators` | Admin only | Lists operator accounts for assignment dropdown |
| `GET` | `/api/work-orders` | Authenticated | Role-scoped paginated list (`?page=1&limit=8&search=&status=&priority=`) |
| `GET` | `/api/work-orders/:id` | Authenticated | Get single order (Operators can only access orders assigned to them) |
| `POST` | `/api/work-orders` | Admin only | Create work order with backend Zod validation & unique `orderNumber` check (`409`) |
| `PATCH` | `/api/work-orders/:id` | Admin / Assigned Operator | Admin: edit/assign/advance status. Operator: status-only on own assigned orders (`Pending → In Progress → Completed`) |
| `DELETE` | `/api/work-orders/:id` | Admin only | Delete work order inside transaction while preserving `ActivityLog` history |
| `GET` | `/api/dashboard` | Authenticated | Role-scoped accurate DB counts: `total`, `pending`, `inProgress`, `completed`, `overdue`, `byPriority` |
| `GET` | `/api/activity` | Admin only | Returns paginated `ActivityLog` entries (`?page=1&limit=10&search=`, defaults to latest 10) |

### HTTP Status Codes

- `200` / `201`: Success
- `400`: Validation failure, invalid calendar date, or invalid/backward status transition
- `401`: Missing, invalid, or expired JWT
- `403`: Insufficient role permissions or Operator attempting non-status/unassigned edit
- `404`: Resource not found
- `409`: Duplicate `orderNumber`

---

## 6. Architecture & Design Decisions

1. **Per-Tab Session Auth (`sessionStorage`) + Backend JWT Enforcement:**
   - Auth tokens are stored in `sessionStorage` so two tabs in the same browser can run Admin and Operator sessions side by side during live demos without overwriting each other.
   - All authorization is strictly enforced in Express middlewares (`authenticate`, `authorize`) and service-layer ownership checks.
2. **Strict Linear State Machine:**
   - Work-order status transitions are enforced server-side via `ALLOWED_TRANSITIONS`: `Pending → In Progress → Completed`. Backward transitions or status skipping return `400 Bad Request`.
3. **Audit History Preservation on Delete:**
   - `ActivityLog` references `WorkOrder` with `onDelete: SetNull` and snapshots `orderNumber`, `orderTitle`, and `actorName` directly on every audit row. Deleting a work order removes it from `WorkOrder` while retaining all historical entries plus a `DELETED` log entry.
4. **Real-Time Multi-Session Sync (`Socket.IO` + Fallback Poll):**
   - Socket.IO authenticates connections via JWT handshake and joins role/user-specific rooms (`role:ADMIN`, `user:<id>`). Any create, update, assignment, status change, or delete broadcasts `workOrder:changed` in real time (< 1 second). If a WebSocket disconnects, an 8-second fallback poll ensures updates still arrive within the 10-second SLA.
5. **Database Indexing & Query Performance:**
   - `WorkOrder` defines PostgreSQL B-tree indexes on `status`, `priority`, `assignedToId`, `dueDate`, and `createdAt DESC`.
   - `ActivityLog` defines indexes on `createdAt DESC` and `workOrderId` so `GET /api/dashboard` (`groupBy` + `count`) and `GET /api/activity` (`ORDER BY created_at DESC LIMIT 10`) avoid full table scans as rows grow.
6. **Reusable Frontend Component System:**
   - Common UI primitives (`Button`, `Input`, `Select`, `Textarea`, `Badge`, `Card`, `Modal`, `Drawer`, `Pagination`, `LoadingState`, `EmptyState`, `ErrorState`, `ToastContainer`) live in `frontend/src/components/common/`.

---

## 7. Automated Backend Tests

Run the integration test suite (Vitest + Supertest against PostgreSQL):

```bash
cd backend
npm test
```

Covered test suites (**11 tests passing**):
- `tests/auth.test.ts`: Seeded Admin/Operator login, invalid login `401`, unauthenticated `401`, Operator `403` on Admin routes.
- `tests/workOrders.test.ts`: Validation & invalid calendar date rejection, duplicate `orderNumber` `409`, Operator list scoping & pagination, Operator `403` on unassigned/non-status edits, forward-only status transitions (`Pending → In Progress → Completed`) and backward/skip blocking.
- `tests/audit.test.ts`: Dashboard count accuracy and `ActivityLog` preservation after deleting a work order.

---

## 8. Demo Walkthrough Checklist

1. Open Tab 1 (`http://localhost:5173`) and sign in as **Admin** (`admin` / `Admin@123`).
2. Create a new work order and assign it to **Operator A** (`operator1`).
3. Demonstrate search, status/priority filtering, and dashboard KPI counts.
4. Open Tab 2 (or an Incognito window) and sign in as **Operator A** (`operator1` / `Operator@123`).
5. Click **Start Work** (`Pending → In Progress`) on the assigned order in Tab 2.
6. Observe Tab 1 (Admin) dashboard counts, order table, and Activity Audit feed update automatically without refreshing.
7. Demonstrate a denied action (e.g., Operator attempting `POST /api/work-orders` or backward status change returning `403`/`400`).
8. Delete a test order as Admin and show its audit trail remains visible in **Activity Audit**.

---

## 9. AI Tool Disclosure & Known Limitations

- **AI Disclosure:** Built with assistance from Antigravity AI coding assistant for project scaffolding, Prisma schema/migration setup, Express/Socket.IO modules, Vitest integration tests, and React common UI components. All generated code, database schema, security rules, and tests were reviewed and verified locally.
- **Known Limitations / Notes:**
  - CSV export exports the currently loaded page of work orders; full-dataset server-side CSV export can be added as an enhancement.
  - Real-time notifications target connected Socket.IO sessions; multi-instance horizontal scaling would require a Redis Socket.IO adapter.
