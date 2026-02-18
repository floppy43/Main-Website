E-Commerce Marketplace - Quick Start Guide

Getting Started in 5 Minutes

Step 1: Install Dependencies

npm install

Step 2: Create Environment File

Copy .env.example to .env and update with your credentials:

cp .env.example .env

Step 3: Start the Server

For development (with auto-reload):
npm run dev

For production:
npm start

You should see:
E-commerce Marketplace Server running on port 5000

Step 4: Test the API

Open your browser or API client (Postman, Insomnia, etc.) and test:

Health Check:
GET http://localhost:5000/health

Expected Response:
{
"status": "Server is running",
"timestamp": "2026-02-03T..."
}

Basic API Flow Example

1. Create an Order

POST http://localhost:5000/api/orders/create

{
"customerId": "customer_1",
"items": [
{
"productId": "product_1",
"price": 100,
"quantity": 2,
"sellerId": "seller_1"
}
],
"shippingAddress": {
"street": "123 Main Street",
"city": "New York",
"state": "NY",
"zip": "10001",
"country": "USA"
},
"billingAddress": {
"street": "123 Main Street",
"city": "New York",
"state": "NY",
"zip": "10001",
"country": "USA"
},
"paymentMethod": "stripe"
}

Response:
{
"success": true,
"message": "Order created successfully",
"order": {
"orderId": "uuid-here",
"customerId": "customer_1",
"subtotal": 200,
"tax": 20,
"platformFee": 20,
"total": 220,
"status": "pending",
"createdAt": "2026-02-03T..."
}
}

Save the orderId for next steps.

2. Process Payment with Stripe

POST http://localhost:5000/api/payment/stripe/charge

{
"amount": 220,
"currency": "usd",
"token": "tok_visa",
"orderId": "uuid-from-step-1",
"sellerId": "seller_1",
"description": "Order payment"
}

Response:
{
"success": true,
"message": "Payment processed successfully",
"transactionId": "ch_1234567890",
"amount": 220,
"currency": "usd",
"status": "succeeded"
}

3. Mark Order as Paid

POST http://localhost:5000/api/orders/{orderId}/mark-paid

{
"transactionId": "ch_1234567890",
"paymentMethod": "stripe"
}

Response:
{
"success": true,
"message": "Order marked as paid",
"order": {
"orderId": "uuid-here",
"paymentStatus": "completed",
"paidAt": "2026-02-03T..."
}
}

4. Calculate Seller Earnings

POST http://localhost:5000/api/owners/process-earnings

{
"orderId": "uuid-from-step-1",
"sellerId": "seller_1",
"orderTotal": 220,
"items": [
{
"sellerId": "seller_1",
"price": 100,
"quantity": 2
}
]
}

Response:
{
"success": true,
"message": "Earnings processed successfully",
"earningRecord": {
"orderId": "uuid-here",
"sellerId": "seller_1",
"grossAmount": 200,
"commissionAmount": 20,
"netEarnings": 180,
"commissionRate": "10%",
"status": "pending"
},
"sellerSummary": {
"totalGross": 200,
"totalCommission": 20,
"totalNet": 180
}
}

5. Get Seller Earnings Summary

GET http://localhost:5000/api/owners/summary/seller_1

Response:
{
"success": true,
"sellerId": "seller_1",
"totalGross": "200.00",
"totalCommission": "20.00",
"totalNet": "180.00",
"commissionRate": "10.00%",
"transactionCount": 1
}

Using Different Payment Methods

PayPal Payment

Create Payment:
POST http://localhost:5000/api/payment/paypal/create

{
"amount": 220,
"orderId": "uuid-from-step-1",
"sellerId": "seller_1",
"returnUrl": "http://localhost:3000/payment/success",
"cancelUrl": "http://localhost:3000/payment/cancel"
}

Response includes redirectUrl - send customer there to complete payment.

Execute Payment:
POST http://localhost:5000/api/payment/paypal/execute

{
"paymentId": "PAYID-from-paypal",
"payerId": "payer_id",
"amount": 220,
"orderId": "uuid-from-step-1"
}

Seller Shares

Allocate Shares (after earning):
POST http://localhost:5000/api/owners/shares/allocate

{
"sellerId": "seller_1",
"earnings": 500
}

Response:
{
"success": true,
"shareRecord": {
"sellerId": "seller_1",
"sharesAllocated": 5,
"earningsUsed": 500,
"remainingBalance": 0
}
}

Get Seller Shares:
GET http://localhost:5000/api/owners/shares/seller_1

Redeem Shares:
POST http://localhost:5000/api/owners/shares/redeem

{
"sellerId": "seller_1",
"sharesAmount": 3
}

Language Support

Change Language:
POST http://localhost:5000/api/language/set

{
"language": "es"
}

Get Available Languages:
GET http://localhost:5000/api/language/available

Response:
{
"success": true,
"languages": ["en", "es", "fr", "de", "pt"],
"currentLanguage": "en"
}

Get Translations:
GET http://localhost:5000/api/language/translations

Response contains all translations for current language.

Payment Authentication

Register Payment Account:
POST http://localhost:5000/api/payment/auth/register

{
"userId": "user_123",
"email": "user@example.com",
"password": "secure_password"
}

Login:
POST http://localhost:5000/api/payment/auth/login

{
"userId": "user_123",
"password": "secure_password"
}

Response includes JWT token for authenticated requests.

Running Tests

npm test

This runs all tests in the tests/ directory and shows coverage.

Environment Variables

Required for Production:

STRIPE_SECRET_KEY - Get from Stripe Dashboard
PAYPAL_CLIENT_ID - Get from PayPal Developer
PAYPAL_CLIENT_SECRET - Get from PayPal Developer
JWT_SECRET - Use a strong random string
MONGODB_URI - MongoDB connection string

Troubleshooting

Server won't start:

- Check if port 5000 is in use
- Verify NODE_ENV is set correctly
- Check .env file for missing variables

Database connection fails:

- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Verify network access if using cloud MongoDB

Payment errors:

- Verify API keys in .env
- Check payment gateway credentials
- Review payment logs for details

Common Response Codes

200 OK - Request successful
201 Created - Resource created
400 Bad Request - Invalid request data
401 Unauthorized - Authentication failed
404 Not Found - Resource not found
500 Internal Server Error - Server error

Next Steps

1. Connect to MongoDB for persistent storage
2. Build frontend UI (React/Vue)
3. Implement user authentication
4. Create product catalog
5. Add inventory management
6. Implement email notifications
7. Set up admin dashboard
8. Deploy to production

Resources

Stripe Documentation: https://stripe.com/docs
PayPal Documentation: https://developer.paypal.com
Express.js Guide: https://expressjs.com
MongoDB: https://www.mongodb.com
i18next: https://www.i18next.com

Support

For API support and questions, refer to the full README.md file in the project root.
