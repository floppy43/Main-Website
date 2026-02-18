# Complete Setup and Deployment Guide for Stripe Subscriptions

## Table of Contents
1. [Local Development Setup](#local-development-setup)
2. [Stripe Configuration](#stripe-configuration)
3. [Environment Variables](#environment-variables)
4. [Database Setup](#database-setup)
5. [Backend Deployment](#backend-deployment)
6. [Frontend (React Native) Setup](#frontend-react-native-setup)
7. [Testing in Development](#testing-in-development)
8. [Production Deployment](#production-deployment)
9. [Monitoring and Maintenance](#monitoring-and-maintenance)
10. [Troubleshooting](#troubleshooting)

---

## Local Development Setup

### Prerequisites
- Node.js 14+ and npm 6+
- MongoDB (local or Atlas)
- Stripe account with test keys
- Git
- Postman or similar API testing tool (optional)

### Step 1: Clone and Install Dependencies

```bash
# Clone your project
cd c:\Users\HP\OneDrive\Desktop\num.1

# Install backend dependencies
npm install

# Verify installation
npm list | head -20
```

### Step 2: Create Local `.env` File

```bash
# Copy the example file
cp .env.example .env

# Edit .env with your local settings
```

Edit `.env` with:
```bash
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ecommerce-marketplace
JWT_SECRET=your-dev-secret-key-change-in-production
STRIPE_PUBLIC_KEY=pk_test_your_key
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_test_your_webhook_secret
PAYPAL_MODE=sandbox
PAYPAL_CLIENT_ID=your_sandbox_client_id
PAYPAL_CLIENT_SECRET=your_sandbox_secret
APP_URL=http://localhost:5000
COMMISSION_RATE=0.10
```

### Step 3: Start MongoDB Locally

```bash
# Windows (if MongoDB is installed locally)
mongod

# Or use MongoDB Atlas connection string in MONGODB_URI
```

### Step 4: Run Backend Server

```bash
# Start development server with auto-reload
npm run dev

# Or for production build
npm start

# You should see:
# Server running on port 5000
# Database connected successfully
```

---

## Stripe Configuration

### Step 1: Create Stripe Account

1. Go to [stripe.com](https://stripe.com) and sign up
2. Complete email verification
3. Complete identity verification
4. Go to [Stripe Dashboard](https://dashboard.stripe.com)

### Step 2: Get API Keys

1. Click **Developers** → **API Keys**
2. You should see:
   - **Publishable Key** (pk_test_...)
   - **Secret Key** (sk_test_...)

```bash
# Copy to your .env file
STRIPE_PUBLIC_KEY=pk_test_your_actual_key_here
STRIPE_SECRET_KEY=sk_test_your_actual_key_here
```

### Step 3: Create Test Products and Prices

For subscriptions, you need products and prices:

1. Go to **Products** → **+ Add Product**
2. Fill in:
   - **Product name**: "Premium Subscription"
   - **Description**: "Access to all premium features"
   - **Type**: Standard product
3. Click **Add product**

4. In the product, click **Add pricing**
5. Select **Recurring** billing
6. Set:
   - **Billing period**: Monthly
   - **Price**: 9.99 USD
   - **Billing cycle**: Monthly

7. **Copy the Price ID** (price_xxxxx) - save this!

**Common price IDs for testing:**
```
price_monthly_basic = Monthly Premium (9.99)
price_monthly_pro = Monthly Pro (19.99)
price_annual_premium = Annual Premium (99.99)
```

### Step 4: Set Up Webhook Signing Secret

For local testing with webhooks:

1. Go to **Developers** → **Webhooks**
2. Click **+ Add endpoint**
3. Enter: `http://localhost:5000/api/payment/stripe/webhook`
4. Select events:
   - payment_intent.succeeded
   - customer.subscription.created
   - customer.subscription.updated
   - customer.subscription.deleted
   - invoice.payment_succeeded

5. Click **Add endpoint**
6. Copy the **Signing Secret** (whsec_...)
7. Add to `.env`:
   ```bash
   STRIPE_WEBHOOK_SECRET=whsec_your_actual_secret
   ```

---

## Environment Variables

### Development `.env`

```bash
# ===== SERVER =====
PORT=5000
NODE_ENV=development

# ===== DATABASE =====
MONGODB_URI=mongodb://localhost:27017/ecommerce-marketplace

# ===== JWT =====
JWT_SECRET=dev-secret-key-min-32-chars-long

# ===== STRIPE =====
STRIPE_PUBLIC_KEY=pk_test_your_key
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_test_your_webhook_secret

# ===== PAYPAL =====
PAYPAL_MODE=sandbox
PAYPAL_CLIENT_ID=your_sandbox_client_id
PAYPAL_CLIENT_SECRET=your_sandbox_client_secret

# ===== APPLICATION =====
APP_URL=http://localhost:5000

# ===== OPTIONAL =====
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# ===== BUSINESS =====
COMMISSION_RATE=0.10
```

### Production `.env`

```bash
# ===== SERVER =====
PORT=5000
NODE_ENV=production

# ===== DATABASE =====
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/ecommerce

# ===== JWT =====
JWT_SECRET=your-very-long-production-secret-min-32-chars

# ===== STRIPE =====
STRIPE_PUBLIC_KEY=pk_live_your_live_key
STRIPE_SECRET_KEY=sk_live_your_live_key
STRIPE_WEBHOOK_SECRET=whsec_live_your_webhook_secret

# ===== PAYPAL =====
PAYPAL_MODE=live
PAYPAL_CLIENT_ID=your_live_client_id
PAYPAL_CLIENT_SECRET=your_live_client_secret

# ===== APPLICATION =====
APP_URL=https://your-domain.com

# ===== SENDGRID (for emails) =====
SENDGRID_API_KEY=your_sendgrid_key
SENDGRID_FROM_EMAIL=noreply@your-domain.com
```

---

## Database Setup

### MongoDB Atlas (Cloud)

1. Go to [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Create account and sign in
3. Click **Create** → **Create a project**
4. Create cluster:
   - Provider: AWS
   - Region: Your region
   - Tier: M0 (free)
   - Name: ecommerce-marketplace
5. Create database user:
   - Username: your_username
   - Password: strong_password
6. Add IP address:
   - Click **Network Access**
   - Click **Add IP Address**
   - Choose **Allow Access from Anywhere** (for dev)
7. Get connection string:
   - Click **Connect**
   - Choose **Connect your application**
   - Copy connection string
   - Replace `<user>`, `<password>`, `<cluster>`

```bash
# Your .env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/ecommerce-marketplace
```

### MongoDB Local

```bash
# Install MongoDB Community
# https://docs.mongodb.com/manual/installation/

# Start MongoDB
mongod

# Your .env
MONGODB_URI=mongodb://localhost:27017/ecommerce-marketplace
```

---

## Backend Deployment

### Option 1: Heroku

```bash
# Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set PORT=5000
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=mongodb+srv://...
heroku config:set JWT_SECRET=your-production-secret
heroku config:set STRIPE_PUBLIC_KEY=pk_live_...
heroku config:set STRIPE_SECRET_KEY=sk_live_...
heroku config:set STRIPE_WEBHOOK_SECRET=whsec_live_...

# Deploy
git push heroku main

# View logs
heroku logs --tail

# App URL
# https://your-app-name.herokuapp.com
```

### Option 2: AWS EC2

```bash
# 1. Create EC2 instance
# 2. Install Node.js and npm
# 3. Clone repo
# 4. Install dependencies
# 5. Create .env file
# 6. Install PM2 for process management
npm install -g pm2

# Start application
pm2 start "npm start" --name ecommerce-api

# Configure to auto-start
pm2 startup
pm2 save

# Set up reverse proxy with Nginx
# Forward requests from :80 to :5000
```

### Option 3: DigitalOcean App Platform

```bash
# 1. Create DigitalOcean account
# 2. Create App on App Platform
# 3. Connect your GitHub repo
# 4. Set environment variables in dashboard
# 5. Deploy automatically on push to main
```

### Option 4: Railway.app

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Deploy
railway up

# Set variables
railway variable add MONGODB_URI mongodb+srv://...
railway variable add STRIPE_SECRET_KEY sk_live_...
# etc.
```

---

## Frontend (React Native) Setup

### Install Dependencies

```bash
# If using Expo
npm install @react-native-stripe-sdk/stripe-react-native expo-modules

# If using React Native CLI
npm install @react-native-stripe-sdk/stripe-react-native stripe react-native-screens react-native-safe-area-context
```

### Configure Stripe in React Native

```javascript
// In your main App.tsx or App.js
import { StripeProvider } from '@react-native-stripe-sdk/stripe-react-native';

export default function App() {
  return (
    <StripeProvider publishableKey="pk_test_your_key">
      {/* Your app screens */}
    </StripeProvider>
  );
}
```

### Update Backend URL

In all frontend API calls, update the base URL:

```javascript
// For development
const API_URL = 'http://localhost:5000/api/payment';

// For production
const API_URL = 'https://your-backend-domain.com/api/payment';
```

### Build for iOS

```bash
# Using Expo
expo build:ios

# Using React Native CLI
# See: https://reactnative.dev/docs/getting-started-intro
```

### Build for Android

```bash
# Using Expo
expo build:android

# Using React Native CLI
# See: https://reactnative.dev/docs/getting-started-intro
```

---

## Testing in Development

### Using Postman

1. Download [Postman](https://www.postman.com/downloads/)
2. Create new requests:

**Create Customer:**
```
POST http://localhost:5000/api/payment/stripe/create-customer
Content-Type: application/json

{
  "email": "test@example.com",
  "name": "Test User"
}
```

**Create Subscription:**
```
POST http://localhost:5000/api/payment/stripe/create-subscription
Content-Type: application/json

{
  "customerId": "cus_xxxxx",
  "priceId": "price_xxxxx"
}
```

### Using Stripe CLI

```bash
# Install Stripe CLI
# https://stripe.com/docs/stripe-cli

# Login
stripe login

# Listen to webhooks locally
stripe listen --forward-to localhost:5000/api/payment/stripe/webhook

# Trigger test events
stripe trigger payment_intent.succeeded
stripe trigger customer.subscription.created
stripe trigger customer.subscription.deleted

# View webhook events
stripe logs tail
```

### Run Test Suite

```bash
# Run all tests
npm test

# Run specific test file
npm test -- tests/stripe-subscriptions.test.js

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

### Test Subscription Flow

```bash
# 1. Create customer
curl -X POST http://localhost:5000/api/payment/stripe/create-customer \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test"}'

# 2. Create subscription with price_xxxxx
curl -X POST http://localhost:5000/api/payment/stripe/create-subscription \
  -H "Content-Type: application/json" \
  -d '{"customerId":"cus_xxxxx","priceId":"price_xxxxx"}'

# 3. Get subscription details
curl http://localhost:5000/api/payment/stripe/subscription/sub_xxxxx

# 4. Cancel subscription
curl -X POST http://localhost:5000/api/payment/stripe/cancel-subscription \
  -H "Content-Type: application/json" \
  -d '{"subscriptionId":"sub_xxxxx"}'
```

---

## Production Deployment

### Pre-Deployment Checklist

- [ ] Switch to live Stripe keys
- [ ] Update all API URLs to production domain
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure CORS for frontend domain
- [ ] Set up database backups
- [ ] Enable database encryption
- [ ] Configure monitoring and logging
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Test all payment flows with test transactions
- [ ] Configure email notifications
- [ ] Set up automated scaling if needed
- [ ] Review security policies
- [ ] Document API changes
- [ ] Plan disaster recovery

### Live Stripe Setup

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Click your account icon → **Activate your account**
3. Complete business verification
4. Go to **Developers** → **API Keys**
5. Switch to live keys (toggle "View test data" OFF)
6. Copy live keys:
   - `pk_live_xxxxx` (Publishable)
   - `sk_live_xxxxx` (Secret)
7. Create live products and prices
8. Set up live webhook endpoint
9. Copy live webhook signing secret

### Update Production `.env`

```bash
STRIPE_PUBLIC_KEY=pk_live_xxxxx
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_live_xxxxx
NODE_ENV=production
APP_URL=https://your-production-domain.com
```

### Enable HTTPS

```bash
# Using Let's Encrypt (free)
# On your server:
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d your-domain.com
```

### Configure Firewall

```bash
# Allow only necessary ports
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw allow 22/tcp   # SSH
sudo ufw enable
```

---

## Monitoring and Maintenance

### Set Up Monitoring

```bash
# Monitor with PM2 Plus
pm2 plus

# Monitor with New Relic
npm install newrelic
# Add to top of main file: require('newrelic');
```

### Database Backups

```bash
# MongoDB Atlas does automatic daily backups

# Manual backup
mongodump --uri="mongodb+srv://user:password@cluster.mongodb.net/ecommerce" --out ./backups

# Restore
mongorestore ./backups
```

### View Logs

```bash
# Heroku
heroku logs --tail

# PM2
pm2 logs

# SSH to server and view
tail -f /var/log/app.log
```

### Performance Monitoring

1. Set up [New Relic](https://newrelic.com)
2. Set up [Sentry](https://sentry.io) for error tracking
3. Monitor Stripe dashboard for payment issues
4. Set up uptime monitoring (StatusCake, Uptime Robot)

---

## Troubleshooting

### Backend Won't Start

```bash
# Check if port is in use
lsof -i :5000

# Check logs
npm start 2>&1 | tail -50

# Test database connection
node -e "const mongoose = require('mongoose'); mongoose.connect(process.env.MONGODB_URI).then(() => console.log('Connected')).catch(err => console.error(err))"
```

### Stripe Errors

| Error | Solution |
|-------|----------|
| Invalid API Key | Verify STRIPE_SECRET_KEY in .env |
| Webhook signature failed | Verify STRIPE_WEBHOOK_SECRET is correct |
| Rate limited | Wait or upgrade Stripe account |
| Card declined | Use valid test card (4242 4242 4242 4242) |

### Payment Intent Fails

```bash
# Check payment intent details
curl https://api.stripe.com/v1/payment_intents/pi_xxxxx \
  -u sk_test_your_key:

# Common issues:
# - Amount in wrong currency
# - Invalid customer ID
# - Card expired or declined
# - Insufficient funds (test cards)
```

### Webhook Not Receiving Events

1. Check webhook endpoint URL is correct
2. Verify STRIPE_WEBHOOK_SECRET is correct
3. Use Stripe CLI to test: `stripe trigger payment_intent.succeeded`
4. Check application logs for errors
5. Verify endpoint returns 200 status code

### Database Connection Issues

```bash
# Test MongoDB connection
mongo "mongodb+srv://user:password@cluster.mongodb.net/test"

# Check IP whitelist in MongoDB Atlas
# Add your server IP to Network Access
```

---

## Security Best Practices

1. **Never commit `.env` file** - Always use `.gitignore`
2. **Use environment variables** - Never hardcode secrets
3. **Enable HTTPS** - Use SSL/TLS certificates
4. **Rate limiting** - Protect against brute force
5. **CORS configuration** - Restrict to known domains
6. **Input validation** - Validate all API inputs
7. **SQL injection prevention** - Use parameterized queries
8. **Keep dependencies updated** - Run `npm audit fix`
9. **Monitor logs** - Watch for suspicious activity
10. **Regular backups** - Backup database regularly

---

## Support and Resources

- **Stripe Docs**: https://stripe.com/docs
- **Node.js Docs**: https://nodejs.org/docs/
- **MongoDB Docs**: https://docs.mongodb.com/
- **React Native Docs**: https://reactnative.dev/docs/
- **Express.js**: https://expressjs.com/
- **Status Pages**:
  - Stripe: https://status.stripe.com
  - MongoDB: https://status.mongodb.com
  - Your hosting platform status

---

Need help? Check the [STRIPE_SUBSCRIPTIONS_GUIDE.md](./STRIPE_SUBSCRIPTIONS_GUIDE.md) for API documentation.
