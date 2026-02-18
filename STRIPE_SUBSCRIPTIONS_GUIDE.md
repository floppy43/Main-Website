# Stripe Subscriptions Integration Guide

This guide explains how to set up and use Stripe subscriptions in your e-commerce marketplace with React Native frontend and Express backend.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Backend Setup](#backend-setup)
3. [API Endpoints](#api-endpoints)
4. [Frontend Integration](#frontend-integration)
5. [Webhook Configuration](#webhook-configuration)
6. [Testing](#testing)
7. [Production Checklist](#production-checklist)

---

## Prerequisites

### Stripe Account Setup
1. Create a [Stripe account](https://stripe.com)
2. Get your API keys from the [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
   - **Publishable Key** (pk_test_*)
   - **Secret Key** (sk_test_*)
   - **Webhook Signing Secret** (whsec_*)

### Create Products and Prices in Stripe Dashboard

For subscriptions, you must create products and prices in the Stripe Dashboard:

1. Go to **Products** section
2. Click **+ Add product**
3. Fill in details:
   - Name: "Premium Subscription" (or your product name)
   - Description: "Access to premium features"
   - Type: Standard product
4. Click **Add pricing** and select **Recurring**
5. Fill in pricing:
   - Billing period: Monthly/Yearly
   - Price: Amount in cents (e.g., 9.99 = 999)
   - Currency: USD (or your currency)
6. Copy the **Price ID** (price_*) - you'll use this in API calls

### Environment Variables

Add to your `.env` file:

```bash
STRIPE_PUBLIC_KEY=pk_test_your_key
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

---

## Backend Setup

### New Subscription Endpoints

Your backend now includes the following subscription endpoints:

#### 1. Create Customer
```
POST /api/payment/stripe/create-customer
```

**Request:**
```json
{
  "email": "customer@example.com",
  "name": "John Doe",
  "metadata": {
    "userId": "user123",
    "sellerId": "seller456"
  }
}
```

**Response:**
```json
{
  "success": true,
  "customerId": "cus_xxxxx",
  "email": "customer@example.com",
  "message": "Customer created successfully"
}
```

#### 2. Create Payment Intent
```
POST /api/payment/stripe/create-intent
```

**Request:**
```json
{
  "amount": 9.99,
  "currency": "usd",
  "customerId": "cus_xxxxx",
  "description": "Premium subscription payment",
  "metadata": {
    "orderId": "order123"
  }
}
```

**Response:**
```json
{
  "success": true,
  "clientSecret": "pi_xxxxx_secret_xxxxx",
  "intentId": "pi_xxxxx",
  "customerId": "cus_xxxxx"
}
```

#### 3. Create Subscription
```
POST /api/payment/stripe/create-subscription
```

**Request:**
```json
{
  "customerId": "cus_xxxxx",
  "priceId": "price_xxxxx",
  "paymentMethodId": "pm_xxxxx",
  "metadata": {
    "sellerId": "seller456",
    "plan": "premium"
  }
}
```

**Response:**
```json
{
  "success": true,
  "subscriptionId": "sub_xxxxx",
  "status": "active",
  "currentPeriodStart": 1234567890,
  "currentPeriodEnd": 1234654290,
  "metadata": {
    "sellerId": "seller456",
    "plan": "premium"
  },
  "message": "Subscription created successfully"
}
```

#### 4. Get Subscription Details
```
GET /api/payment/stripe/subscription/:subscriptionId
```

**Response:**
```json
{
  "success": true,
  "subscriptionId": "sub_xxxxx",
  "status": "active",
  "customerId": "cus_xxxxx",
  "currentPeriodStart": 1234567890,
  "currentPeriodEnd": 1234654290,
  "items": [...],
  "latestInvoice": {...},
  "metadata": {}
}
```

#### 5. Update Subscription
```
PUT /api/payment/stripe/subscription/:subscriptionId
```

**Request:**
```json
{
  "items": [
    {
      "id": "si_xxxxx",
      "price": "price_new_xxxxx"
    }
  ],
  "metadata": {
    "plan": "premium_plus"
  }
}
```

#### 6. Cancel Subscription
```
POST /api/payment/stripe/cancel-subscription
```

**Request:**
```json
{
  "subscriptionId": "sub_xxxxx",
  "immediate": true
}
```

**Response:**
```json
{
  "success": true,
  "subscriptionId": "sub_xxxxx",
  "status": "canceled",
  "canceledAt": 1234567890,
  "message": "Subscription cancelled successfully"
}
```

#### 7. List Customer Subscriptions
```
GET /api/payment/stripe/customer/:customerId/subscriptions
```

**Response:**
```json
{
  "success": true,
  "subscriptions": [...],
  "count": 2
}
```

---

## API Endpoints Summary

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/payment/stripe/create-customer` | Create a new customer |
| POST | `/api/payment/stripe/create-intent` | Create payment intent for one-time payment |
| POST | `/api/payment/stripe/create-subscription` | Create a new subscription |
| GET | `/api/payment/stripe/subscription/:id` | Get subscription details |
| PUT | `/api/payment/stripe/subscription/:id` | Update subscription |
| POST | `/api/payment/stripe/cancel-subscription` | Cancel subscription |
| GET | `/api/payment/stripe/customer/:id/subscriptions` | List all customer subscriptions |
| POST | `/api/payment/stripe/webhook` | Webhook endpoint for Stripe events |

---

## Frontend Integration

### React Native Setup

Install required packages:
```bash
npm install @react-native-stripe-sdk/stripe-react-native stripe
```

### Payment Flow Example

```javascript
import { useStripe } from '@react-native-stripe-sdk/stripe-react-native';

const CheckoutScreen = () => {
  const stripe = useStripe();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  // Step 1: Create Customer
  const createCustomer = async () => {
    try {
      const response = await fetch('http://your-backend.com/api/payment/stripe/create-customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          name: 'Customer Name',
          metadata: { userId: 'user123' }
        })
      });

      const data = await response.json();
      return data.customerId;
    } catch (error) {
      console.error('Customer creation failed:', error);
    }
  };

  // Step 2: Create Payment Method
  const createPaymentMethod = async () => {
    try {
      const { paymentMethod, error } = await stripe.createPaymentMethod({
        type: 'Card',
        // Card details from payment sheet
      });

      if (error) {
        console.error('Error creating payment method:', error);
        return null;
      }

      return paymentMethod?.id;
    } catch (error) {
      console.error('Payment method creation failed:', error);
    }
  };

  // Step 3: Create Subscription
  const createSubscription = async () => {
    setLoading(true);
    try {
      const customerId = await createCustomer();
      const paymentMethodId = await createPaymentMethod();

      const response = await fetch('http://your-backend.com/api/payment/stripe/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: customerId,
          priceId: 'price_xxxxx', // From Stripe Dashboard
          paymentMethodId: paymentMethodId,
          metadata: { plan: 'premium' }
        })
      });

      const data = await response.json();
      if (data.success) {
        Alert.alert('Success', 'Subscription created successfully!');
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      console.error('Subscription creation failed:', error);
      Alert.alert('Error', 'Failed to create subscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Enter email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
      />
      <TouchableOpacity onPress={createSubscription} disabled={loading}>
        <Text style={styles.button}>
          {loading ? 'Processing...' : 'Subscribe Now'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};
```

### Using Payment Sheet

For a better user experience, use Stripe's Payment Sheet:

```javascript
import { useStripe, CardField, StripeProvider } from '@react-native-stripe-sdk/stripe-react-native';

const PaymentSheetExample = () => {
  const stripe = useStripe();
  const [cardDetails, setCardDetails] = useState(null);

  const handlePayment = async () => {
    if (!cardDetails?.complete) {
      Alert.alert('Incomplete card details');
      return;
    }

    try {
      // Create payment method from card details
      const { paymentMethod, error } = await stripe.createPaymentMethod({
        type: 'Card',
      });

      if (error) {
        Alert.alert('Error', error.message);
        return;
      }

      // Now use paymentMethod.id with your backend
      const customerId = await createCustomer();

      const response = await fetch('http://your-backend.com/api/payment/stripe/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: customerId,
          priceId: 'price_xxxxx',
          paymentMethodId: paymentMethod.id
        })
      });

      const result = await response.json();
      if (result.success) {
        Alert.alert('Success', 'Subscription activated!');
      }
    } catch (error) {
      console.error('Payment failed:', error);
      Alert.alert('Error', 'Payment processing failed');
    }
  };

  return (
    <StripeProvider publishableKey="pk_test_your_key">
      <View style={styles.container}>
        <CardField
          postalCodeEnabled={true}
          onCardChange={setCardDetails}
          style={{ height: 50, marginVertical: 30 }}
        />
        <TouchableOpacity onPress={handlePayment}>
          <Text style={styles.button}>Complete Subscription</Text>
        </TouchableOpacity>
      </View>
    </StripeProvider>
  );
};
```

---

## Webhook Configuration

### What Webhooks Do

Webhooks notify your backend about Stripe events (subscriptions created, payments succeeded, etc.).

### Set Up Webhook in Stripe Dashboard

1. Go to **Developers** → **Webhooks**
2. Click **+ Add endpoint**
3. Enter endpoint URL: `https://your-backend.com/api/payment/stripe/webhook`
4. Select events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Click **Add endpoint**
6. Copy the **Signing Secret** and add to `.env`:
   ```bash
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   ```

### Webhook Handler

Your backend webhook handler processes these events:

```javascript
// POST /api/payment/stripe/webhook

// Handles events like:
// - payment_intent.succeeded: Update order to "paid"
// - customer.subscription.created: Log subscription creation
// - customer.subscription.deleted: Handle cancellation
// - invoice.payment_failed: Handle payment failures
```

### Example: Updating Your Order System

In your webhook handler, you can update orders based on events:

```javascript
case 'payment_intent.succeeded':
  const paymentIntent = event.data.object;
  const orderId = paymentIntent.metadata.orderId;
  
  // Update order in your database
  await Order.findByIdAndUpdate(orderId, {
    status: 'paid',
    paidAt: new Date(),
    stripePaymentIntentId: paymentIntent.id
  });
  break;
```

---

## Testing

### Test Cards

Use these Stripe test card numbers:

| Card Number | Use Case |
|------------|----------|
| 4242 4242 4242 4242 | Successful payment |
| 4000 0000 0000 9995 | Failed payment |
| 4000 0025 0000 3155 | 3D Secure required |
| 5555 5555 5555 4444 | Mastercard test |

**Expiry:** Any future date
**CVC:** Any 3 digits

### Test Flow

1. Create a customer
2. Create a payment method with test card
3. Create a subscription
4. Check Stripe Dashboard for confirmation
5. Test cancellation
6. Monitor webhook events

### Using Stripe CLI for Webhook Testing

```bash
# Install Stripe CLI
# https://stripe.com/docs/stripe-cli

# Login to your account
stripe login

# Forward webhook events to your local backend
stripe listen --forward-to localhost:5000/api/payment/stripe/webhook

# In another terminal, trigger test events
stripe trigger payment_intent.succeeded
stripe trigger customer.subscription.created
```

---

## Production Checklist

- [ ] Replace test keys with live Stripe keys
- [ ] Update API URLs from localhost to production domain
- [ ] Configure HTTPS for all endpoints
- [ ] Set up webhook signing secret in production
- [ ] Enable CORS for your frontend domain
- [ ] Add rate limiting to payment endpoints
- [ ] Implement PCI compliance (don't store card data)
- [ ] Set up error logging and monitoring
- [ ] Test all payment flows with real transactions
- [ ] Configure email notifications for order/subscription events
- [ ] Set up automated backups for payment records
- [ ] Document API keys and secrets management
- [ ] Configure firewall rules for webhook endpoints
- [ ] Set up monitoring/alerts for failed payments

---

## Troubleshooting

### "Invalid API Key"
- Verify your STRIPE_SECRET_KEY in `.env`
- Ensure you're using the Secret Key, not the Publishable Key

### "Webhook signature verification failed"
- Confirm STRIPE_WEBHOOK_SECRET is correct
- Ensure raw request body is used (not parsed JSON)
- Check webhook endpoint URL matches Stripe Dashboard

### "Customer not found"
- Verify customerId exists and is correct
- Check customer was created before subscription

### "Invalid price ID"
- Confirm priceId exists in Stripe Dashboard
- Verify it's a recurring (subscription) price, not one-time
- Check correct Stripe account (test vs. live)

---

## Additional Resources

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe Subscriptions Guide](https://stripe.com/docs/billing/subscriptions/overview)
- [React Native Stripe SDK](https://github.com/stripe/stripe-react-native)
- [Stripe Testing Guide](https://stripe.com/docs/testing)
- [Webhook Events Reference](https://stripe.com/docs/api/events/types)

---

## Support

For issues or questions:
1. Check the [Stripe status page](https://status.stripe.com)
2. Review [API documentation](https://stripe.com/docs/api)
3. Check [Stack Overflow](https://stackoverflow.com/questions/tagged/stripe)
4. Contact [Stripe Support](https://support.stripe.com)
