# AgriTech – Empowering Farmers Through Digital Technology

AgriTech is a full-stack agricultural marketplace and land-leasing platform connecting farmers, customers, agricultural businesses, goshalas, landowners, and administrators.

## Live Demo

https://agritech-frontend-0fo8.onrender.com/

## Implemented Features

- JWT authentication and role-based dashboards
- Farmer and goshala product listings with image uploads and inventory management
- Marketplace search, filters, cart, special offers, and checkout
- Split seller orders, stock deduction/restoration, and order status tracking
- Land listings and farmer/goshala lease requests
- Notifications, complaints, profile management, and password reset
- Administrator monitoring and moderation

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 18, Vite 6, Tailwind CSS 3, React Router 6, Axios |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose 8 |
| Security | JWT, bcryptjs, Helmet, CORS |
| Uploads | Multer |

## Repository Structure

```text
AGRI-TECH/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── utils/
│   └── server.js
├── frontend/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       └── utils/
├── Docs/
│   └── PROJECT_DOCUMENTATION.md
└── README.md
```

## Prerequisites

- Node.js 18 or later
- npm
- MongoDB local instance or MongoDB Atlas

## Installation

```bash
git clone https://github.com/ptejagowthami2006-creator/agritech-farmer-marketplace.git
cd agritech-farmer-marketplace

cd backend
npm install

cd ../frontend
npm install
```

## Environment Configuration

Copy the supplied template and keep the resulting environment file private:

```bash
cd backend
Copy-Item .env.example .env
```

Configure `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `CLIENT_URL`, `PORT`, and `MAX_FILE_SIZE` as required. Do not commit `.env` files or credentials.

## Run Locally

Backend:

```bash
cd backend
npm run dev
```

Frontend in a separate terminal:

```bash
cd frontend
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- Health endpoint: `http://localhost:5000/api/health`

## Optional Demo Database Seed

```bash
cd backend
npm run seed
```

The seed utility creates demo records. Do not use production credentials or run a destructive reset in a production environment.

## API Prefixes

| Prefix | Resources |
|---|---|
| `/api/auth` | Authentication and password reset |
| `/api/users` | Profiles and password changes |
| `/api/products` | Product marketplace and inventory |
| `/api/orders` | Orders and status lifecycle |
| `/api/lands` | Land listings |
| `/api/leases` | Lease requests |
| `/api/complaints` | Complaints and resolution |
| `/api/notifications` | User notifications |
| `/api/admin` | Administration and moderation |
| `/api/contact` | Public contact inquiries |

## Documentation

See [PROJECT_DOCUMENTATION.md](Docs/PROJECT_DOCUMENTATION.md) for architecture, database design, setup, API documentation, and academic project details.
