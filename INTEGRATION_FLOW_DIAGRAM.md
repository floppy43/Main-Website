# Stripe Subscriptions Integration Flow

## 🔄 Complete Subscription Lifecycle

```
┌─────────────────────────────────────────────────────────────────┐
│                    SUBSCRIPTION LIFECYCLE                        │
└─────────────────────────────────────────────────────────────────┘

  ┌──────────────┐
  │ User Signs Up │
  └──────┬───────┘
         │
         ▼
  ┌──────────────────────────────────┐
  │ Frontend: Create Customer Form   │
  │ [Email, Name fields]             │
  └──────┬───────────────────────────┘
         │
         ▼ HTTP POST
  ┌──────────────────────────────────┐
  │ Backend: /create-customer        │
  │ Creates Stripe Customer          │
  └──────┬───────────────────────────┘
         │
         ▼ Returns customerId
  ┌──────────────────────────────────┐
  │ Frontend: Payment Entry          │
  │ [CardField component]            │
  │ Price ID selection               │
  └──────┬───────────────────────────┘
         │
         ▼ createPaymentMethod()
  ┌──────────────────────────────────┐
  │ Frontend: Create Payment Method  │
  │ Tokenizes card via Stripe SDK    │
  └──────┬───────────────────────────┘
         │
         ▼ HTTP POST paymentMethodId
  ┌──────────────────────────────────┐
  │ Backend: /create-subscription    │
  │ • Attaches payment method        │
  │ • Creates subscription           │
  │ • Charges first invoice          │
  └──────┬───────────────────────────┘
         │
         ▼
  ┌──────────────────────────────────┐
  │ Stripe: Process Payment          │
  │ • Validate card                  │
  │ • Charge initial amount          │
  │ • Create subscription record     │
  └──────┬───────────────────────────┘
         │
         ├─ Success ──────────────────┐
         │                            │
         ▼                            ▼
  ┌──────────────────────┐   ┌─────────────────┐
  │ Stripe: Send Webhook │   │ Payment Failed  │
  │ subscription.created │   │ + Retry Logic   │
  │ invoice.created      │   └─────────────────┘
  │ invoice.payment_...  │
  └──────┬───────────────┘
         │
         ▼ HTTP POST
  ┌──────────────────────────────────┐
  │ Backend: /webhook                │
  │ Validate signature               │
  │ Process event                    │
  │ Update order status              │
  │ Log transaction                  │
  └──────┬───────────────────────────┘
         │
         ▼
  ┌──────────────────────────────────┐
  │ Database: Update Records         │
  │ • Mark order as paid             │
  │ • Log subscription               │
  │ • Calculate commission           │
  │ • Track seller earnings          │
  └──────┬───────────────────────────┘
         │
         ▼
  ┌──────────────────────────────────┐
  │ Frontend: Show Success           │
  │ • Subscription active            │
  │ • Next billing date              │
  │ • Renewal price                  │
  └──────┬───────────────────────────┘
         │
         ├─────────────────────────────────┐
         │                                 │
         ▼ (Monthly/Yearly)               ▼
  ┌─────────────────────┐       ┌──────────────────┐
  │ Automatic Renewal   │       │ User Management  │
  │ at period end       │       │ Update metadata  │
  │ + Webhook events    │       │ Cancel anytime   │
  └─────────────────────┘       └──────────────────┘
         │                              │
         ▼                              ▼
  ┌─────────────────────┐       ┌──────────────────┐
  │ Subscription Active │       │ /cancel-sub...   │
  │ with recurring      │       │ Stripe deletes   │
  │ invoices            │       │ subscription     │
  └─────────────────────┘       └──────────────────┘
```

---

## 📊 Request/Response Flow

```
┌────────────────────────────────────────────────────────────┐
│             CREATE SUBSCRIPTION FLOW                       │
└────────────────────────────────────────────────────────────┘

FRONTEND (React Native)
│
├─ 1. User enters email → setState(email)
│
├─ 2. Create Customer
│    POST /api/payment/stripe/create-customer
│    {
│      email: "user@example.com",
│      name: "John Doe",
│      metadata: { userId: "123" }
│    }
│    ◄─── 200 OK
│    {
│      success: true,
│      customerId: "cus_abc123",
│      email: "user@example.com"
│    }
│
├─ 3. User enters card info → CardField component
│
├─ 4. Create Payment Method
│    stripe.createPaymentMethod({ type: 'Card' })
│    ◄─── Stripe SDK returns paymentMethod.id
│
├─ 5. Create Subscription
│    POST /api/payment/stripe/create-subscription
│    {
│      customerId: "cus_abc123",
│      priceId: "price_xyz789",
│      paymentMethodId: "pm_def456"
│    }
│
BACKEND (Express.js)
│
├─ 6. Receive subscription request
│    ├─ Validate customerId
│    ├─ Validate priceId
│    └─ Validate paymentMethodId
│
├─ 7. Attach Payment Method
│    stripe.paymentMethods.attach(paymentMethodId, {
│      customer: customerId
│    })
│
├─ 8. Create Subscription
│    stripe.subscriptions.create({
│      customer: customerId,
│      items: [{ price: priceId }],
│      metadata: { plan: 'premium' }
│    })
│
STRIPE (Payment Processor)
│
├─ 9. Validate card
│    ├─ Check card number
│    ├─ Check expiry
│    ├─ Check CVC
│    └─ Check 3D Secure (if enabled)
│
├─ 10. Charge initial amount
│     ├─ Create PaymentIntent
│     ├─ Confirm payment
│     └─ Deduct from card
│
├─ 11. Create subscription
│      ├─ Schedule recurring charges
│      ├─ Set retry logic
│      └─ Create invoice records
│
├─ 12. Send Webhooks
│     ├─ customer.subscription.created
│     ├─ invoice.created
│     └─ invoice.payment_succeeded
│
BACKEND (Webhook Handler)
│
├─ 13. Receive webhook
│     ├─ Verify signature
│     ├─ Parse event
│     ├─ Extract subscription data
│     └─ Update database
│
├─ 14. Update order status
│     ├─ Mark as "paid"
│     ├─ Log transaction
│     ├─ Calculate commission
│     └─ Notify seller
│
├─ 15. Send response
│     {
│       success: true,
│       subscriptionId: "sub_ghi012",
│       status: "active",
│       currentPeriodEnd: 1234567890
│     }
│
FRONTEND
│
└─ 16. Show success message
       ├─ Display subscription ID
       ├─ Show next billing date
       ├─ Offer manage subscription option
       └─ Redirect to dashboard
```

---

## 🔐 Security Flow

```
┌────────────────────────────────────────────────────────────┐
│             WEBHOOK SECURITY VALIDATION                    │
└────────────────────────────────────────────────────────────┘

Stripe Server
│
├─ Event occurs (payment succeeded, etc)
│
├─ Create webhook payload
│ {
│   id: "evt_xxxxx",
│   type: "payment_intent.succeeded",
│   data: { object: {...} },
│   created: 1234567890
│ }
│
├─ Sign with webhook secret
│ signature = HMAC-SHA256(
│   timestamp.payload,
│   webhook_secret
│ )
│
├─ Send HTTP POST
│ POST /api/payment/stripe/webhook
│ Header: stripe-signature = t=timestamp,v1=signature
│ Body: raw JSON payload
│
BACKEND (Backend)
│
├─ Receive webhook request
│
├─ Extract signature header
│ stripe-signature = t=123456,v1=abc123def456
│
├─ Reconstruct signed content
│ signed_content = timestamp + "." + raw_body
│
├─ Compute expected signature
│ expected_sig = HMAC-SHA256(
│   signed_content,
│   webhook_secret
│ )
│
├─ Compare signatures
│ if (expected_sig == actual_sig) ✓
│ else ✗ Reject webhook
│
├─ Check timestamp (within 5 minutes)
│ if (now - timestamp < 300) ✓
│ else ✗ Reject (replay attack prevention)
│
├─ Process webhook
│ ├─ Extract event type
│ ├─ Parse event data
│ ├─ Update database
│ └─ Trigger actions
│
├─ Return response
│ HTTP 200 { received: true }
│
STRIPE
│
└─ Mark webhook as delivered ✓
  (or retry if non-200 response)
```

---

## 🔄 API Endpoint Relationships

```
┌────────────────────────────────────────────────────────────┐
│             ENDPOINT DEPENDENCY GRAPH                      │
└────────────────────────────────────────────────────────────┘

START
  │
  ├─ POST /create-customer ──────────────┐
  │    Returns: customerId               │
  │                                       │
  │  ├─ POST /create-payment-intent      │
  │  │   Requires: customerId            │
  │  │   Returns: clientSecret           │
  │  │                                    │
  │  ├─ POST /create-subscription ◄──────┤
  │  │   Requires: customerId, priceId   │
  │  │   Returns: subscriptionId         │
  │  │                                    │
  │  ├─ GET /subscription/{id}           │
  │  │   Requires: subscriptionId        │
  │  │   Returns: subscription data      │
  │  │                                    │
  │  ├─ PUT /subscription/{id}           │
  │  │   Requires: subscriptionId        │
  │  │   Returns: updated subscription   │
  │  │                                    │
  │  └─ POST /cancel-subscription        │
  │      Requires: subscriptionId        │
  │      Returns: cancelled subscription │
  │
  └─ GET /customer/{id}/subscriptions
     Requires: customerId
     Returns: list of subscriptions

  POST /webhook ◄─────────────────────────────────┐
     (Independent - called by Stripe)              │
     Processes: payment_intent.*, subscription.*   │
     Updates: database, orders, earnings           │
```

---

## 💾 Data Flow in Database

```
┌────────────────────────────────────────────────────────────┐
│             DATABASE UPDATE SEQUENCE                        │
└────────────────────────────────────────────────────────────┘

1. Create Customer
   ├─ users collection
   │  ├─ _id: ObjectId
   │  ├─ email: "user@example.com"
   │  ├─ stripeCustomerId: "cus_abc123" ◄──── NEW
   │  └─ createdAt: Date
   │
2. Create Subscription
   ├─ subscriptions collection
   │  ├─ _id: ObjectId
   │  ├─ subscriptionId: "sub_def456" ◄──── NEW
   │  ├─ customerId: "cus_abc123"
   │  ├─ priceId: "price_xyz789"
   │  ├─ status: "active"
   │  ├─ currentPeriodEnd: Date
   │  └─ createdAt: Date
   │
3. Webhook: invoice.payment_succeeded
   ├─ orders collection
   │  ├─ _id: ObjectId
   │  ├─ subscriptionId: "sub_def456"
   │  ├─ amount: 9.99
   │  ├─ status: "paid" ◄──── UPDATED
   │  ├─ stripeInvoiceId: "in_abc123" ◄──── NEW
   │  └─ paidAt: Date ◄──── NEW
   │
   ├─ earnings collection (seller)
   │  ├─ sellerId: "seller_123"
   │  ├─ amount: 8.99 (after commission)
   │  ├─ orderReference: "order_456"
   │  └─ status: "pending_payout"
   │
4. Cancel Subscription
   ├─ subscriptions collection
   │  └─ status: "canceled" ◄──── UPDATED
   │  └─ canceledAt: Date ◄──── NEW
   │
   └─ orders collection (ongoing)
      └─ status: "subscription_cancelled" ◄──── UPDATED
```

---

## 🎯 Response Status Codes

```
┌────────────────────────────────────────────────────────────┐
│             HTTP RESPONSE CODES                            │
└────────────────────────────────────────────────────────────┘

SUCCESS RESPONSES
─────────────────
200 OK
├─ POST /create-customer ✓
├─ POST /create-subscription ✓
├─ GET /subscription/{id} ✓
├─ PUT /subscription/{id} ✓
└─ POST /webhook ✓

ERROR RESPONSES
───────────────
400 Bad Request
├─ Missing required fields
├─ Invalid customer ID format
├─ Missing priceId
└─ Invalid subscription ID

401 Unauthorized
├─ Missing JWT token
└─ Invalid token signature

403 Forbidden
├─ User not authorized
└─ Cross-account access attempt

404 Not Found
├─ Subscription not found
├─ Customer not found
└─ Price not found in Stripe

409 Conflict
├─ Duplicate subscription
└─ Subscription already active

429 Too Many Requests
├─ Rate limit exceeded
└─ Stripe API limit hit

500 Internal Server Error
├─ Database connection error
├─ Stripe API error
├─ Webhook processing error
└─ Unhandled exception

503 Service Unavailable
├─ Stripe service down
└─ Database maintenance
```

---

## 🔔 Webhook Event Processing

```
┌────────────────────────────────────────────────────────────┐
│             WEBHOOK EVENT HANDLING                         │
└────────────────────────────────────────────────────────────┘

payment_intent.succeeded
├─ Update order: status = "paid"
├─ Log transaction
├─ Calculate commission
├─ Create seller earnings record
└─ Send confirmation email

payment_intent.payment_failed
├─ Update order: status = "payment_failed"
├─ Log failure reason
├─ Schedule retry
└─ Notify customer

customer.subscription.created
├─ Log subscription creation
├─ Update user record
├─ Send welcome email
└─ Log in analytics

customer.subscription.updated
├─ Update subscription metadata
├─ Log plan change
├─ Notify customer
└─ Recalculate pricing

customer.subscription.deleted
├─ Update subscription: status = "canceled"
├─ Stop recurring charges
├─ Send cancellation email
├─ Offer retention incentive
└─ Log churn event

invoice.payment_succeeded
├─ Mark invoice as paid
├─ Create order record
├─ Update seller earnings
├─ Send payment receipt
└─ Update dashboard

invoice.payment_failed
├─ Mark invoice as failed
├─ Increment retry count
├─ Schedule next attempt
├─ Notify customer
└─ Flag for manual review
```

---

## 🧪 Testing Workflow

```
┌────────────────────────────────────────────────────────────┐
│             LOCAL TESTING SEQUENCE                         │
└────────────────────────────────────────────────────────────┘

1. Start Backend
   npm run dev
   └─ Server listening on :5000

2. Start Stripe CLI
   stripe listen --forward-to localhost:5000/api/payment/stripe/webhook
   └─ Webhooks forwarded to local backend

3. Test Customer Creation
   curl -X POST http://localhost:5000/api/payment/stripe/create-customer \
     -d '{"email":"test@example.com"}'
   └─ Get customerId from response

4. Test Payment Intent
   curl -X POST http://localhost:5000/api/payment/stripe/create-intent \
     -d '{customerId:"cus_xxx", amount: 9.99}'
   └─ Get clientSecret from response

5. Test Subscription
   curl -X POST http://localhost:5000/api/payment/stripe/create-subscription \
     -d '{customerId:"cus_xxx", priceId:"price_xxx"}'
   └─ Get subscriptionId from response

6. Trigger Webhook
   stripe trigger payment_intent.succeeded
   ├─ Webhook received at backend
   ├─ Signature verified
   ├─ Event processed
   └─ Database updated

7. Test Webhook Handler
   stripe logs tail
   └─ View all webhook events

8. Run Test Suite
   npm test -- stripe-subscriptions.test.js
   └─ All 40+ tests pass

9. Check Database
   mongo ecommerce-marketplace
   db.subscriptions.findOne({subscriptionId:"sub_xxx"})
   └─ Verify subscription record created

10. Test Cancellation
    curl -X POST http://localhost:5000/api/payment/stripe/cancel-subscription \
      -d '{"subscriptionId":"sub_xxx"}'
    └─ Subscription marked as canceled
```

---

## 🚀 Production Deployment Flow

```
┌────────────────────────────────────────────────────────────┐
│             PRODUCTION DEPLOYMENT                          │
└────────────────────────────────────────────────────────────┘

1. Prepare
   ├─ Switch to live Stripe keys
   ├─ Update API URLs
   ├─ Enable HTTPS
   ├─ Configure CORS
   ├─ Set up backups
   └─ Review security

2. Deploy Backend
   ├─ Heroku: git push heroku main
   ├─ AWS: Deploy to EC2
   ├─ DigitalOcean: Deploy via App Platform
   └─ Railway: railway up

3. Configure Production
   ├─ Set environment variables
   ├─ Create database backups
   ├─ Enable SSL/TLS
   └─ Configure monitoring

4. Test Production
   ├─ Create test customer
   ├─ Create test subscription
   ├─ Verify webhook endpoint
   └─ Check logs

5. Update Stripe Webhook
   ├─ Change endpoint to production URL
   ├─ Copy webhook signing secret
   ├─ Update STRIPE_WEBHOOK_SECRET env
   └─ Test webhook delivery

6. Deploy Frontend
   ├─ Build React Native app
   ├─ Update API URLs to production
   ├─ Update Stripe publishable key
   ├─ Submit to App Store / Google Play
   └─ Release to users

7. Monitor
   ├─ Watch error logs
   ├─ Monitor payment success rate
   ├─ Track webhook delivery
   ├─ Review Stripe dashboard
   └─ Set up alerts

8. Go Live
   ├─ Enable live charges
   ├─ Monitor first transactions
   ├─ Respond to customer issues
   └─ Track metrics
```

This comprehensive flow ensures a robust and secure integration! 🎉
