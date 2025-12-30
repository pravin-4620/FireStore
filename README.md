# 🎆 Fire Store - Multi-Vendor Marketplace Platform

A **production-ready full-stack e-commerce marketplace** with comprehensive seller authentication, product management, order handling, and multi-vendor support.

**Status:** ✅ Complete & Production Ready | **Version:** 1.0.0

## 🚀 Quick Start

**Get the system running in 5 minutes:**
```bash
# Backend
cd backend && npm install && npm start

# Frontend (new terminal)
cd frontend && npm install && npm start
```

Then visit: http://localhost:3001/seller/register

**Full guide:** See [QUICK_START.md](QUICK_START.md)

## 📚 Documentation Index

Start here based on your role:

| Role | Start With | Read Time |
|------|-----------|-----------|
| **Everyone** | [QUICK_START.md](QUICK_START.md) | 5 min |
| **Managers/PMs** | [PROJECT_COMPLETION_SUMMARY.md](PROJECT_COMPLETION_SUMMARY.md) | 10 min |
| **Developers** | [SELLER_MARKETPLACE_GUIDE.md](SELLER_MARKETPLACE_GUIDE.md) | 30 min |
| **DevOps/Admins** | [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) | 30 min |
| **QA/Testers** | [TESTING_GUIDE.md](TESTING_GUIDE.md) | 30 min |
| **API Users** | [SELLER_API_QUICK_REFERENCE.md](SELLER_API_QUICK_REFERENCE.md) | 10 min |

## 📋 Table of Contents

- [Key Features](#key-features)
- [What's Included](#whats-included)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [API Endpoints](#api-endpoints)
- [Quick Testing](#quick-testing)

## ✨ Features

### Customer Module
- ✅ User registration and secure JWT authentication
- ✅ Browse and search crackers by 8 different categories
- ✅ View detailed product information with safety instructions
- ✅ Shopping cart with quantity management
- ✅ Checkout process with delivery address
- ✅ Order tracking and history
- ✅ Product reviews and ratings

### Payment & Transaction Module
- ✅ Razorpay payment gateway integration
- ✅ Support for UPI, cards, and net banking
- ✅ Secure payment verification via signatures
- ✅ Webhook handling for payment status
- ✅ Transaction history and status tracking

### Order Management
- ✅ Order confirmation upon payment
- ✅ Multi-status tracking (Ordered → Packed → Shipped → Delivered)
- ✅ Order cancellation before shipment
- ✅ Order history for customers

### Invoice Generation
- ✅ Automatic PDF invoice generation
- ✅ GST calculation (CGST + SGST)
- ✅ Detailed itemized billing
- ✅ Download invoices in PDF format

### Seller Module
- ✅ Separate seller registration and authentication
- ✅ Admin approval workflow for sellers
- ✅ Product management (CRUD operations)
- ✅ Stock management
- ✅ Order processing and status updates
- ✅ Sales dashboard and analytics
- ✅ Revenue tracking

### Administrator Module
- ✅ Admin authentication and role-based access
- ✅ User and seller management
- ✅ Seller approval system
- ✅ Platform-wide order monitoring
- ✅ Sales reports and analytics
- ✅ User suspension/activation

## 🛠 Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **Payment Gateway:** Razorpay
- **PDF Generation:** PDFKit
- **Validation:** express-validator

### Frontend
- **Framework:** React 18
- **Routing:** React Router v6
- **HTTP Client:** Axios
- **Styling:** CSS3 with CSS Variables
- **Icons:** React Icons

## 📁 Project Structure

```
cracker-shopping-platform/
├── backend/
│   ├── controllers/          # Request handlers
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   ├── paymentController.js
│   │   ├── invoiceController.js
│   │   ├── sellerController.js
│   │   └── adminController.js
│   ├── models/               # Database models
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Cart.js
│   │   ├── Order.js
│   │   ├── Transaction.js
│   │   └── Invoice.js
│   ├── routes/               # API routes
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── cart.js
│   │   ├── orders.js
│   │   ├── payments.js
│   │   ├── invoices.js
│   │   ├── seller.js
│   │   └── admin.js
│   ├── middleware/           # Custom middleware
│   │   └── auth.js
│   ├── invoices/             # Generated invoice PDFs
│   ├── uploads/              # Uploaded files
│   ├── server.js             # Entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.js
│   │   │   │   └── Footer.js
│   │   │   └── ProtectedRoute.js
│   │   ├── context/          # Context providers
│   │   │   ├── AuthContext.js
│   │   │   └── CartContext.js
│   │   ├── pages/            # Page components
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Products.js
│   │   │   ├── ProductDetail.js
│   │   │   ├── Cart.js
│   │   │   ├── Checkout.js
│   │   │   ├── MyOrders.js
│   │   │   ├── seller/
│   │   │   │   ├── Dashboard.js
│   │   │   │   ├── Products.js
│   │   │   │   └── Orders.js
│   │   │   └── admin/
│   │   │       ├── Dashboard.js
│   │   │       ├── Users.js
│   │   │       ├── Orders.js
│   │   │       └── Sellers.js
│   │   ├── utils/            # Utility functions
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── package.json              # Root package.json
└── README.md
```

## 🚀 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn
- Razorpay account (for payment integration)

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd cracker-shopping-platform
```

### Step 2: Install Dependencies

Install all dependencies (root, backend, and frontend):
```bash
npm run install-all
```

Or install manually:
```bash
# Root dependencies
npm install

# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

## ⚙️ Configuration

### Backend Configuration

1. Copy the example environment file:
```bash
cd backend
cp .env.example .env
```

2. Update `.env` with your configuration:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/cracker_shopping

# JWT Secret (Change this!)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Razorpay Configuration
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Frontend URL
FRONTEND_URL=http://localhost:3000

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

### Razorpay Setup

1. Sign up at [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Navigate to Settings → API Keys
3. Generate Test/Live API Keys
4. Copy Key ID and Key Secret to `.env` file

### Frontend Configuration

Create `.env` file in frontend directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 🏃 Running the Application

### Development Mode

**Option 1: Run everything together (from root)**
```bash
npm run dev
```

**Option 2: Run separately**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm start
```

### Production Mode

Backend:
```bash
cd backend
npm start
```

Frontend:
```bash
cd frontend
npm run build
# Serve the build folder with a static server
```

### Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/health

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890",
  "role": "customer" // or "seller"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Product Endpoints

#### Get All Products
```http
GET /api/products?category=kids&page=1&limit=12
```

#### Get Product by ID
```http
GET /api/products/:id
```

#### Create Product (Seller only)
```http
POST /api/products
Authorization: Bearer <seller_token>
Content-Type: application/json

{
  "name": "Deluxe Sparkler Pack",
  "description": "Premium sparklers for family celebrations",
  "category": "sparklers",
  "price": 299,
  "stock": 100,
  "safetyInstructions": "Keep away from children..."
}
```

### Cart Endpoints

#### Get Cart
```http
GET /api/cart
Authorization: Bearer <token>
```

#### Add to Cart
```http
POST /api/cart/add
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "product_id_here",
  "quantity": 2
}
```

### Order Endpoints

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "shippingAddress": {
    "fullName": "John Doe",
    "phone": "1234567890",
    "addressLine1": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001"
  },
  "paymentInfo": {
    "method": "razorpay"
  }
}
```

#### Get My Orders
```http
GET /api/orders/my-orders
Authorization: Bearer <token>
```

### Payment Endpoints

#### Create Razorpay Order
```http
POST /api/payments/create-order
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "order_id_here",
  "amount": 599
}
```

#### Verify Payment
```http
POST /api/payments/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "razorpay_order_id": "order_xxx",
  "razorpay_payment_id": "pay_xxx",
  "razorpay_signature": "signature_xxx",
  "orderId": "order_id_here"
}
```

### Invoice Endpoints

#### Generate Invoice
```http
POST /api/invoices/generate/:orderId
Authorization: Bearer <token>
```

#### Download Invoice PDF
```http
GET /api/invoices/:invoiceId/download
Authorization: Bearer <token>
```

## 🗄 Database Schema

### User Schema
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  role: Enum ['customer', 'seller', 'admin'],
  addresses: [AddressSchema],
  sellerInfo: {
    businessName: String,
    gstNumber: String,
    isApproved: Boolean
  },
  isActive: Boolean,
  createdAt: Date
}
```

### Product Schema
```javascript
{
  name: String,
  description: String,
  category: Enum,
  price: Number,
  discount: Number,
  stock: Number,
  seller: ObjectId (ref: User),
  safetyInstructions: String,
  ratings: { average, count },
  reviews: [ReviewSchema],
  isActive: Boolean
}
```

### Order Schema
```javascript
{
  orderId: String (unique),
  user: ObjectId (ref: User),
  items: [OrderItemSchema],
  shippingAddress: AddressSchema,
  paymentInfo: PaymentInfoSchema,
  pricing: {
    subtotal, tax, gst, total
  },
  orderStatus: Enum,
  invoice: ObjectId (ref: Invoice)
}
```

## 💳 Payment Integration

### Razorpay Integration Flow

1. **Customer initiates checkout**
2. **Backend creates Razorpay order** (`/api/payments/create-order`)
3. **Frontend displays Razorpay checkout UI**
4. **Customer completes payment**
5. **Razorpay returns payment details**
6. **Frontend sends to backend for verification** (`/api/payments/verify`)
7. **Backend verifies signature and updates order**
8. **Invoice is auto-generated**

### Test Cards (Razorpay Test Mode)
- Card Number: `4111 1111 1111 1111`
- CVV: Any 3 digits
- Expiry: Any future date

## 🚢 Deployment

### Backend Deployment (Heroku Example)

1. Create Heroku app:
```bash
heroku create your-app-name
```

2. Set environment variables:
```bash
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret
heroku config:set RAZORPAY_KEY_ID=your_key_id
heroku config:set RAZORPAY_KEY_SECRET=your_key_secret
```

3. Deploy:
```bash
git push heroku main
```

### Frontend Deployment (Vercel Example)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
cd frontend
vercel
```

3. Set environment variable:
```
REACT_APP_API_URL=https://your-backend-url.com/api
```

### MongoDB Atlas Setup

1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Create database user
4. Whitelist IP addresses
5. Get connection string
6. Update `MONGODB_URI` in environment variables

## 🧪 Testing

### Create Test Users

You can create test users with different roles:

**Admin:**
```json
{
  "email": "admin@crackershop.com",
  "password": "admin123",
  "role": "admin"
}
```

**Seller:**
```json
{
  "email": "seller@example.com",
  "password": "seller123",
  "role": "seller"
}
```

**Customer:**
```json
{
  "email": "customer@example.com",
  "password": "customer123",
  "role": "customer"
}
```

### Testing Payment Flow

1. Use Razorpay test mode
2. Use test card: 4111 1111 1111 1111
3. Complete payment
4. Verify order status updated
5. Check invoice generation

## 🔐 Security Features

- ✅ Password hashing with bcryptjs
- ✅ JWT-based authentication
- ✅ Role-based access control
- ✅ Input validation with express-validator
- ✅ CORS configuration
- ✅ Razorpay signature verification
- ✅ Secure payment handling

## 📝 License

This project is licensed under the MIT License.

## 👥 Contributors

- Your Name

## 📧 Support

For support, email support@crackershop.com or open an issue in the repository.

---

**Note:** This is an academic/portfolio project. Ensure compliance with local laws and regulations before deploying for actual firecracker sales.
