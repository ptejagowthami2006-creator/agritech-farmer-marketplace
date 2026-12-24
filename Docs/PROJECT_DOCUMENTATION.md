# AGRITECH – EMPOWERING FARMERS THROUGH DIGITAL TECHNOLOGY

# PROJECT REPORT

**Project Type:** Full-Stack Web Application  
**Degree Level:** B.Tech Project Submission  
**Project Duration:** 1 Week  
**Team Size:** 5 Members

## TEAM DETAILS

| Designation | Name |
|---|---|
| Team Leader | Panthangi Teja Gowthami |
| Team Member | Sripathi Nithya Sree |
| Team Member | Sangu Srilatha |
| Team Member | Kalamkuntla Sai Pushpa |
| Team Member | Navuru Laasya |

**GitHub Repository:**  
https://github.com/ptejagowthami2006-creator/agritech-farmer-marketplace

**Live Demo:**  
https://agritech-frontend-0fo8.onrender.com/

---

# 1. INTRODUCTION

## Project Title

AgriTech – Empowering Farmers Through Digital Technology

## Project Overview

AgriTech is a digital agriculture platform designed to empower farmers by connecting them with customers, agricultural businesses, and other stakeholders through a centralized online system.

The platform provides agricultural product listings, land leasing facilities, and online marketplace services. It helps farmers manage products, reach potential buyers, and improve business opportunities through technology.

## Problem Statement

Farmers face difficulty in accessing suitable markets, finding customers, managing product sales, and finding agricultural land for leasing.

Traditional selling methods often involve multiple intermediaries, limited market visibility, and difficulty identifying suitable buyers.

## Proposed Solution

AgriTech provides a centralized platform that connects farmers, buyers, landowners, and administrators.

Farmers can:

- List products with images, prices, and quantities.
- Create daily and weekly deals.
- Explore agricultural land for leasing.
- Manage orders directly without middlemen.
- Connect with customers and businesses.

---

# 2. SYSTEM REQUIREMENTS

## Hardware Requirements

- Intel i3 processor or above.
- Minimum 4 GB RAM.
- At least 10 GB of free storage.
- Internet connection.

## Software Requirements

- Windows 10 or Windows 11 operating system.
- Node.js and npm.
- MongoDB.
- Visual Studio Code.
- Google Chrome or Microsoft Edge browser.
- Git.

---

# 3. PROJECT ARCHITECTURE

## Technical Architecture

The React.js frontend sends requests to the Node.js and Express.js backend through REST APIs.

The backend processes requests and stores or retrieves application data from MongoDB using Mongoose.

### Architecture Flow

```text
          USER
            |
            v
     REACT.JS FRONTEND
            |
            v
       REST APIs
            |
            v
     NODE.JS + EXPRESS
            |
            v
       CONTROLLERS
            |
            v
        MONGOOSE
            |
            v
        MONGODB
```

## Entity Relationship (ER) Overview

The main entities and relationships in the system are:

- A User creates Produce listings.
- A User places an Order.
- A User creates a Deal.
- A Landowner lists Land.
- A Farmer submits a Lease Request.
- A User submits a Complaint.

## Key Features

- Role-based registration and login.
- Agricultural marketplace and product listings with images.
- Daily and weekly deals.
- Cart, checkout, order management, and order tracking.
- Stock and quantity management.
- Land leasing and lease request management.
- Complaint submission.
- Demo accounts and an administrator dashboard with platform statistics.

## Roles and Responsibilities

| Role | Responsibilities |
|---|---|
| Farmer | Creates a profile, lists products, manages prices and quantities, creates deals, and manages orders. |
| Customer / Buyer | Browses products, places orders, and tracks order status. |
| Shop / Juice Business | Purchases agricultural products, including in bulk. |
| Goshala | Orders fodder and related agricultural products. |
| Landowner | Lists agricultural land and manages lease requests. |
| Administrator | Manages users, products, orders, land listings, complaints, and platform statistics. |

## User Flow

```text
Home
  |
  v
Create Account / Sign In
  |
  v
Select Role
  |
  v
Role Dashboard
  |
  v
Marketplace / Land Leasing
  |
  v
Place Order / Submit Lease Request
  |
  v
Track Status
```

---

# 4. MVC PATTERN

MVC stands for Model-View-Controller. It is an architectural pattern used to organize application development.

| MVC Layer | Technology | Description |
|---|---|---|
| View (Frontend) | React.js, Vite, Tailwind CSS, Three.js | Displays pages, reusable components, role-specific dashboards, and interactive 3D visual elements. |
| Controller (Backend) | Node.js, Express.js | Handles routes, controllers, business logic, and REST API requests. |
| Model (Database) | MongoDB, Mongoose | Stores and manages users, produce, deals, orders, lands, leases, and complaints. |

## View

The frontend is developed using React.js. It provides the user interface and allows users to interact with different application features.

## Controller

The backend uses Node.js and Express.js to process requests, implement business logic, and communicate with the database.

## Model

MongoDB stores application data, while Mongoose manages database schemas and operations.

---

# 5. PROJECT SETUP AND CONFIGURATION

## Prerequisites

- Node.js
- MongoDB
- npm
- Visual Studio Code
- Git

## Installation and Execution

**Step 1: Clone the GitHub Repository**

```bash
git clone https://github.com/ptejagowthami2006-creator/agritech-farmer-marketplace.git
```

**Step 2: Open the Project**

```bash
cd agritech-farmer-marketplace
```

**Step 3: Install Frontend Dependencies**

Open the frontend folder and execute:

```bash
npm install
```

**Step 4: Install Backend Dependencies**

Open the backend folder and execute:

```bash
npm install
```

**Step 5: Configure Environment Variables**

Create a `.env` file containing:

- MongoDB connection string.
- JWT secret.
- Port number.

**Step 6: Start the Backend Server**

```bash
npm run dev
```

**Step 7: Start the Frontend Application**

```bash
npm run dev
```

The application will run locally using the frontend and backend development servers.

---

# 6. FOLDER STRUCTURE

## Client

- `src/pages` – Home, Marketplace, Land Leasing, and dashboards.
- `src/components` – Navbar, Product Card, and reusable UI components.
- `src/App.js` – Application routing and page composition.

## Server

- `models` – Mongoose schemas and data models.
- `routes` – API route definitions.
- `controllers` – Business logic and request handling.
- `middleware` – JWT authentication and authorization.
- `server.js` – Main backend entry point.

---

# 7. BACKEND DEVELOPMENT

## API Endpoints

The backend provides REST APIs to manage authentication, agricultural products, deals, orders, land listings, lease requests, complaints, and administrator statistics.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user. |
| POST | `/api/auth/login` | Authenticate a user. |
| GET / POST | `/api/produce` | Retrieve or create produce listings. |
| GET / POST | `/api/deals` | Retrieve or create deals. |
| POST | `/api/orders` | Place an order. |
| GET | `/api/orders` | Retrieve orders. |
| GET / POST | `/api/lands` | Retrieve or create land listings. |
| POST | `/api/leases` | Submit a lease request. |
| POST | `/api/complaints` | Submit a complaint. |
| GET | `/api/admin/stats` | Retrieve administrator statistics. |

## Authentication and Authorization

JWT (JSON Web Token) is used for user authentication.

bcryptjs is used to hash passwords before storage.

Role-based authorization restricts users to their own dashboards and permitted operations.

---

# 8. DATABASE DEVELOPMENT

## Database Setup

MongoDB is connected through Mongoose using the connection string stored in the `.env` file.

MongoDB Atlas Network Access is configured to allow the application server to connect to the database.

## Schemas and Models

| Model | Important Fields |
|---|---|
| User | name, email, password, role |
| Produce | name, image, price, quantity, farmer |
| Deal | product, offer price, deal type |
| Order | buyer, products, total amount, status |
| Land | location, soil type, water availability, acreage, rental price, owner |
| Lease | farmer, land, status |
| Complaint | user, subject, description, status |

## Database Operations

The database manages:

- User registration and login information.
- Agricultural product details.
- Product prices and quantities.
- Daily and weekly deals.
- Customer orders.
- Agricultural land listings.
- Lease requests.
- Customer complaints.

---

# 9. FRONT-END DEVELOPMENT

## Component Hierarchy

The frontend application contains the following major components:

```text
App
 |
 +-- Navbar
 |
 +-- Home
 |
 +-- Marketplace
 |
 +-- Product Details
 |
 +-- Cart
 |
 +-- Checkout
 |
 +-- Land Leasing
 |
 +-- Farmer Dashboard
 |
 +-- Buyer Dashboard
 |
 +-- Business Dashboard
 |
 +-- Goshala Dashboard
 |
 +-- Landowner Dashboard
 |
 +-- Admin Dashboard
```

## API Integration

The frontend integrates with backend REST APIs for communication between the user interface and database.

React Router is used for navigation between pages, while Tailwind CSS supports responsive user interface design.

React.js manages the application components and interactive user interfaces.

---

# 10. SCREENSHOTS AND DEMO

## Application Screenshots

The project demonstration should include screenshots or screen recordings of the following application pages:

1. Home Page
2. Create Account
3. Demo Accounts
4. Marketplace
5. Buyer Dashboard
6. Order Placed Confirmation
7. Farmer Dashboard
8. Landowner Dashboard
9. Admin Dashboard

## Demonstration Video

**Demo Link:** [Paste your demonstration video link here]

## Live Project

https://agritech-frontend-0fo8.onrender.com/

## Source Code

**GitHub Repository:**

https://github.com/ptejagowthami2006-creator/agritech-farmer-marketplace

---

# 11. FUTURE ENHANCEMENTS

The following improvements can be implemented in future versions of AgriTech:

1. Integration of an online payment gateway.
2. Live order tracking.
3. Weather forecasts and alerts for farmers.
4. Crop price prediction using data analytics or machine learning.
5. A dedicated mobile application.
6. Transport and delivery facility integration.
7. Multi-language support in Telugu, Hindi, and English.

---

# CONCLUSION

AgriTech – Empowering Farmers Through Digital Technology is designed to provide a centralized digital platform for agricultural activities.

It connects farmers, customers, businesses, landowners, and administrators through an online marketplace and land leasing system.

By using modern web technologies such as React.js, Node.js, Express.js, and MongoDB, the project aims to simplify agricultural product management, improve market accessibility, and support digital transformation in agriculture.

---

**— END OF PROJECT REPORT —**