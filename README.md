# STYLESTORE — Multi-Branch Fashion E-commerce & Retail Management System

**STYLESTORE** is an enterprise-grade fullstack multi-branch fashion retail and e-commerce platform. It provides real-time branch inventory synchronization, atomic race-condition prevention, multi-role access control (RBAC), and customer-facing shopping experience inspired by European luxury fashion houses (Zara, COS, Massimo Dutti).

---

## 🏛 System Architecture

```
STYLESTORE /
├── backend/                       # Node.js + Express + TypeScript + MongoDB
│   ├── src/
│   │   ├── config/                # Database (Mongoose), Environment, Cloudinary
│   │   ├── models/                # User, Product, Category, Branch, Inventory, Order, InventoryLog, Discount, Review
│   │   ├── middlewares/           # Auth (JWT), RBAC Guards, Error Handler, Zod Validator
│   │   ├── controllers/           # Auth, Products, Orders, Inventory, Reports, Categories, Branches, Discounts
│   │   ├── routes/                # REST API Endpoints (/api/*)
│   │   ├── services/              # InventoryService (Atomic Operations), OrderService, DiscountService
│   │   └── utils/                 # seed.ts (Full Database Seeding), auditTest.ts (E2E Test Suite)
│   ├── .env.example               # Environment Variables Template
│   └── package.json
│
└── frontend/                      # React 18 + TypeScript + Tailwind CSS + Vite
    ├── src/
    │   ├── api/                   # Axios Client with auto-proxy & Admin API integration
    │   ├── context/               # AuthContext, CartContext, FavoritesContext
    │   ├── components/            # Layout (Navbar, Footer, CartDrawer, SearchModal), Product & BranchStockWidget
    │   └── pages/
    │       ├── HomePage.tsx       # Hero, Category Cards, New Arrivals, Best Sellers
    │       ├── CatalogPage.tsx    # Multi-facet filters (Gender, Category, Brand, Color, Size, On-Sale)
    │       ├── ProductDetailPage.tsx # Image Gallery, Branch Availability Widget, Reviews
    │       ├── CartPage.tsx       # Persistent LocalStorage Shopping Bag
    │       ├── CheckoutPage.tsx   # Branch Fulfillment Selector, Courier vs Pickup, COD
    │       ├── OrderSuccessPage.tsx # Order Confirmation with STY-2026-XXXX Number
    │       ├── ProfilePage.tsx    # Live Order Status Stepper, Favorites, Profile Settings
    │       └── admin/             # Role-Protected Admin Operations Console
    │           ├── AdminRouteGuard.tsx     # Route Protection by Role
    │           ├── AdminLayout.tsx         # Dark Sidebar, Role & Branch Badges
    │           ├── AdminDashboardPage.tsx  # Dynamic KPI Cards, Recharts Area & Pie Charts
    │           ├── AdminProductsPage.tsx   # Products Data Table & Dynamic Variants Builder
    │           ├── AdminInventoryPage.tsx  # Branch Matrix, Stock-In/Out & Audit Logs
    │           ├── AdminOrdersPage.tsx     # Order Lifecycle Manager & Details Drawer
    │           ├── AdminCategoriesPage.tsx # Category Management
    │           ├── AdminBranchesPage.tsx   # Physical Store Network & Sales Comparison
    │           ├── AdminDiscountsPage.tsx  # Promotions & Date Ranges
    │           ├── AdminCustomersPage.tsx  # Customer Directory & Order History
    │           └── AdminReportsPage.tsx    # Telemetry Analytics & Export to CSV
    └── package.json
```

---

## 🔑 Test Credentials (All 4 User Roles)

All accounts can be populated instantly via `npm run seed` in the backend. 
Additionally, the `/login` page includes **1-Click Quick Demo Login** buttons.

| Role | Email | Password | Branch Scope | Permissions |
|---|---|---|---|---|
| **Super Admin** | `admin@stylestore.uz` | `Password123!` | All Branches (Enterprise) | Full system control: branches, staff, catalog, orders, promotions, reports |
| **Branch Admin (Chilonzor)** | `chilonzor.admin@stylestore.uz` | `Password123!` | Chilonzor Flagship | Orders, inventory, and analytics restricted to Chilonzor branch |
| **Branch Admin (Yunusobod)** | `yunusobod.admin@stylestore.uz` | `Password123!` | Yunusobod Fashion Hub | Orders, inventory, and analytics restricted to Yunusobod branch |
| **Warehouse Manager** | `warehouse.manager@stylestore.uz` | `Password123!` | Chilonzor Warehouse | Stock-In, Stock-Out, Inter-branch transfers, Audit logs |
| **Customer** | `customer@gmail.com` | `Password123!` | — | Storefront shopping, live stock checks, order tracking, reviews |

---

## ⚡ Concurrency & Inventory Automation (Zero Race Conditions)

1. **Atomic Order Reservation (`pending`):**
   - Uses MongoDB's atomic `findOneAndUpdate` with condition:
     ```js
     $expr: { $gte: [{ $subtract: ["$stock", "$reservedStock"] }, quantity] }
     ```
   - Automatically increments `reservedStock` by ordered quantity.
   - Creates an immutable audit record in `InventoryLog` (`reason: 'order_reserved'`).
   - If any cart item fails stock validation, automatic rollback releases any prior reserved items.
2. **Order Confirmation (`confirmed` / `shipped` / `delivered`):**
   - Deducts both `stock` and `reservedStock` atomically:
     ```js
     $inc: { stock: -quantity, reservedStock: -quantity }
     ```
   - Increments `Product.soldCount` and logs `order_confirmed`.
3. **Order Cancellation (`cancelled`):**
   - If pending: decrements `reservedStock`.
   - If already confirmed: restores physical `stock` and adjusts `soldCount`.
   - Logs `order_cancelled` in `InventoryLog`.

---

## 🛡 Security & Role-Based Access Control (RBAC)

- **JWT Tokens:** Stateless authentication with short-lived access tokens (1h) and refresh tokens (7d).
- **Branch Scoping Isolation:**
  - `branch_admin` attempts to view, modify, or adjust inventory/orders for other branches return `403 Forbidden`.
  - `warehouse_manager` is strictly restricted to inventory adjustments and logs.
  - Public routes sanitize sensitive server fields (`password`, internal tokens).

---

## ⚙️ Environment Variables Template (`.env.example`)

Located at `backend/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/stylestore
JWT_ACCESS_SECRET=stylestore_super_secret_access_jwt_key_2026
JWT_REFRESH_SECRET=stylestore_super_secret_refresh_jwt_key_2026
JWT_ACCESS_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d
CORS_ORIGIN=*

# Cloudinary (Optional - falls back to local static /uploads folder if empty)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

---

## 🚀 Step-by-Step Setup & Run Instructions

### 1. Backend Setup
```bash
cd backend
npm install

# Run the automated End-to-End Audit & Verification test suite (in-memory MongoDB):
npm run test:audit

# Populate realistic seed data into your configured MongoDB:
npm run seed

# Start development server:
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
npm install

# Start Vite development server:
npm run dev
```
Frontend runs at `http://localhost:3000` with automatic API proxying to backend (`/api`).

---

## 🧪 Automated End-to-End Verification Results

Running `npm run test:audit` in `backend` automatically verifies all requirements:

```
====================================================
🔍 STYLESTORE FULL END-TO-END AUDIT & BUG-FIX SUITE
====================================================

[Setup] Connected to test database successfully.
--- TEST 1: Database Seeding (npm run seed) ---
✅ TEST 1 PASSED: Seeding created all 4 roles, 2 branches, 12 products, and inventory.

--- TEST 2: Customer Checkout & Atomic Stock Reservation ---
Placing order for "Classic Slim Fit Oxford Shirt" (Color: White, Size: M) | Qty: 2
Initial stock: 18, Initial reserved: 0
✅ TEST 2 PASSED: Order STY-2026-00001 created. reservedStock incremented to 2, order_reserved logged.

--- TEST 3: Admin Confirm Order & Real Stock Deduction ---
✅ TEST 3 PASSED: Order confirmed. stock decreased to 16, reservedStock cleared, soldCount incremented.

--- TEST 4: Dynamic Dashboard Revenue & Telemetry Calculation ---
Confirmed orders count: 1
Calculated revenue: 748200 UZS (Order: 748200 UZS)
✅ TEST 4 PASSED: Dashboard analytics update dynamically from live MongoDB data.

--- TEST 5: Security & Branch Scoping Isolation ---
✅ TEST 5 PASSED: Branch isolation enforced & overstock orders strictly rejected.

--- TEST 6: Order Cancellation & Stock Restoration ---
✅ TEST 6 PASSED: Order cancellation correctly releases reserved stock and logs audit trail.

====================================================
🎉 ALL 6 VERIFICATION TESTS PASSED FLAWLESSLY! 100%
====================================================
```
