E-Commerce Marketplace API Documentation

Complete API Reference with cURL Examples

Base URL: http://localhost:5000

Table of Contents:

1. Health Check
2. Language Endpoints
3. Order Endpoints
4. Payment Endpoints
5. Seller Earnings Endpoints
6. Seller Shares Endpoints
7. Payment Authentication Endpoints

---

HEALTH CHECK

GET /health

Description: Check if server is running

cURL:
curl -X GET http://localhost:5000/health

Response:
{
"status": "Server is running",
"timestamp": "2026-02-03T10:30:00.000Z"
}

---

LANGUAGE ENDPOINTS

1. Get Available Languages

GET /api/language/available

Description: Get list of available languages and current language

cURL:
curl -X GET http://localhost:5000/api/language/available

Response:
{
"success": true,
"languages": ["en", "es", "fr", "de", "pt"],
"currentLanguage": "en"
}

2. Set Language Preference

POST /api/language/set

Description: Set user language preference

cURL:
curl -X POST http://localhost:5000/api/language/set \
 -H "Content-Type: application/json" \
 -d '{"language": "es"}'

Request Body:
{
"language": "es"
}

Response:
{
"success": true,
"message": "Language preference updated",
"language": "es"
}

3. Get Translations

GET /api/language/translations

Description: Get all translations for current language

cURL:
curl -X GET http://localhost:5000/api/language/translations

Response:
{
"success": true,
"language": "en",
"translations": {
"app": { "name": "E-Commerce Marketplace", ... },
"navigation": { ... },
...
}
}

---

ORDER ENDPOINTS

1. Create Order

POST /api/orders/create

Description: Create a new order

cURL:
curl -X POST http://localhost:5000/api/orders/create \
 -H "Content-Type: application/json" \
 -d '{
"customerId": "cust_123",
"items": [
{
"productId": "prod_1",
"price": 100,
"quantity": 2,
"sellerId": "seller_1"
}
],
"shippingAddress": {
"street": "123 Main St",
"city": "New York",
"state": "NY",
"zip": "10001",
"country": "USA"
},
"billingAddress": {
"street": "123 Main St",
"city": "New York",
"state": "NY",
"zip": "10001",
"country": "USA"
},
"paymentMethod": "stripe"
}'

Request Body:
{
"customerId": "string (required)",
"items": [
{
"productId": "string",
"price": "number",
"quantity": "number",
"sellerId": "string"
}
],
"shippingAddress": {
"street": "string",
"city": "string",
"state": "string",
"zip": "string",
"country": "string"
},
"billingAddress": { ... },
"paymentMethod": "string"
}

Response:
{
"success": true,
"message": "Order created successfully",
"order": {
"orderId": "550e8400-e29b-41d4-a716-446655440000",
"customerId": "cust_123",
"items": [...],
"subtotal": 200,
"tax": 20,
"platformFee": 20,
"total": 220,
"status": "pending",
"createdAt": "2026-02-03T10:30:00.000Z"
}
}

2. Get Order Details

GET /api/orders/:orderId

Description: Get details of a specific order

cURL:
curl -X GET http://localhost:5000/api/orders/550e8400-e29b-41d4-a716-446655440000

Response:
{
"success": true,
"order": {
"orderId": "550e8400-e29b-41d4-a716-446655440000",
"customerId": "cust_123",
...
}
}

3. Get Customer Orders

GET /api/orders/customer/:customerId

Description: Get all orders from a specific customer

cURL:
curl -X GET http://localhost:5000/api/orders/customer/cust_123

Response:
{
"success": true,
"count": 5,
"orders": [...]
}

4. Update Order Status

PUT /api/orders/:orderId/status

Description: Update order status

cURL:
curl -X PUT http://localhost:5000/api/orders/550e8400-e29b-41d4-a716-446655440000/status \
 -H "Content-Type: application/json" \
 -d '{"status": "confirmed"}'

Request Body:
{
"status": "confirmed"
}

Valid statuses: pending, confirmed, processing, shipped, delivered, cancelled

Response:
{
"success": true,
"message": "Order status updated",
"order": { ... }
}

5. Mark Order as Paid

POST /api/orders/:orderId/mark-paid

Description: Mark order as paid and record transaction

cURL:
curl -X POST http://localhost:5000/api/orders/550e8400-e29b-41d4-a716-446655440000/mark-paid \
 -H "Content-Type: application/json" \
 -d '{
"transactionId": "ch_1234567890",
"paymentMethod": "stripe"
}'

Request Body:
{
"transactionId": "string (required)",
"paymentMethod": "string"
}

Response:
{
"success": true,
"message": "Order marked as paid",
"order": { ... }
}

6. Cancel Order

POST /api/orders/:orderId/cancel

Description: Cancel an order

cURL:
curl -X POST http://localhost:5000/api/orders/550e8400-e29b-41d4-a716-446655440000/cancel \
 -H "Content-Type: application/json" \
 -d '{"reason": "Changed my mind"}'

Request Body:
{
"reason": "string"
}

Response:
{
"success": true,
"message": "Order cancelled successfully",
"order": { ... }
}

7. Get All Orders (Admin)

GET /api/orders

Description: Get all orders in the system

cURL:
curl -X GET http://localhost:5000/api/orders

Response:
{
"success": true,
"count": 150,
"orders": [...]
}

---

PAYMENT ENDPOINTS

1. Stripe: Process Charge

POST /api/payment/stripe/charge

Description: Process payment with Stripe

cURL:
curl -X POST http://localhost:5000/api/payment/stripe/charge \
 -H "Content-Type: application/json" \
 -d '{
"amount": 220,
"currency": "usd",
"token": "tok_visa",
"orderId": "550e8400-e29b-41d4-a716-446655440000",
"sellerId": "seller_1",
"description": "Order payment"
}'

Request Body:
{
"amount": "number (required)",
"currency": "string (default: usd)",
"token": "string (required, Stripe token)",
"orderId": "string (required)",
"sellerId": "string",
"description": "string"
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

2. Stripe: Create Payment Intent

POST /api/payment/stripe/intent

Description: Create Stripe payment intent for modern flow

cURL:
curl -X POST http://localhost:5000/api/payment/stripe/intent \
 -H "Content-Type: application/json" \
 -d '{
"amount": 220,
"currency": "usd",
"orderId": "550e8400-e29b-41d4-a716-446655440000",
"sellerId": "seller_1"
}'

Request Body:
{
"amount": "number (required)",
"currency": "string (default: usd)",
"orderId": "string",
"sellerId": "string"
}

Response:
{
"success": true,
"clientSecret": "pi_1234567890_secret_abc",
"intentId": "pi_1234567890"
}

3. PayPal: Create Payment

POST /api/payment/paypal/create

Description: Create PayPal payment

cURL:
curl -X POST http://localhost:5000/api/payment/paypal/create \
 -H "Content-Type: application/json" \
 -d '{
"amount": 220,
"orderId": "550e8400-e29b-41d4-a716-446655440000",
"sellerId": "seller_1",
"returnUrl": "http://localhost:3000/success",
"cancelUrl": "http://localhost:3000/cancel"
}'

Request Body:
{
"amount": "number (required)",
"orderId": "string",
"sellerId": "string",
"returnUrl": "string",
"cancelUrl": "string"
}

Response:
{
"success": true,
"message": "PayPal payment created",
"paymentId": "PAYID-123456",
"redirectUrl": "https://www.paypal.com/..."
}

4. PayPal: Execute Payment

POST /api/payment/paypal/execute

Description: Execute approved PayPal payment

cURL:
curl -X POST http://localhost:5000/api/payment/paypal/execute \
 -H "Content-Type: application/json" \
 -d '{
"paymentId": "PAYID-123456",
"payerId": "payer_123",
"amount": 220,
"orderId": "550e8400-e29b-41d4-a716-446655440000",
"sellerId": "seller_1"
}'

Request Body:
{
"paymentId": "string (required)",
"payerId": "string (required)",
"amount": "number",
"orderId": "string",
"sellerId": "string"
}

Response:
{
"success": true,
"message": "PayPal payment processed successfully",
"transactionId": "transaction_id",
"status": "approved",
"orderId": "550e8400-e29b-41d4-a716-446655440000"
}

5. Verify Payment

GET /api/payment/verify/:transactionId?provider=stripe

Description: Verify payment status

cURL:
curl -X GET "http://localhost:5000/api/payment/verify/ch_1234567890?provider=stripe"

Query Parameters:

- provider: stripe | paypal

Response:
{
"success": true,
"provider": "stripe",
"status": "succeeded",
"amount": 220,
"currency": "usd"
}

---

SELLER EARNINGS ENDPOINTS

1. Process Earnings

POST /api/owners/process-earnings

Description: Calculate and distribute seller earnings

cURL:
curl -X POST http://localhost:5000/api/owners/process-earnings \
 -H "Content-Type: application/json" \
 -d '{
"orderId": "550e8400-e29b-41d4-a716-446655440000",
"sellerId": "seller_1",
"orderTotal": 220,
"items": [
{
"sellerId": "seller_1",
"price": 100,
"quantity": 2
}
]
}'

Request Body:
{
"orderId": "string (required)",
"sellerId": "string (required)",
"orderTotal": "number (required)",
"items": [
{
"sellerId": "string",
"price": "number",
"quantity": "number"
}
]
}

Response:
{
"success": true,
"message": "Earnings processed successfully",
"earningRecord": {
"orderId": "550e8400-e29b-41d4-a716-446655440000",
"sellerId": "seller_1",
"grossAmount": 200,
"commissionAmount": 20,
"netEarnings": 180,
"commissionRate": "10%",
"status": "pending"
}
}

2. Get Earnings Summary

GET /api/owners/summary/:sellerId

Description: Get earnings summary for a seller

cURL:
curl -X GET http://localhost:5000/api/owners/summary/seller_1

Response:
{
"success": true,
"sellerId": "seller_1",
"totalGross": "2000.00",
"totalCommission": "200.00",
"totalNet": "1800.00",
"commissionRate": "10.00%",
"transactionCount": 10
}

3. Get Transaction History

GET /api/owners/transactions/:sellerId

Description: Get detailed transaction history

cURL:
curl -X GET http://localhost:5000/api/owners/transactions/seller_1

Response:
{
"success": true,
"sellerId": "seller_1",
"count": 10,
"transactions": [...]
}

4. Request Payout

POST /api/owners/request-payout

Description: Request earnings payout

cURL:
curl -X POST http://localhost:5000/api/owners/request-payout \
 -H "Content-Type: application/json" \
 -d '{
"sellerId": "seller_1",
"amount": 500,
"payoutMethod": "bank_transfer"
}'

Request Body:
{
"sellerId": "string (required)",
"amount": "number (required)",
"payoutMethod": "string (required)"
}

Response:
{
"success": true,
"message": "Payout request submitted",
"payoutRequest": {
"payoutId": "PAYOUT-1707044827000",
"sellerId": "seller_1",
"amount": 500,
"payoutMethod": "bank_transfer",
"status": "pending"
}
}

---

SELLER SHARES ENDPOINTS

1. Allocate Shares

POST /api/owners/shares/allocate

Description: Allocate shares based on earnings

cURL:
curl -X POST http://localhost:5000/api/owners/shares/allocate \
 -H "Content-Type: application/json" \
 -d '{
"sellerId": "seller_1",
"earnings": 500
}'

Request Body:
{
"sellerId": "string (required)",
"earnings": "number (required)"
}

Response:
{
"success": true,
"message": "Shares allocated successfully",
"shareRecord": {
"sellerId": "seller_1",
"sharesAllocated": 5,
"earningsUsed": 500,
"remainingBalance": 0
}
}

2. Get Seller Shares

GET /api/owners/shares/:sellerId

Description: Get shares for a seller

cURL:
curl -X GET http://localhost:5000/api/owners/shares/seller_1

Response:
{
"success": true,
"sellerId": "seller_1",
"totalShares": 50,
"shareCount": 10,
"shareHistory": [...]
}

3. Get Platform Shares

GET /api/owners/shares/platform/summary

Description: Get platform-wide shares summary

cURL:
curl -X GET http://localhost:5000/api/owners/shares/platform/summary

Response:
{
"success": true,
"totalSellerCount": 25,
"totalSharesIssued": 1500,
"sellers": [...]
}

4. Transfer Shares

POST /api/owners/shares/transfer

Description: Transfer shares between sellers

cURL:
curl -X POST http://localhost:5000/api/owners/shares/transfer \
 -H "Content-Type: application/json" \
 -d '{
"fromSellerId": "seller_1",
"toSellerId": "seller_2",
"sharesAmount": 10
}'

Request Body:
{
"fromSellerId": "string (required)",
"toSellerId": "string (required)",
"sharesAmount": "number (required)"
}

Response:
{
"success": true,
"message": "Shares transferred successfully",
"fromSellerNewBalance": 40,
"toSellerNewBalance": 60
}

5. Redeem Shares

POST /api/owners/shares/redeem

Description: Redeem shares for cash

cURL:
curl -X POST http://localhost:5000/api/owners/shares/redeem \
 -H "Content-Type: application/json" \
 -d '{
"sellerId": "seller_1",
"sharesAmount": 5
}'

Request Body:
{
"sellerId": "string (required)",
"sharesAmount": "number (required)"
}

Response:
{
"success": true,
"message": "Shares redemption requested",
"redemptionRecord": {
"sellerId": "seller_1",
"sharesRedeemed": 5,
"cashValue": 500
}
}

---

PAYMENT AUTHENTICATION ENDPOINTS

1. Register Payment Account

POST /api/payment/auth/register

Description: Register new payment account

cURL:
curl -X POST http://localhost:5000/api/payment/auth/register \
 -H "Content-Type: application/json" \
 -d '{
"userId": "user_123",
"email": "user@example.com",
"password": "secure_password"
}'

Request Body:
{
"userId": "string (required)",
"email": "string (required)",
"password": "string (required)"
}

Response:
{
"success": true,
"message": "Payment account registered successfully",
"userId": "user_123"
}

2. Login

POST /api/payment/auth/login

Description: Authenticate and get JWT token

cURL:
curl -X POST http://localhost:5000/api/payment/auth/login \
 -H "Content-Type: application/json" \
 -d '{
"userId": "user_123",
"password": "secure_password"
}'

Request Body:
{
"userId": "string (required)",
"password": "string (required)"
}

Response:
{
"success": true,
"message": "Login successful",
"token": "eyJhbGc...",
"sessionId": "SES-1707044827000-abc123",
"expiresIn": 86400
}

3. Verify Token

POST /api/payment/auth/verify-token

Description: Verify JWT token validity

cURL:
curl -X POST http://localhost:5000/api/payment/auth/verify-token \
 -H "Content-Type: application/json" \
 -d '{"token": "eyJhbGc..."}'

Request Body:
{
"token": "string (required)"
}

Response:
{
"success": true,
"message": "Token is valid",
"userId": "user_123",
"email": "user@example.com"
}

4. Logout

POST /api/payment/auth/logout

Description: Logout and invalidate session

cURL:
curl -X POST http://localhost:5000/api/payment/auth/logout \
 -H "Content-Type: application/json" \
 -d '{"sessionId": "SES-1707044827000-abc123"}'

Request Body:
{
"sessionId": "string"
}

Response:
{
"success": true,
"message": "Logout successful"
}

---

ERROR RESPONSES

All errors follow this format:

{
"success": false,
"message": "Error description",
"error": "detailed error message"
}

Common Error Codes:

- 400 Bad Request: Invalid request parameters
- 401 Unauthorized: Authentication failed
- 404 Not Found: Resource not found
- 500 Internal Server Error: Server error

---

RATE LIMITING

Currently not enforced but can be enabled.
Recommended: 100 requests per minute per IP

---

AUTHENTICATION

JWT Bearer Token:
Add to request headers:
Authorization: Bearer <token>

Example:
curl -X GET http://localhost:5000/api/orders \
 -H "Authorization: Bearer eyJhbGc..."

---

This documentation covers all API endpoints. For more details, see the README.md file.
