E-Commerce Marketplace Platform

A scalable, multi-seller e-commerce platform built with Node.js and Express that allows buyers to discover and purchase products from multiple sellers while sellers manage listings, inventory, orders, and earnings through a unified dashboard.

Table of Contents

1. Features
2. Tech Stack
3. Installation
4. Configuration
5. Running the Server
6. API Documentation
7. Localization
8. Project Structure

Features

Buyer Features:

- Product browsing and search
- Shopping cart management
- Secure payment processing (Stripe, PayPal)
- Order tracking
- Multi-language support

Seller Features:

- Product listing and management
- Inventory management
- Order management
- Earnings tracking
- Payout requests
- Share allocation and redemption

Admin Features:

- Platform analytics
- User management
- Order oversight
- Financial management

Tech Stack

Backend: Node.js with Express.js
Database: MongoDB
Authentication: JWT
Payment Processing: Stripe, PayPal
Security: bcryptjs, helmet, CORS
Internationalization: i18next
Image Storage: Cloudinary

Installation

Prerequisites:

- Node.js v16+
- MongoDB (local or cloud instance)
- npm or yarn

Steps:

1. Clone the repository
   git clone <your-repo-url>
   cd num.1

2. Install dependencies
   npm install

3. Create environment configuration
   cp .env.example .env

4. Start the server
   npm start

For development with auto-reload:
npm run dev

Configuration

Create a .env file in the root directory with the following variables:

PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ecommerce-marketplace
JWT_SECRET=your-secret-key-change-in-production
STRIPE_PUBLIC_KEY=pk_test_your_key
STRIPE_SECRET_KEY=sk_test_your_key
PAYPAL_MODE=sandbox
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_CLIENT_SECRET=your_secret
APP_URL=http://localhost:5000
COMMISSION_RATE=0.10

API Endpoints

Health Check

GET /health
Response: Server status

Language Management

GET /api/language/available
Get available languages

POST /api/language/set
Set language preference
Body: { language: "en" }

GET /api/language/translations
Get translations for current language

Payment Processing

POST /api/payment/stripe/charge
Process Stripe payment
Body: {
amount: 100,
currency: "usd",
token: "stripe_token",
orderId: "order_123",
sellerId: "seller_456"
}

POST /api/payment/stripe/intent
Create Stripe payment intent
Body: {
amount: 100,
currency: "usd",
orderId: "order_123"
}

POST /api/payment/paypal/create
Create PayPal payment
Body: {
amount: 100,
orderId: "order_123",
returnUrl: "http://localhost:3000/success",
cancelUrl: "http://localhost:3000/cancel"
}

POST /api/payment/paypal/execute
Execute PayPal payment
Body: {
paymentId: "PAYID-123",
payerId: "payer_123",
amount: 100,
orderId: "order_123"
}

GET /api/payment/verify/:transactionId
Verify payment status

Order Management

POST /api/orders/create
Create new order
Body: {
customerId: "cust_123",
items: [
{ productId: "prod_1", price: 50, quantity: 2, sellerId: "seller_1" }
],
shippingAddress: { street: "123 Main St", city: "City", zip: "12345" },
paymentMethod: "stripe"
}

GET /api/orders/:orderId
Get order details

GET /api/orders/customer/:customerId
Get all orders by customer

PUT /api/orders/:orderId/status
Update order status
Body: { status: "confirmed" }

POST /api/orders/:orderId/mark-paid
Mark order as paid
Body: { transactionId: "trans_123", paymentMethod: "stripe" }

POST /api/orders/:orderId/cancel
Cancel order
Body: { reason: "Changed my mind" }

GET /api/orders
Get all orders (admin)

Seller Earnings

POST /api/owners/process-earnings
Calculate and distribute earnings
Body: {
orderId: "order_123",
sellerId: "seller_456",
orderTotal: 100,
items: [
{ sellerId: "seller_456", price: 100, quantity: 1 }
]
}

GET /api/owners/summary/:sellerId
Get seller earnings summary

GET /api/owners/transactions/:sellerId
Get transaction history

POST /api/owners/request-payout
Request payout
Body: {
sellerId: "seller_456",
amount: 500,
payoutMethod: "bank_transfer"
}

GET /api/owners
Get all sellers (admin)

Seller Shares

POST /api/owners/shares/allocate
Allocate shares to seller
Body: { sellerId: "seller_456", earnings: 1000 }

GET /api/owners/shares/:sellerId
Get seller shares

GET /api/owners/shares/platform/summary
Get platform shares summary

POST /api/owners/shares/transfer
Transfer shares
Body: {
fromSellerId: "seller_1",
toSellerId: "seller_2",
sharesAmount: 10
}

POST /api/owners/shares/redeem
Redeem shares for cash
Body: { sellerId: "seller_456", sharesAmount: 50 }

Payment Authentication

POST /api/payment/auth/register
Register payment account
Body: {
userId: "user_123",
email: "user@example.com",
password: "secure_password"
}

POST /api/payment/auth/login
Login to payment account
Body: {
userId: "user_123",
password: "secure_password"
}

POST /api/payment/auth/verify-token
Verify JWT token
Body: { token: "jwt_token" }

POST /api/payment/auth/add-payment-method
Add payment method
Body: {
userId: "user_123",
methodType: "card",
details: { cardNumber: "\*\*\*\*", expiryDate: "12/25" }
}

POST /api/payment/auth/verify-session
Verify payment session
Body: { sessionId: "session_123" }

Localization

Supported Languages:

- English (en)
- Spanish (es)
- French (fr)
- German (de)
- Portuguese (pt)

Language files are stored in locales/ directory with the following structure:
locales/
en/
translation.json
es/
translation.json
fr/
translation.json
de/
translation.json
pt/
translation.json

Project Structure

num.1/
SYS/
Mainsystem software.js (Entry point)
Backend/
Language support/
Language support.js
Order reciever/
Order reciever.js
Owner reciever/
Owner money reciever.js
Owner shares.js
Payment/
Payment.js
Payment authentication.js
locales/
en/
translation.json
es/
translation.json
fr/
translation.json
de/
translation.json
pt/
translation.json
package.json
.env.example
README.md

Commission Model

Platform Commission: 10% (configurable)

Example:
Order Total: 100 USD
Platform Fee: 10 USD (10%)
Seller Receives: 90 USD

Earnings Calculation:
platform_fee = order_total \* 0.10
seller_earnings = order_total - platform_fee

Share Model:
1 Share = 100 Currency Units
Sellers can redeem shares for cash at any time

Error Handling

All API responses follow a standard format:

Success Response:
{
"success": true,
"message": "Operation successful",
"data": { ... }
}

Error Response:
{
"success": false,
"message": "Error description",
"error": "detailed error message"
}

Common HTTP Status Codes:

- 200: OK
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 404: Not Found
- 500: Internal Server Error

Testing

Run tests:
npm test

Security Considerations

1. Use environment variables for sensitive data
2. Change JWT_SECRET in production
3. Always use HTTPS in production
4. Validate and sanitize all inputs
5. Use helmet for HTTP headers security
6. Implement rate limiting
7. Keep dependencies updated
8. Use bcryptjs for password hashing

Future Enhancements

1. MongoDB integration for persistent storage
2. User authentication and authorization
3. Product catalog system
4. Shopping cart system
5. Inventory management
6. Email notifications
7. Admin dashboard
8. Analytics and reporting
9. Mobile app support
10. Advanced search and filtering

License

MIT

Support

For questions or issues, please contact support@marketplace.com
