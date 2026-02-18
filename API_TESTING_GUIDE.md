# API Testing Guide

Complete guide for testing all 31+ API endpoints in your marketplace.

## Quick Start

### Health Check

```bash
curl http://localhost:5000/health
```

Response:

```json
{
  "status": "Server is running",
  "timestamp": "2026-02-03T..."
}
```

---

## 1. Language Management (5 Endpoints)

### Get Available Languages

```bash
curl http://localhost:5000/api/language/available
```

### Set Language Preference

```bash
curl -X POST http://localhost:5000/api/language/set \
  -H "Content-Type: application/json" \
  -d '{"language":"es"}'
```

### Get Translations

```bash
curl "http://localhost:5000/api/language/translations?lang=fr"
```

### Get Current Language

```bash
curl http://localhost:5000/api/language/current
```

### Supported Languages

- `en` - English
- `es` - Spanish
- `fr` - French
- `de` - German
- `pt` - Portuguese

---

## 2. Order Management (8 Endpoints)

### Create Order

```bash
curl -X POST http://localhost:5000/api/orders/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "customerId": "cust_123",
    "items": [
      {
        "productId": "prod_1",
        "quantity": 2,
        "price": 99.99,
        "sellerId": "seller_1"
      }
    ],
    "totalAmount": 199.98,
    "paymentMethod": "stripe",
    "shippingAddress": {
      "street": "123 Main St",
      "city": "New York",
      "zip": "10001"
    }
  }'
```

### Get Order by ID

```bash
curl http://localhost:5000/api/orders/order/order_123
```

### List All Orders

```bash
curl http://localhost:5000/api/orders/list
```

### Get Orders by Customer

```bash
curl "http://localhost:5000/api/orders/customer/cust_123"
```

### Update Order Status

```bash
curl -X PUT http://localhost:5000/api/orders/status \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order_123",
    "status": "shipped"
  }'
```

Valid statuses:

- `pending`
- `confirmed`
- `processing`
- `shipped`
- `delivered`
- `cancelled`

### Cancel Order

```bash
curl -X DELETE http://localhost:5000/api/orders/cancel/order_123
```

### Export Orders (CSV)

```bash
curl "http://localhost:5000/api/orders/export?format=csv" > orders.csv
```

---

## 3. Payment Processing (8+ Endpoints)

### Initialize Payment

```bash
curl -X POST http://localhost:5000/api/payment/initialize \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 99.99,
    "currency": "USD",
    "orderId": "order_123",
    "paymentMethod": "stripe"
  }'
```

### Process Stripe Payment

```bash
curl -X POST http://localhost:5000/api/payment/stripe/charge \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order_123",
    "amount": 9999,
    "currency": "usd",
    "token": "tok_visa",
    "description": "Order #order_123"
  }'
```

### Process PayPal Payment

```bash
curl -X POST http://localhost:5000/api/payment/paypal/charge \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order_123",
    "amount": 99.99,
    "currency": "USD",
    "returnUrl": "http://localhost:3000/success",
    "cancelUrl": "http://localhost:3000/cancel"
  }'
```

### Get Payment Status

```bash
curl http://localhost:5000/api/payment/status/payment_123
```

### Refund Payment

```bash
curl -X POST http://localhost:5000/api/payment/refund \
  -H "Content-Type: application/json" \
  -d '{
    "paymentId": "payment_123",
    "amount": 99.99,
    "reason": "Customer request"
  }'
```

### Create Subscription (Stripe)

```bash
curl -X POST http://localhost:5000/api/payment/stripe/subscription \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cust_123",
    "priceId": "price_123",
    "paymentMethodId": "pm_123"
  }'
```

### Get Subscription Details

```bash
curl http://localhost:5000/api/payment/stripe/subscription/sub_123
```

### Cancel Subscription

```bash
curl -X DELETE http://localhost:5000/api/payment/stripe/subscription/sub_123
```

### Webhook: Payment Received

```
POST http://localhost:5000/api/payment/webhooks/stripe
```

---

## 4. Earnings Management (5 Endpoints)

### Calculate Seller Earnings

```bash
curl -X POST http://localhost:5000/api/earnings/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "sellerId": "seller_1",
    "periodStart": "2026-01-01",
    "periodEnd": "2026-01-31"
  }'
```

### Get Seller Earnings

```bash
curl "http://localhost:5000/api/earnings/seller/seller_1"
```

### Get Earnings by Period

```bash
curl "http://localhost:5000/api/earnings/period?startDate=2026-01-01&endDate=2026-01-31"
```

### Get Top Sellers

```bash
curl "http://localhost:5000/api/earnings/top-sellers?limit=10"
```

### Withdraw Earnings

```bash
curl -X POST http://localhost:5000/api/earnings/withdraw \
  -H "Content-Type: application/json" \
  -d '{
    "sellerId": "seller_1",
    "amount": 500,
    "bankAccount": "****1234"
  }'
```

---

## 5. Share Management (4 Endpoints)

### Allocate Shares

```bash
curl -X POST http://localhost:5000/api/shares/allocate \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order_123",
    "shares": [
      {
        "sellerId": "seller_1",
        "percentage": 60
      },
      {
        "sellerId": "seller_2",
        "percentage": 40
      }
    ]
  }'
```

### Get Share Details

```bash
curl "http://localhost:5000/api/shares/order/order_123"
```

### Redeem Shares

```bash
curl -X POST http://localhost:5000/api/shares/redeem \
  -H "Content-Type: application/json" \
  -d '{
    "sellerId": "seller_1",
    "orderId": "order_123",
    "sharePercentage": 60
  }'
```

### Get Share History

```bash
curl "http://localhost:5000/api/shares/seller/seller_1"
```

---

## 6. Authentication (3 Endpoints)

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!",
    "firstName": "John",
    "lastName": "Doe",
    "role": "customer"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!"
  }'
```

Response:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "userId": "user_123",
    "email": "user@example.com",
    "role": "customer"
  }
}
```

### Verify Token

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/auth/verify
```

---

## Using Postman

### 1. Create Collection

1. Open Postman
2. Click "Create" → "Collection"
3. Name it "Ecommerce Marketplace API"

### 2. Add Requests

Click "Add Request" and fill in:

- **Name:** Request name
- **Method:** GET/POST/PUT/DELETE
- **URL:** Full endpoint URL
- **Headers:** Content-Type, Authorization, etc.
- **Body:** JSON data (for POST/PUT requests)

### 3. Set Environment Variables

1. Click "Settings" → "Environments"
2. Add variables:
   - `base_url` = http://localhost:5000
   - `api_token` = Your JWT token
   - `seller_id` = seller_1
   - `customer_id` = cust_123

### 4. Use Variables in Requests

Replace URLs like:

```
{{base_url}}/api/orders/list
Authorization: Bearer {{api_token}}
```

---

## Using cURL (Command Line)

### Basic Syntax

```bash
curl -X METHOD \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"key":"value"}' \
  http://localhost:5000/endpoint
```

### Save Response to File

```bash
curl -o response.json http://localhost:5000/endpoint
```

### Pretty Print JSON

```bash
curl http://localhost:5000/endpoint | json_pp
```

---

## Using Thunder Client (VS Code)

1. Install "Thunder Client" extension
2. Click the Thunder icon in sidebar
3. Create new request
4. Enter URL and method
5. Add headers and body
6. Click Send

---

## Common Test Scenarios

### Complete Order Flow

1. Create order
2. Initialize payment
3. Process payment (Stripe/PayPal)
4. Allocate shares
5. Calculate earnings
6. Get earnings by period

### Subscription Flow

1. Create Stripe customer
2. Create subscription
3. Get subscription details
4. Cancel subscription

### User Flow

1. Register user
2. Login (get token)
3. Use token for authenticated requests
4. Logout/expire token

---

## Error Handling

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

### Example Error Response

```json
{
  "success": false,
  "message": "Invalid order ID",
  "error": "Order not found"
}
```

---

## Testing Tools Comparison

| Tool                  | Best For       | Complexity |
| --------------------- | -------------- | ---------- |
| cURL                  | CLI, scripting | Low        |
| Postman               | Desktop, teams | Medium     |
| Thunder Client        | VS Code, quick | Low        |
| Rest Client (VS Code) | Quick tests    | Very Low   |

---

## Next Steps

1. Start the development server (`npm run dev`)
2. Test health endpoint to verify connection
3. Create an authenticated user
4. Test each endpoint category
5. Review API_DOCUMENTATION.md for detailed specifications

Happy testing! 🚀
