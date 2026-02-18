# Quick Reference Card - Stripe Subscriptions

## 🎯 Essential URLs and Keys

```
Dashboard:       https://dashboard.stripe.com
API Keys:        https://dashboard.stripe.com/apikeys
Webhooks:        https://dashboard.stripe.com/webhooks
Products:        https://dashboard.stripe.com/products
Customers:       https://dashboard.stripe.com/customers
Subscriptions:   https://dashboard.stripe.com/subscriptions
```

## 🔑 Environment Variables

```bash
# Core
STRIPE_PUBLIC_KEY=pk_test_your_key
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_test_your_secret

# For production, replace 'test' with 'live'
STRIPE_PUBLIC_KEY=pk_live_your_key
STRIPE_SECRET_KEY=sk_live_your_key
STRIPE_WEBHOOK_SECRET=whsec_live_your_secret
```

## 📡 API Endpoints

```javascript
// Create Customer
POST /api/payment/stripe/create-customer
{ email, name?, metadata? }

// Create Payment Intent
POST /api/payment/stripe/create-intent
{ amount, currency?, customerId, description?, metadata? }

// Create Subscription
POST /api/payment/stripe/create-subscription
{ customerId, priceId, paymentMethodId?, metadata? }

// Get Subscription
GET /api/payment/stripe/subscription/:subscriptionId

// Update Subscription
PUT /api/payment/stripe/subscription/:subscriptionId
{ items?, metadata? }

// Cancel Subscription
POST /api/payment/stripe/cancel-subscription
{ subscriptionId, immediate? }

// List Subscriptions
GET /api/payment/stripe/customer/:customerId/subscriptions

// Webhook
POST /api/payment/stripe/webhook
(Stripe event payload)
```

## 🧪 Test Cards

| Card | Type | Status | CVV |
|------|------|--------|-----|
| 4242 4242 4242 4242 | Visa | Success | Any |
| 4000 0000 0000 9995 | Visa | Decline | Any |
| 5555 5555 5555 4444 | MC | Success | Any |
| 3782 822463 10005 | Amex | Success | Any |

**Expiry**: Any future date (e.g., 12/25)
**CVV**: Any 3-4 digits

## 📋 Webhook Events

```javascript
payment_intent.succeeded          // Payment processed
payment_intent.payment_failed     // Payment failed
customer.subscription.created     // Subscription started
customer.subscription.updated     // Subscription modified
customer.subscription.deleted     // Subscription cancelled
invoice.payment_succeeded         // Invoice paid
invoice.payment_failed            // Invoice payment failed
```

## 🚀 Testing Flow

```bash
# 1. Create customer
POST /api/payment/stripe/create-customer
→ Returns: customerId

# 2. Create payment intent (optional)
POST /api/payment/stripe/create-intent
→ Returns: clientSecret, intentId

# 3. Create subscription
POST /api/payment/stripe/create-subscription
→ Returns: subscriptionId, status

# 4. Get subscription details
GET /api/payment/stripe/subscription/{subscriptionId}
→ Returns: subscription data

# 5. Cancel subscription
POST /api/payment/stripe/cancel-subscription
→ Returns: cancelled subscription
```

## 💾 MongoDB Collections

```javascript
// Users
db.users.insertOne({
  _id: ObjectId,
  email: "user@example.com",
  stripeCustomerId: "cus_xxxxx",
  subscriptions: ["sub_xxxxx"],
  createdAt: Date
})

// Subscriptions
db.subscriptions.insertOne({
  _id: ObjectId,
  subscriptionId: "sub_xxxxx",
  customerId: "cus_xxxxx",
  priceId: "price_xxxxx",
  status: "active",
  currentPeriodEnd: Date,
  metadata: {},
  createdAt: Date
})

// Orders
db.orders.insertOne({
  _id: ObjectId,
  customerId: "cus_xxxxx",
  subscriptionId: "sub_xxxxx",
  amount: 9.99,
  status: "paid",
  stripePaymentIntentId: "pi_xxxxx",
  createdAt: Date
})
```

## 🔐 Security Checklist

```javascript
✓ Never commit .env file
✓ Use environment variables for secrets
✓ Validate all input data
✓ Use HTTPS in production
✓ Set up rate limiting
✓ Enable CORS for specific domains
✓ Use strong JWT secrets (32+ chars)
✓ Implement request signing for webhooks
✓ Keep dependencies updated
✓ Monitor logs for errors
```

## 🛠️ Common Commands

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run with watch
npm test -- --watch

# Start development server
npm run dev

# Start production server
npm start

# Check for security vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Update stripe package
npm install stripe@latest
```

## 📞 Stripe CLI Commands

```bash
# Install
# https://stripe.com/docs/stripe-cli

# Login
stripe login

# Listen for webhooks
stripe listen --forward-to localhost:5000/api/payment/stripe/webhook

# Trigger test event
stripe trigger payment_intent.succeeded

# View events
stripe logs tail

# Get API key
stripe api_keys list

# Create test customer
stripe customers create --email test@example.com
```

## 🔄 Response Format

### Success Response
```json
{
  "success": true,
  "customerId": "cus_xxxxx",
  "message": "Customer created successfully"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Failed to create customer",
  "error": "Card declined"
}
```

## 🌐 Frontend Integration (React Native)

```javascript
import { useStripe } from '@react-native-stripe-sdk/stripe-react-native';

const { createPaymentMethod } = useStripe();

// Create payment method
const { paymentMethod, error } = await createPaymentMethod({
  type: 'Card'
});

// Send to backend
fetch('/api/payment/stripe/create-subscription', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customerId: 'cus_xxxxx',
    priceId: 'price_xxxxx',
    paymentMethodId: paymentMethod.id
  })
});
```

## 🐛 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| Invalid API Key | Check STRIPE_SECRET_KEY in .env |
| Webhook fails | Verify STRIPE_WEBHOOK_SECRET |
| Card declined | Use test card 4242 4242 4242 4242 |
| Customer not found | Verify customerId format (cus_*) |
| Price not found | Check priceId exists in Stripe Dashboard |

## 📚 Documentation Files

```
STRIPE_SUBSCRIPTIONS_GUIDE.md
  → Complete API documentation
  → Stripe setup instructions
  → Webhook configuration

SETUP_AND_DEPLOYMENT_GUIDE.md
  → Local development setup
  → Database configuration
  → Deployment to Heroku, AWS, etc.
  → Production checklist

REACT_NATIVE_STRIPE_EXAMPLES.js
  → Ready-to-use React Native components
  → Integration examples
  → Styling reference

tests/stripe-subscriptions.test.js
  → Complete test suite
  → 40+ test cases
  → Integration workflow tests
```

## ⏱️ Typical Response Times

- Create Customer: ~200ms
- Create Subscription: ~500ms
- Get Subscription: ~150ms
- Cancel Subscription: ~300ms
- Webhook Processing: ~1s

## 💰 Stripe Pricing (Production)

- **Transactions**: 2.9% + $0.30 per successful charge
- **Subscriptions**: Same as transactions
- **Failed Payment Retry**: $0.15 per attempt
- **Payout**: Free
- **Disputes**: $15 per dispute

## 🔗 Useful Links

```
Stripe Documentation:
https://stripe.com/docs

Stripe Testing:
https://stripe.com/docs/testing

API Reference:
https://stripe.com/docs/api

Webhooks:
https://stripe.com/docs/webhooks

React Native Integration:
https://github.com/stripe/stripe-react-native

Status Page:
https://status.stripe.com
```

---

## Quick Setup (5 minutes)

1. **Get Keys**
   ```
   1. Go to stripe.com
   2. Create account
   3. Developers → API Keys
   4. Copy pk_test_* and sk_test_*
   ```

2. **Configure Backend**
   ```
   cp .env.example .env
   # Edit .env with your keys
   npm install
   npm run dev
   ```

3. **Test Endpoint**
   ```
   curl -X POST http://localhost:5000/api/payment/stripe/create-customer \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com"}'
   ```

4. **Test Webhook**
   ```
   stripe listen --forward-to localhost:5000/api/payment/stripe/webhook
   stripe trigger payment_intent.succeeded
   ```

5. **You're Ready!**
   Start integrating with React Native frontend

---

**For more details, see the full documentation files listed above.**
