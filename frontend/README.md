# STYLESTORE — Customer Website (Frontend)

Modern minimalist luxury fashion e-commerce website built for **STYLESTORE** Multi-Branch Retail & E-commerce system.

---

## 🎨 Design System & Aesthetics
- **Inspiration:** Minimalist European luxury fashion (Zara, COS, Massimo Dutti).
- **Color Palette:**
  - Primary Dark: `#111111`
  - Pure White: `#FFFFFF`
  - Soft Background: `#F8F8F8`
  - Luxury Gold Accent: `#C5A46D`
  - Body Text: `#333333`
- **Typography:** Plus Jakarta Sans & Playfair Display serif accents.

---

## 🚀 Key Features

1. **Global Sticky Header & Announcement Bar:**
   - Multi-branch working hours and Tashkent express delivery notice.
   - Interactive live Search modal with instant product search.
   - Live badge counters for Favorites and Cart items.
   - User profile dropdown with 1-click logout and status links.

2. **Home Page (`/`):**
   - Full-width editorial Hero banner with CTAs.
   - Visual category cards (Men, Women, Kids, Shoes, Accessories).
   - "New Arrivals", "Best Sellers", and "Client Favorites" carousels.
   - Physical branch network presentation (Chilonzor & Yunusobod).

3. **Catalog & Filtering Engine (`/catalog`):**
   - Deep multi-facet filtering: Department (Men, Women, Kids, Unisex), Category, Brand, Color swatches, Size pills (XS to 43), On Sale Only.
   - Sorting by Price (Low/High), Newest, Best Selling, and Top Rated.
   - Responsive sidebar on desktop and slide-in filter drawer on mobile.

4. **Product Details Page (`/product/:slug`):**
   - Multi-image gallery with thumbnail switcher.
   - Color & Size selectors with **dynamic combination validation** (disabled if size not available for chosen color).
   - **Branch Availability Widget:** Real-time stock status breakdown for each branch (e.g. *Chilonzor Branch: In Stock (12)* vs *Yunusobod Branch: Out of Stock*).
   - Quantity selector capped at real branch stock.
   - Client Reviews list + interactive review rating modal form.
   - Related products recommendation grid.

5. **Slide-Out Cart Drawer & Persistent Cart (`/cart`):**
   - Synced with `localStorage`.
   - Quantity stepper, remove item, subtotal, promotional discount savings, and estimated total.

6. **Checkout Finalization (`/checkout`):**
   - Client details form (Name, Phone, Address, Comment).
   - Fulfillment branch selector.
   - Delivery method: Express Courier (30,000 UZS) vs. Free Store Pickup.
   - Cash / Cash on Delivery payment methods.
   - Direct integration with backend `POST /api/orders` creating atomic stock reservation.

7. **User Profile & Order Tracking (`/profile`):**
   - Live Order Stepper: `Pending -> Confirmed -> Processing -> Shipped -> Delivered` (or `Cancelled`).
   - Customer can cancel pending orders (releasing reserved stock).
   - Saved Favorites grid.
   - Profile information updater.

8. **Authentication (`/login`, `/register`):**
   - Quick 1-click demo login buttons for Customer, Super Admin, Branch Admin, and Warehouse Manager.

---

## 💻 How to Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000` in your browser.
API calls automatically proxy to `http://localhost:5000` (`/api`).
