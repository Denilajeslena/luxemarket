<div align="center">
  <img src="https://via.placeholder.com/150x150?text=LuxeMarket+Logo" alt="LuxeMarket Logo" width="120" />
  <h1>LuxeMarket</h1>
  <p><em>Where Luxury Meets Innovation.</em></p>
  
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)]()
  [![Node.js](https://img.shields.io/badge/Node.js-43853D?style=flat&logo=node.js&logoColor=white)]()
  [![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=flat&logo=mongodb&logoColor=white)]()
  [![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)]()
</div>

---

## 📖 Project Overview

**LuxeMarket** is a premium, multi-vendor e-commerce platform designed to bridge the gap between high-end luxury aesthetics and cutting-edge web technologies. 

**The Problem:** Traditional e-commerce marketplaces often suffer from cluttered, utilitarian interfaces that dilute the brand value of premium creators. Finding highly specific, visually distinct luxury items using text queries can also be incredibly frustrating for customers.

**Our Vision:** LuxeMarket provides an exclusive, boutique-style digital storefront. We empower independent luxury creators with a premium space to tell their brand story and sell their products, while offering customers a stunning, gamified, and highly personalized shopping experience.

**The Difference:** Unlike standard marketplaces, LuxeMarket utilizes **Google Gemini AI** for cutting-edge visual search capabilities, features dynamic seasonal **Festival Modes** that transform the entire platform's aesthetic, and incorporates engaging customer retention loops like the **Treasure Hunt** and **Lucky Cart**.

**Architecture & Purpose:** Built on a robust **MERN** (MongoDB, Express.js, React, Node.js) architecture, LuxeMarket acts as a scalable foundation for modern, multi-role e-commerce, perfectly separating concerns between Customer experiences, Vendor management, and Administrative oversight.

---

## 🛠️ Technologies Used

LuxeMarket is built with a modern, high-performance tech stack:

### Frontend
* **React (Vite):** Chosen for its lightning-fast HMR and highly responsive component-based architecture.
* **Tailwind CSS:** Utilized to craft the bespoke, highly customized luxury design system without the overhead of heavy CSS files.
* **Framer Motion:** Powers the subtle micro-interactions, smooth page transitions, and dynamic UI elements (like the Treasure Hunt and Spin Wheel) that make the platform feel premium and alive.
* **React Router v6:** For seamless, client-side routing and protected route management.
* **Lucide React:** Clean, consistent SVG iconography.

### Backend & Database
* **Node.js & Express.js:** Provides a fast, scalable, non-blocking REST API architecture.
* **MongoDB & Mongoose:** A flexible NoSQL database perfectly suited for handling dynamic product catalogs, complex user schemas, and varied vendor profiles.
* **MongoDB Atlas:** Cloud-hosted database ensuring high availability and seamless scaling.
* **JWT (JSON Web Tokens):** Handles secure, stateless authentication and authorization across the platform.
* **Bcrypt.js:** Ensures industry-standard password hashing and security.
* **Multer:** Middleware for efficiently handling multipart/form-data, essential for product image and avatar uploads.

### AI Integration
* **Google Gemini API:** Powers the flagship "AI Visual Search," analyzing uploaded images and performing deep semantic matching against the platform's product catalog.

---

## ✨ Features

LuxeMarket is packed with production-ready features tailored for luxury commerce:

### Core E-Commerce
* **Multi-Role Authentication:** Secure login and registration tailored for Customers, Vendors, and Admins.
* **Product Management:** Vendors can intuitively list, edit, and manage inventory, pricing, and images.
* **Shopping Cart & Checkout:** A seamless, friction-free checkout process with real-time cart summarization.
* **Orders & Luxury Timeline:** Customers can track their orders through a visual "Luxury Order Timeline" that elegantly maps backend statuses (Pending, Processing, Shipped, Delivered).
* **Reviews & Ratings:** A verified review system allowing customers to rate products and share feedback.

### Vendor Experience
* **Vendor Approval Workflow:** Admins strictly control marketplace quality by reviewing and approving new vendor applications.
* **Vendor Dashboard:** A comprehensive analytics suite for sellers to track revenue, manage inventory, and fulfill incoming orders.
* **Vendor Reputation Levels:** Dynamic seller tiers (Bronze, Silver, Gold, Diamond) automatically calculated based on sales volume and ratings.
* **Premium Vendor Stories:** Public, highly visual brand profiles allowing creators to showcase their journey, achievements, and social links.

### Advanced Customer Engagement
* **AI Visual Search:** Customers can upload an image of an item they desire, and the Gemini AI instantly analyzes the image to find visually and conceptually similar products in the marketplace.
* **Festival Mode:** A dynamic global theme engine. During specific seasons (Christmas, Diwali, Valentine's Day, etc.), the entire UI gracefully layers festive micro-animations, color accents, and greetings over the core luxury aesthetic.
* **Marketplace Treasure Hunt:** An engaging gamification feature. Eligible customers can discover hidden treasure boxes across the site to win dynamic, backend-validated rewards.
* **Lucky Cart (Spin & Win):** An interactive wheel at checkout offering customers a one-time chance to win immediate cart discounts.
* **Surprise Me:** A unique discovery tool that transports indecisive shoppers to a random, highly-rated product.

---

## 🏗️ Project Architecture

LuxeMarket follows a strictly decoupled client-server architecture:

* **Frontend (Client):** A React SPA (Single Page Application) that manages global state via Context API (Auth, Cart, Theme). It consumes RESTful APIs and utilizes a centralized styling system for absolute visual consistency.
* **Backend (Server):** An Express REST API architected with the MVC (Model-View-Controller) pattern. Routes are modularized by entity (`userRoutes`, `productRoutes`, `orderRoutes`, etc.).
* **Database (MongoDB):** Highly normalized collections carefully designed to prevent data duplication. For example, `VendorProfile` data is decoupled from the core `User` model for maximum scalability.
* **Authentication Flow:** Users authenticate via email/password. The server validates credentials and issues an `HttpOnly` JWT cookie. The frontend relies on this cookie for all subsequent protected API requests.
* **Role-Based Access Control (RBAC):** Middleware heavily guards backend endpoints. (e.g., Only an `admin` can hit `/api/admin/applications`, while a `vendor` cannot).
* **Image Uploads:** Handled locally via Multer, generating static file paths served by the Express server.
* **AI Request Flow:** When a user uses Visual Search, the image is uploaded via Multer. The backend converts the image to base64, constructs a strict JSON-schema prompt, sends it to the Gemini API, and uses the resulting structured metadata to filter the MongoDB product catalog.

---

## 📂 Folder Structure

```text
luxemarket/
├── backend/
│   ├── config/          # Database connection and environment configs
│   ├── controllers/     # Core business logic for all routes
│   ├── middleware/      # Auth, Error handling, and Multer configs
│   ├── models/          # Mongoose database schemas
│   ├── routes/          # API route definitions
│   ├── utils/           # Helpers (JWT generation, reputation calculation)
│   ├── uploads/         # Stored user-uploaded media
│   ├── seed-users.js    # Idempotent database seeding script
│   └── server.js        # Express application entry point
│
└── frontend/
    ├── public/          # Static assets
    ├── src/
    │   ├── components/  # Reusable UI components (Headers, Cards, Loaders)
    │   ├── context/     # Global state management (Auth, Cart)
    │   ├── hooks/       # Custom React hooks (useFestivalMode)
    │   ├── pages/       # Distinct route views (Dashboards, Auth, Shop)
    │   ├── services/    # API configurations (Axios instances)
    │   ├── utils/       # Utility functions and theme configurations
    │   ├── App.jsx      # Root component and Router configuration
    │   ├── index.css    # Global Tailwind and bespoke luxury styles
    │   └── main.jsx     # React DOM rendering
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 🚀 Installation Guide

Follow these steps to set up LuxeMarket locally.

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/luxemarket.git
cd luxemarket
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### 4. Configure Environment Variables
Create a `.env` file in the **backend** directory (refer to the [Environment Variables](#-environment-variables) section below for required keys).

### 5. Start the Backend Server
```bash
cd backend
npm run dev
```

### 6. Start the Frontend Application
Open a new terminal window:
```bash
cd frontend
npm run dev
```

The application will now be running at `http://localhost:5173`.

---

## 🔐 Environment Variables

For security reasons, sensitive configuration keys are **not** committed to version control. You must create a `.env` file in the `backend/` directory and supply your own credentials.

```env
# backend/.env

# Server Port
PORT=5000
NODE_ENV=development

# Frontend URL for CORS
FRONTEND_URL=http://localhost:5173

# [REQUIRED] MongoDB Connection String
# Replace with your own MongoDB Atlas cluster URI
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/luxemarket

# [REQUIRED] JWT Secret Key for Authentication
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=30d

# [REQUIRED] Google Gemini API Key for AI Visual Search
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## 👤 Default Login Credentials

To facilitate rapid development and testing, you can populate the database with default accounts. 

Run the following command from the `backend/` directory:
```bash
node seed-users.js
```
*(Note: This script is idempotent and will safely skip creation if the accounts already exist).*

Once seeded, you can log in with:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@marketplace.com` | `Admin@1234` |
| **Vendor** | `vendor@marketplace.com` | `Vendor@1234` |
| **Customer** | `customer@marketplace.com` | `Customer@1234` |

---

## 🤖 AI Visual Search

LuxeMarket's Visual Search completely redefines product discovery. 
1. **Upload:** A user uploads a photo of an item (e.g., a leather handbag).
2. **Analysis:** The backend securely transmits the image to the **Google Gemini API**, utilizing advanced multimodal prompting to extract categories, materials, colors, and stylistic tags.
3. **Matching:** The extracted structured metadata is used to query the MongoDB database, instantly returning the closest matching products available from LuxeMarket vendors.

*Note: This feature requires a valid `GEMINI_API_KEY` in your `.env` file to function.*

---

## 🎉 Festival Mode

LuxeMarket features an automated, dynamic global theme engine known as **Festival Mode**. 
Based on the current date, the platform elegantly transitions its UI to celebrate specific seasons (e.g., Christmas, Diwali, Valentine's Day). 

Rather than overriding the core brand, Festival Mode strictly adheres to the luxury aesthetic, layering sophisticated micro-animations (like subtle falling snow), premium color accents, and dynamic greeting cards over the existing UI. Admins also have the ability to manually override the current festival theme for promotional purposes.

---

## 📸 Screenshots

| Homepage & Hero | AI Visual Search |
| :---: | :---: |
| <img src="screenshots/1.png" alt="Homepage" width="400"/> | <img src="screenshots/2.png" alt="AI Visual Search" width="400"/> |

| Vendor Dashboard | Festival Mode (Christmas) |
| :---: | :---: |
| <img src="screenshots/3.png" alt="Vendor Dashboard" width="400"/> | <img src="screenshots/4.png" alt="Festival Mode" width="400"/> |

| Marketplace Treasure Hunt | Lucky Cart (Spin & Win) |
| :---: | :---: |
| <img src="screenshots/5.png" alt="Treasure Hunt" width="400"/> | <img src="screenshots/6.png" alt="Lucky Cart" width="400"/> |

| Vendor Story Profile | Customer Dashboard |
| :---: | :---: |
| <img src="screenshots/7.png" alt="Vendor Story" width="400"/> | <img src="screenshots/8.png" alt="Customer Dashboard" width="400"/> |

---

## 🗺️ Future Enhancements (Roadmap)

- [ ] **Payment Gateway Integration:** Implement Stripe for real-time secure checkout.
- [ ] **Real-time Chat:** Allow customers to communicate directly with vendors regarding custom orders.
- [ ] **Wishlist Functionality:** Enable customers to save favorite items for later.
- [ ] **Advanced Analytics:** Provide Admins with a comprehensive marketplace health and revenue dashboard.
- [ ] **Cloud Storage:** Migrate local Multer image uploads to AWS S3 or Cloudinary.

---

## 🛡️ Security

* **Authentication:** Stateless authentication utilizing secure HttpOnly JSON Web Tokens.
* **Data Protection:** All passwords are mathematically hashed and salted via `bcrypt.js` prior to database insertion.
* **Authorization:** Robust backend middleware ensures strict Role-Based Access Control (RBAC). 
* **Input Validation:** Backend controllers validate payload structures to prevent NoSQL injection and data corruption.

---

## 🤝 Contributors

* **Sandra Jeslena** - *Lead Developer*

Contributions, issues, and feature requests are always welcome!

---

## 📝 License

This project is licensed under the **MIT License**. See the `LICENSE` file for more details.

---
<div align="center">
  <sub>Built with passion for the modern web.</sub>
</div>
