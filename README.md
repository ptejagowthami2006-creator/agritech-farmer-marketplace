# AgriTech – Empowering Farmers Through Digital Technology

A complete, responsive, full-stack web application built with the **MERN stack (MongoDB, Express.js, React.js, Node.js)**, **Vite**, and **Tailwind CSS**.  
AgriTech centralizes agricultural commerce by directly connecting **Farmers, Customers/Buyers, Agricultural Businesses, Goshalas, Landowners, and Administrators** on one secure, role-based digital platform.

---

## Features & Modules

1. **Authentication, RBAC & Profiles**
   - Separate registration, login, and protected dashboards for 6 roles: `farmer`, `customer`, `business`, `goshala`, `landowner`, and `admin`.
   - JWT authentication, bcrypt password hashing (12 salt rounds), input validation (`express-validator`), Helmet security headers, and role-based route protection.
   - Forgot & reset password flow (returns reset token in local development mode when SMTP is not configured).
   - Profile management with profile photo upload and password change.

2. **Agricultural Product Marketplace**
   - Farmers & Goshalas can add/edit/delete products, upload up to 5 images, set location, pricing, stock quantities, availability, and **daily/weekly special offers**.
   - Buyers can search by name, filter by category, location, price range, special offers, and stock status, view detailed seller info, and add multiple items to a persistent cart.

3. **Online Ordering & Tracking System**
   - Multi-seller cart checkout automatically splits orders per seller inside MongoDB.
   - Active special-offer discounts are verified and applied server-side.
   - Inventory stock is automatically deducted on order placement and restored on cancellation.
   - Full lifecycle tracking: `Pending → Accepted → Processing → Shipped → Delivered` or `Cancelled`, with status history and real-time notifications.

4. **Agricultural Land Leasing**
   - Landowners list plots with location, acreage, soil type, water availability, rental price/period, amenities, and multiple images.
   - Farmers & Goshalas filter available land, submit lease requests, and track approval status.
   - Landowners accept or reject requests with optional response notes and can mark land as leased upon acceptance.

5. **Product & Inventory Management**
   - Dedicated seller inventory view showing available, unavailable, low-stock items (configurable threshold), and active special offers.
   - Inline stock updates and instant availability toggles.

6. **Complaint Management & Support**
   - Any authenticated user can file complaints by category and priority and track status (`Open`, `In Review`, `Resolved`, `Closed`) plus administrator remarks.

7. **Administrator Control Center**
   - Live MongoDB aggregations (zero hardcoded metrics): total users, farmers, customers, agri businesses, goshalas, landowners, products, orders, revenue, land listings, pending lease requests, open complaints, and contact inquiries.
   - User activation/deactivation, product & land listing moderation, order monitoring, complaint resolution, and landing page inquiry management.

---

## Project Folder Structure

```text
AGRI-TECH/
├── backend/
│   ├── config/          # MongoDB connection (db.js)
│   ├── controllers/     # Business logic for all REST resources
│   ├── middleware/      # JWT auth, RBAC, Multer uploads, validation, error handler
│   ├── models/          # Mongoose schemas (User, Product, Order, LandListing, LeaseRequest, Complaint, Notification, ContactMessage)
│   ├── routes/          # Express REST API routers
│   ├── uploads/         # Stored product, land, and profile images
│   ├── utils/           # Token helper, notifications, helpers, safe seed script
│   ├── .env.example     # Environment variable template
│   ├── package.json
│   └── server.js        # Express application entry point
├── frontend/
│   ├── src/
│   │   ├── assets/      # Generated editorial agricultural photography
│   │   ├── components/  # Reusable UI components (ProductCard, LandCard, CartDrawer, NotificationBell, etc.)
│   │   ├── context/     # AuthContext, CartContext, ToastContext
│   │   ├── hooks/       # useNotifications
│   │   ├── layouts/     # PublicLayout & DashboardLayout
│   │   ├── pages/       # Landing, Auth, Marketplace, Land Leasing, Profile, Complaints, Order Detail, & Role Dashboards
│   │   ├── services/    # Axios API client & image URL resolver
│   │   ├── utils/       # Constants, role metadata, formatting helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested on v24)
- **npm** v9+
- **MongoDB** (either a local MongoDB Community Server running on `mongodb://127.0.0.1:27017` OR a free **MongoDB Atlas** cluster URI)

---

## Installation & Setup

### 1. Install Dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Configure Backend Environment

Copy `backend/.env.example` to `backend/.env` and update values as needed:

```bash
cd backend
cp .env.example .env
```

On Windows PowerShell:
```powershell
Copy-Item backend\.env.example backend\.env
```

Set a strong `JWT_SECRET` and your MongoDB URI (`MONGODB_URI`). For MongoDB Atlas:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/agritech?retryWrites=true&w=majority
```

### 3. Seed Demo Data (Safe & Idempotent)

Run the seed script from `backend/` to create demo accounts for all 6 roles, sample products, land listings, orders, lease requests, complaints, and notifications:

```bash
cd backend
npm run seed
```

To reset all collections and re-seed fresh:
```bash
node utils/seed.js --reset
```

---

## Demo User Accounts

All seeded accounts share the password: **`Password@123`**

| Role | Email | Dashboard Route |
| :--- | :--- | :--- |
| Administrator | `admin@agritech.com` | `/dashboard/admin` |
| Farmer | `farmer@agritech.com` | `/dashboard/farmer` |
| Farmer 2 | `farmer2@agritech.com` | `/dashboard/farmer` |
| Customer / Buyer | `buyer@agritech.com` | `/dashboard/buyer` |
| Agricultural Business | `business@agritech.com` | `/dashboard/business` |
| Goshala | `goshala@agritech.com` | `/dashboard/goshala` |
| Landowner | `landowner@agritech.com` | `/dashboard/landowner` |

---

## Running the Application

Start both servers in separate terminals:

**Terminal 1 – Backend API (`http://localhost:5000`)**
```bash
cd backend
npm run dev
```

**Terminal 2 – Frontend App (`http://localhost:5173`)**
```bash
cd frontend
npm run dev
```

Vite automatically proxies `/api` and `/uploads` requests to `http://localhost:5000`.

### Production Build (Frontend)

```bash
cd frontend
npm run build
npm run preview
```

---

## REST API Overview

| Prefix | Endpoints |
| :--- | :--- |
| `/api/health` | `GET /` — API health check |
| `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `POST /forgot-password`, `POST /reset-password/:token` |
| `/api/users` | `GET /:id/public`, `PUT /profile`, `POST /profile/photo`, `PUT /change-password` |
| `/api/products` | `GET /`, `GET /my-listings`, `GET /:id`, `POST /`, `PUT /:id`, `PATCH /:id/inventory`, `DELETE /:id` |
| `/api/orders` | `POST /`, `GET /my-orders`, `GET /incoming`, `GET /:id`, `PATCH /:id/status` |
| `/api/lands` | `GET /`, `GET /my-listings`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` |
| `/api/leases` | `POST /`, `GET /my-requests`, `GET /incoming`, `PATCH /:id/respond`, `PATCH /:id/cancel` |
| `/api/complaints` | `POST /`, `GET /my-complaints`, `GET /` (admin), `PATCH /:id` (admin) |
| `/api/notifications` | `GET /`, `PATCH /read-all`, `PATCH /:id/read`, `DELETE /:id` |
| `/api/admin` | `GET /stats`, `GET /users`, `PATCH /users/:id/status`, `GET /products`, `PATCH /products/:id/approval`, `GET /orders`, `GET /lands`, `PATCH /lands/:id/approval`, `GET /contacts`, `PATCH /contacts/:id/read` |
| `/api/contact` | `POST /` — Public landing page contact inquiry |

---

## Manual Testing Checklist

1. **Authentication & RBAC**: Register a new farmer or log in using the quick demo buttons on `/login`. Confirm accessing `/dashboard/admin` as a non-admin redirects to your own role dashboard.
2. **Marketplace & Cart**: Log in as `buyer@agritech.com` or `business@agritech.com`, filter products by category/location/offers, add multiple items to the cart, and confirm checkout creates orders in MongoDB.
3. **Farmer Workflow**: Log in as `farmer@agritech.com`, add a product with multiple images and a daily/weekly offer, adjust stock in the **Inventory** tab, and advance an incoming order from `Pending → Accepted → Processing → Shipped → Delivered`.
4. **Land Leasing Workflow**: Log in as `landowner@agritech.com`, create or edit a land listing. Switch to `farmer@agritech.com`, apply for a lease on `/land-leasing/:id`, then log back in as the landowner to accept/reject it.
5. **Complaints**: Submit a complaint from `/complaints` as any user, then resolve it with remarks from `/dashboard/admin?tab=complaints`.
6. **Admin Dashboard**: Verify all counts, category/order bar charts, user toggles, product moderation, and contact inquiries reflect real MongoDB data.
7. **Profile**: Upload a profile photo and change contact details on `/profile`.

---

## Note on Local Image Assets

Generated editorial farm photography is included in `frontend/src/assets/` and copied into `backend/uploads/` so the landing page, marketplace, and seeded listings display crisp visuals offline with zero broken external links.
