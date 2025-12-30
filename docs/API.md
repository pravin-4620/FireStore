# API Documentation

## Base URL
```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message here",
  "errors": [ ... ]
}
```

## Endpoints

### Authentication

#### POST /auth/register
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890",
  "role": "customer"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

#### POST /auth/login
Login user.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`

#### GET /auth/me
Get current user profile.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "addresses": []
  }
}
```

### Products

#### GET /products
Get all products with filtering.

**Query Parameters:**
- `category` - Filter by category
- `search` - Search in name/description
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 12)
- `sort` - Sort field (default: -createdAt)

**Example:**
```
GET /products?category=kids&minPrice=100&maxPrice=500&page=1
```

**Response:** `200 OK`
```json
{
  "success": true,
  "products": [...],
  "totalPages": 5,
  "currentPage": 1,
  "total": 60
}
```

#### GET /products/:id
Get single product details.

**Response:** `200 OK`

#### POST /products
Create new product (Seller/Admin only).

**Headers:** `Authorization: Bearer <seller_token>`

**Request Body:**
```json
{
  "name": "Deluxe Sparkler Pack",
  "description": "Premium quality sparklers",
  "category": "sparklers",
  "price": 299,
  "discount": 10,
  "stock": 100,
  "safetyInstructions": "Keep away from children...",
  "specifications": {
    "weight": "500g",
    "duration": "60 seconds"
  }
}
```

**Response:** `201 Created`

#### PUT /products/:id
Update product (Seller/Admin only).

#### DELETE /products/:id
Delete product (Seller/Admin only).

### Cart

#### GET /cart
Get user's cart.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "cart": {
    "items": [
      {
        "product": {...},
        "quantity": 2,
        "price": 299
      }
    ],
    "totalAmount": 598
  }
}
```

#### POST /cart/add
Add item to cart.

**Request Body:**
```json
{
  "productId": "product_id",
  "quantity": 2
}
```

#### PUT /cart/update/:itemId
Update cart item quantity.

**Request Body:**
```json
{
  "quantity": 3
}
```

#### DELETE /cart/remove/:itemId
Remove item from cart.

#### DELETE /cart/clear
Clear entire cart.

### Orders

#### POST /orders
Create new order.

**Request Body:**
```json
{
  "shippingAddress": {
    "fullName": "John Doe",
    "phone": "1234567890",
    "addressLine1": "123 Main St",
    "addressLine2": "Apt 4B",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001"
  },
  "paymentInfo": {
    "method": "razorpay"
  }
}
```

**Response:** `201 Created`

#### GET /orders/my-orders
Get user's order history.

**Response:** `200 OK`

#### GET /orders/:id
Get order details.

**Response:** `200 OK`

#### PUT /orders/:id/cancel
Cancel order.

**Request Body:**
```json
{
  "reason": "Changed my mind"
}
```

### Payments

#### POST /payments/create-order
Create Razorpay order.

**Request Body:**
```json
{
  "orderId": "order_internal_id",
  "amount": 599
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "razorpayOrder": {
    "id": "order_xxx",
    "amount": 59900,
    "currency": "INR"
  },
  "key": "rzp_test_xxx"
}
```

#### POST /payments/verify
Verify payment after Razorpay success.

**Request Body:**
```json
{
  "razorpay_order_id": "order_xxx",
  "razorpay_payment_id": "pay_xxx",
  "razorpay_signature": "signature_xxx",
  "orderId": "order_internal_id"
}
```

#### POST /payments/webhook
Razorpay webhook endpoint (internal use).

### Invoices

#### POST /invoices/generate/:orderId
Generate invoice for order.

**Response:** `201 Created`
```json
{
  "success": true,
  "invoice": {
    "invoiceNumber": "INV-202512-0001",
    "order": "order_id",
    "pricing": {...},
    "pdfUrl": "invoices/invoice-xxx.pdf"
  }
}
```

#### GET /invoices/:invoiceId
Get invoice details.

#### GET /invoices/:invoiceId/download
Download invoice PDF.

### Seller Routes

#### GET /seller/dashboard
Get seller dashboard stats.

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalProducts": 25,
    "totalOrders": 150,
    "totalRevenue": "45000.00",
    "pendingOrders": 5,
    "lowStockProducts": 3
  },
  "recentOrders": [...]
}
```

#### GET /seller/products
Get seller's products.

#### GET /seller/orders
Get orders containing seller's products.

#### GET /seller/sales-report
Get sales analytics.

### Admin Routes

#### GET /admin/dashboard
Get admin dashboard stats.

#### GET /admin/users
Get all users with filtering.

**Query Parameters:**
- `role` - Filter by role
- `status` - Filter by active/inactive
- `page` - Page number
- `limit` - Items per page

#### PUT /admin/users/:userId/status
Activate/suspend user.

**Request Body:**
```json
{
  "isActive": false
}
```

#### GET /admin/sellers/pending
Get sellers pending approval.

#### PUT /admin/sellers/:sellerId/approve
Approve seller account.

#### GET /admin/orders
Get all orders (admin view).

#### GET /admin/reports/sales
Get platform-wide sales report.

## Error Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

Currently no rate limiting is implemented. In production, consider adding rate limiting middleware.

## Pagination

All list endpoints support pagination:
- Default page: 1
- Default limit: Varies by endpoint
- Maximum limit: 100

## Filtering and Sorting

Products endpoint supports:
- Category filtering
- Price range filtering
- Text search
- Sorting by various fields
