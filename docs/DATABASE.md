# Database Schema Documentation

## Collections

### Users Collection

```javascript
{
  _id: ObjectId,
  name: String,              // Full name
  email: String,             // Unique email address
  password: String,          // Bcrypt hashed password
  phone: String,             // Contact number
  role: String,              // "customer" | "seller" | "admin"
  
  // Array of delivery addresses
  addresses: [{
    _id: ObjectId,
    fullName: String,
    phone: String,
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    pincode: String,
    isDefault: Boolean
  }],
  
  // Seller-specific information
  sellerInfo: {
    businessName: String,
    gstNumber: String,
    businessAddress: String,
    isApproved: Boolean,     // Admin approval status
    approvedAt: Date
  },
  
  isActive: Boolean,         // Account status
  createdAt: Date
}
```

**Indexes:**
- `email`: unique
- `role`: non-unique

---

### Products Collection

```javascript
{
  _id: ObjectId,
  name: String,              // Product name
  description: String,       // Detailed description
  
  category: String,          // Enum: "kids", "family-packs", "gift-boxes", 
                            // "eco-friendly", "sparklers", "ground-chakkars",
                            // "aerial-fireworks", "sound-crackers"
  
  price: Number,             // Base price
  discount: Number,          // Discount percentage (0-100)
  stock: Number,             // Available quantity
  
  images: [{
    url: String,
    public_id: String
  }],
  
  seller: ObjectId,          // Reference to User (seller)
  
  safetyInstructions: String,
  
  specifications: {
    weight: String,
    dimensions: String,
    duration: String,
    noise_level: String
  },
  
  ratings: {
    average: Number,         // 0-5
    count: Number
  },
  
  reviews: [{
    _id: ObjectId,
    user: ObjectId,          // Reference to User
    name: String,
    rating: Number,          // 1-5
    comment: String,
    createdAt: Date
  }],
  
  isActive: Boolean,
  createdAt: Date
}
```

**Indexes:**
- `seller`: non-unique
- `category`: non-unique
- `isActive`: non-unique

**Virtual Fields:**
- `finalPrice`: Calculated as `price - (price * discount / 100)`

---

### Cart Collection

```javascript
{
  _id: ObjectId,
  user: ObjectId,            // Reference to User (unique)
  
  items: [{
    _id: ObjectId,
    product: ObjectId,       // Reference to Product
    quantity: Number,        // Min: 1
    price: Number            // Price at time of adding
  }],
  
  totalAmount: Number,       // Auto-calculated
  updatedAt: Date
}
```

**Indexes:**
- `user`: unique

**Pre-save Hook:**
- Automatically calculates `totalAmount` from items

---

### Orders Collection

```javascript
{
  _id: ObjectId,
  orderId: String,           // Unique order ID (e.g., "ORD-ABC123")
  user: ObjectId,            // Reference to User
  
  items: [{
    _id: ObjectId,
    product: ObjectId,       // Reference to Product
    name: String,            // Product name snapshot
    quantity: Number,
    price: Number,           // Price at time of order
    seller: ObjectId         // Reference to seller
  }],
  
  shippingAddress: {
    fullName: String,
    phone: String,
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    pincode: String
  },
  
  paymentInfo: {
    razorpay_order_id: String,
    razorpay_payment_id: String,
    razorpay_signature: String,
    method: String,
    status: String           // "pending" | "completed" | "failed" | "refunded"
  },
  
  pricing: {
    subtotal: Number,
    tax: Number,
    gst: Number,
    discount: Number,
    shippingCharges: Number,
    total: Number
  },
  
  orderStatus: String,       // "ordered" | "confirmed" | "packed" | 
                            // "shipped" | "delivered" | "cancelled"
  
  statusHistory: [{
    _id: ObjectId,
    status: String,
    timestamp: Date,
    comment: String
  }],
  
  deliveryDate: Date,
  cancelReason: String,
  invoice: ObjectId,         // Reference to Invoice
  createdAt: Date
}
```

**Indexes:**
- `orderId`: unique
- `user`: non-unique
- `orderStatus`: non-unique

**Pre-save Hook:**
- Generates unique `orderId` if not exists

---

### Transactions Collection

```javascript
{
  _id: ObjectId,
  transactionId: String,     // Unique transaction ID
  order: ObjectId,           // Reference to Order
  user: ObjectId,            // Reference to User
  
  amount: Number,
  currency: String,          // Default: "INR"
  
  paymentGateway: String,    // "razorpay" | "stripe"
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  
  paymentMethod: String,     // "card" | "upi" | "netbanking" | "wallet"
  
  status: String,            // "initiated" | "pending" | "successful" | 
                            // "failed" | "refunded"
  
  failureReason: String,
  refundId: String,
  refundAmount: Number,
  
  metadata: Map,             // Additional key-value pairs
  
  createdAt: Date,
  completedAt: Date
}
```

**Indexes:**
- `transactionId`: unique
- `order`: non-unique
- `razorpayOrderId`: non-unique

---

### Invoices Collection

```javascript
{
  _id: ObjectId,
  invoiceNumber: String,     // Unique (e.g., "INV-202512-0001")
  order: ObjectId,           // Reference to Order
  user: ObjectId,            // Reference to User
  
  billingDetails: {
    name: String,
    email: String,
    phone: String,
    address: String          // Full formatted address
  },
  
  items: [{
    _id: ObjectId,
    productName: String,
    quantity: Number,
    unitPrice: Number,
    gstRate: Number,         // Default: 18
    gstAmount: Number,
    totalPrice: Number,
    seller: {
      businessName: String,
      gstNumber: String
    }
  }],
  
  pricing: {
    subtotal: Number,
    totalGST: Number,
    cgst: Number,            // Half of total GST
    sgst: Number,            // Half of total GST
    discount: Number,
    shippingCharges: Number,
    grandTotal: Number
  },
  
  pdfUrl: String,            // Path to generated PDF
  issuedDate: Date,
  createdAt: Date
}
```

**Indexes:**
- `invoiceNumber`: unique
- `order`: non-unique

**Pre-save Hook:**
- Generates unique `invoiceNumber` in format: INV-YYYYMM-####

---

## Relationships

```
User (Customer) ---< Orders
User (Seller) ---< Products
Products ---< Order Items
Orders --- Invoice (One-to-One)
Orders ---< Transactions
User --- Cart (One-to-One)
Cart ---< Cart Items
```

## Data Constraints

### User
- Email must be unique
- Password minimum 6 characters
- Role must be: customer, seller, or admin
- Sellers require admin approval

### Product
- Price must be ≥ 0
- Discount must be 0-100
- Stock must be ≥ 0
- Category must be one of 8 predefined values

### Order
- Status follows specific workflow
- Cannot cancel after "packed" status
- Payment must complete before invoice generation

### Transaction
- Amount must be > 0
- Razorpay signature must be verified

## GST Calculation

**Rate:** 18% (9% CGST + 9% SGST)

**Formula:**
```
GST Amount = Subtotal × 0.18
CGST = GST Amount / 2
SGST = GST Amount / 2
Total = Subtotal + GST + Shipping Charges - Discount
```

## Sample Documents

### Sample User (Customer)
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "$2a$12$...",
  "phone": "9876543210",
  "role": "customer",
  "addresses": [{
    "fullName": "John Doe",
    "phone": "9876543210",
    "addressLine1": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "isDefault": true
  }],
  "isActive": true
}
```

### Sample Product
```json
{
  "name": "Deluxe Sparkler Pack",
  "description": "Premium quality sparklers perfect for celebrations",
  "category": "sparklers",
  "price": 299,
  "discount": 10,
  "stock": 150,
  "seller": "seller_id",
  "safetyInstructions": "Keep away from children. Light in open area.",
  "specifications": {
    "weight": "500g",
    "duration": "60 seconds",
    "noise_level": "Low"
  },
  "ratings": {
    "average": 4.5,
    "count": 28
  },
  "isActive": true
}
```

### Sample Order
```json
{
  "orderId": "ORD-ABC123",
  "user": "user_id",
  "items": [{
    "product": "product_id",
    "name": "Deluxe Sparkler Pack",
    "quantity": 2,
    "price": 269.10,
    "seller": "seller_id"
  }],
  "shippingAddress": { ... },
  "pricing": {
    "subtotal": 538.20,
    "gst": 96.88,
    "shippingCharges": 0,
    "total": 635.08
  },
  "orderStatus": "confirmed",
  "paymentInfo": {
    "status": "completed",
    "method": "razorpay"
  }
}
```
