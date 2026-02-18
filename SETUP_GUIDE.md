# Complete Setup and Development Guide

## Prerequisites

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (v8 or higher) - Comes with Node.js
- **MongoDB** (Local or Atlas Cloud) - [MongoDB Community Edition](https://www.mongodb.com/try/download/community) or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **Git** - [Download](https://git-scm.com/)

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages:

- Express.js (web framework)
- MongoDB/Mongoose (database)
- Stripe & PayPal (payment processors)
- i18next (internationalization)
- JWT (authentication)
- Cloudinary (image hosting)
- And more...

## Step 2: Configure Environment Variables

1. Copy the example environment file:

```bash
cp .env.example .env
```

2. Edit `.env` and update with your credentials:

### Required API Keys

**Stripe** (for payments):

- `STRIPE_PUBLIC_KEY` - Get from [Stripe Dashboard](https://dashboard.stripe.com/)
- `STRIPE_SECRET_KEY` - Keep this secure!

**PayPal** (alternative payment):

- `PAYPAL_MODE` - Set to `sandbox` for testing or `production`
- `PAYPAL_CLIENT_ID` - Get from [PayPal Developer](https://developer.paypal.com/)
- `PAYPAL_CLIENT_SECRET` - Keep this secure!

**MongoDB** (database):

- `MONGODB_URI` - Connection string (e.g., `mongodb://localhost:27017/ecommerce-marketplace`)
  - Local: `mongodb://localhost:27017/ecommerce-marketplace`
  - Cloud (MongoDB Atlas): `mongodb+srv://user:password@cluster.mongodb.net/ecommerce-marketplace`

**JWT** (authentication):

- `JWT_SECRET` - Generate a random string (min 32 characters)
  - Example: `your-super-secure-secret-key-minimum-32-characters-long`

**Cloudinary** (image hosting):

- `CLOUDINARY_CLOUD_NAME` - Get from [Cloudinary Dashboard](https://cloudinary.com/console/)
- `CLOUDINARY_API_KEY` - Your API key
- `CLOUDINARY_API_SECRET` - Keep this secure!

**Application**:

- `PORT` - Server port (default: 5000)
- `NODE_ENV` - development | production
- `APP_URL` - Your application URL (http://localhost:5000 for local)
- `COMMISSION_RATE` - Commission percentage (0.10 = 10%)

## Step 3: Set Up MongoDB

### Option A: Local MongoDB (Recommended for Development)

**Windows:**

```bash
# If using Chocolatey
choco install mongodb-community

# Then start MongoDB service
net start MongoDB
```

**Mac:**

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**

```bash
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

Verify connection:

```bash
mongo
# or newer versions:
mongosh
```

### Option B: MongoDB Atlas (Cloud - Recommended for Production)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster
4. Get the connection string
5. Add it to your `.env` file as `MONGODB_URI`

## Step 4: Start Development Server

```bash
npm run dev
```

You should see:

```
E-commerce Marketplace Server running on port 5000
Database connected successfully
```

## Step 5: Test Server Status

```bash
# Using curl (Windows needs to install curl separately, or use PowerShell)
curl http://localhost:5000/health

# Expected response:
# {"status":"Server is running","timestamp":"2026-02-03T..."}
```

## API Testing Tools

### Option 1: Postman (GUI)

1. Download [Postman](https://www.postman.com/downloads/)
2. Import API collection (see API_DOCUMENTATION.md)
3. Start testing endpoints

### Option 2: Thunder Client (VS Code)

1. Install Thunder Client extension in VS Code
2. Create requests with REST client interface

### Option 3: cURL (Command Line)

```bash
curl -X GET http://localhost:5000/health
curl -X POST http://localhost:5000/api/language/set -H "Content-Type: application/json" -d "{\"language\":\"en\"}"
```

## Project Structure

```
ecommerce-marketplace/
├── SYS/                          # Main system files
│   ├── Mainsystem software.js    # Express server entry point
│   ├── config.js                 # Utilities & config
│   └── Backend/
│       ├── Payment/              # Payment processing
│       │   ├── Payment.js
│       │   └── Payment authentication.js
│       ├── Order reciever/       # Order management
│       │   └── Order reciever.js
│       ├── Owner reciever/       # Earnings & shares
│       │   ├── Owner money reciever.js
│       │   └── Owner shares.js
│       └── Language support/     # Internationalization
│           └── Language support.js
├── locales/                      # Language files
│   ├── en/translation.json       # English
│   ├── es/translation.json       # Spanish
│   ├── fr/translation.json       # French
│   ├── de/translation.json       # German
│   └── pt/translation.json       # Portuguese
├── tests/                        # Test files
│   └── api.test.js              # API tests
├── models/                       # MongoDB models (To create)
│   ├── User.js
│   ├── Product.js
│   ├── Order.js
│   └── ...
├── .env                          # Environment variables (local)
├── .env.example                  # Environment template
├── package.json                  # Dependencies
└── README.md                     # Documentation
```

## Running Tests

```bash
npm test
```

This will run the Jest test suite covering:

- Health check endpoints
- Language management
- Order creation and management
- Payment processing
- Earnings calculation
- Share management
- Authentication

## Development Workflow

### 1. **Make Changes**

Edit files in the `SYS/Backend/` directory

### 2. **Restart Server**

The development server with `nodemon` will auto-restart on file changes

### 3. **Test Changes**

Use Postman, Thunder Client, or curl to test endpoints

### 4. **Check Logs**

View server logs in the terminal for errors and debugging

### 5. **Commit Code**

```bash
git add .
git commit -m "Description of changes"
git push
```

## Common Issues & Solutions

### Issue: "Cannot find module 'express'"

**Solution:**

```bash
npm install
```

### Issue: "MongoDB connection failed"

**Causes:**

- MongoDB service not running
- Wrong connection string in `.env`
- Wrong IP/port in connection string

**Solutions:**

```bash
# Check if MongoDB is running (Windows)
Get-Service MongoDB

# Start MongoDB (Windows)
net start MongoDB

# Check connection string in .env
# Local: mongodb://localhost:27017/ecommerce-marketplace
# Atlas: mongodb+srv://user:pass@cluster.mongodb.net/db-name
```

### Issue: "Port 5000 already in use"

**Solution:**

```bash
# Change PORT in .env to different value (e.g., 5001)
PORT=5001
```

### Issue: "API keys not working"

**Solutions:**

- Verify keys are correct in `.env`
- Check for typos or extra spaces
- Verify API keys are for the correct environment (test/live)
- Restart server after changing `.env`

### Issue: "CORS errors"

**Solution:** CORS is already enabled in the server. If you still see issues:

```javascript
// In Mainsystem software.js, update CORS configuration
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5000"],
    credentials: true,
  }),
);
```

## Database Models to Create

You need to create MongoDB models. Create a `models/` folder with these files:

### models/User.js

```javascript
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  userId: { type: String, unique: true, required: true },
  email: { type: String, unique: true, required: true },
  passwordHash: String,
  firstName: String,
  lastName: String,
  role: {
    type: String,
    enum: ["customer", "seller", "admin"],
    default: "customer",
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("User", userSchema);
```

### models/Product.js

```javascript
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  productId: { type: String, unique: true, required: true },
  sellerId: { type: String, required: true },
  name: String,
  description: String,
  price: Number,
  quantity: Number,
  images: [String],
  category: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Product", productSchema);
```

### models/Order.js

```javascript
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true, required: true },
  customerId: String,
  items: [
    {
      productId: String,
      sellerId: String,
      quantity: Number,
      price: Number,
    },
  ],
  totalAmount: Number,
  status: { type: String, default: "pending" },
  paymentMethod: String,
  shippingAddress: {
    street: String,
    city: String,
    zip: String,
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Order", orderSchema);
```

## Next Steps

1. ✅ Install dependencies (`npm install`)
2. ✅ Configure `.env` with API keys
3. ✅ Start MongoDB
4. ✅ Run development server (`npm run dev`)
5. ✅ Test endpoints with Postman or curl
6. 🔄 Create database models (see above)
7. 🔄 Build frontend (React/React Native)
8. 🔄 Connect frontend to backend API
9. 🔄 Deploy to production

## Support & Resources

- **Express.js Docs:** https://expressjs.com/
- **MongoDB Docs:** https://docs.mongodb.com/
- **Stripe Integration:** https://stripe.com/docs
- **PayPal Integration:** https://developer.paypal.com/docs/
- **Mongoose Docs:** https://mongoosejs.com/

## Production Deployment Checklist

Before deploying to production:

- [ ] Update `.env` with production API keys
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS/SSL certificate
- [ ] Configure firewall rules
- [ ] Set up database backups
- [ ] Enable rate limiting
- [ ] Configure logging
- [ ] Run security audit
- [ ] Test all endpoints
- [ ] Set up monitoring
- [ ] Configure CI/CD pipeline

See `LAUNCH_CHECKLIST.md` for detailed checklist.
