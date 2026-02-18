E-Commerce Marketplace - Database Schema Reference

This document outlines the recommended MongoDB schema structure for the e-commerce marketplace.

USERS COLLECTION

db.users.insertOne({
\_id: ObjectId(),
userId: "user_123",
email: "user@example.com",
firstName: "John",
lastName: "Doe",
passwordHash: "hashed_password",
role: "customer", // "customer", "seller", "admin"
status: "active", // "active", "inactive", "banned"
createdAt: ISODate(),
updatedAt: ISODate(),
lastLogin: ISODate()
})

Index: db.users.createIndex({ email: 1 }, { unique: true })
Index: db.users.createIndex({ userId: 1 }, { unique: true })

---

SELLERS COLLECTION

db.sellers.insertOne({
\_id: ObjectId(),
sellerId: "seller_1",
userId: "user_123",
shopName: "John's Electronics",
description: "Best deals on electronics",
logo: "https://example.com/logo.jpg",
banner: "https://example.com/banner.jpg",
phoneNumber: "+1-555-0123",
website: "https://johnselectronics.com",
address: {
street: "123 Business Ave",
city: "New York",
state: "NY",
zip: "10001",
country: "USA"
},
bankDetails: {
accountHolderName: "John Doe",
accountNumber: "\***\*1234",
routingNumber: "\*\***5678",
bankName: "Bank of Example"
},
rating: 4.5,
totalReviews: 250,
totalProducts: 45,
totalSales: 5000,
status: "active",
verificationStatus: "verified",
createdAt: ISODate(),
updatedAt: ISODate()
})

Index: db.sellers.createIndex({ sellerId: 1 }, { unique: true })
Index: db.sellers.createIndex({ userId: 1 })

---

PRODUCTS COLLECTION

db.products.insertOne({
\_id: ObjectId(),
productId: "prod_1",
sellerId: "seller_1",
name: "Wireless Headphones",
description: "High-quality wireless headphones with noise cancellation",
category: "Electronics > Audio",
subcategory: "Headphones",
price: 99.99,
originalPrice: 149.99,
discount: 33,
quantity: 50,
sku: "WH-NC-BLK-001",
images: [
"https://example.com/img1.jpg",
"https://example.com/img2.jpg"
],
specifications: {
brand: "AudioTech",
color: "Black",
batteryLife: "30 hours",
weight: "250g"
},
rating: 4.7,
reviews: 125,
tags: ["wireless", "headphones", "noise-cancelling"],
status: "active",
createdAt: ISODate(),
updatedAt: ISODate()
})

Index: db.products.createIndex({ productId: 1 }, { unique: true })
Index: db.products.createIndex({ sellerId: 1 })
Index: db.products.createIndex({ category: 1 })
Index: db.products.createIndex({ name: "text", description: "text" })

---

ORDERS COLLECTION

db.orders.insertOne({
\_id: ObjectId(),
orderId: "ORD-123456",
customerId: "cust_123",
items: [
{
productId: "prod_1",
sellerId: "seller_1",
productName: "Wireless Headphones",
price: 99.99,
quantity: 1,
subtotal: 99.99
}
],
summary: {
subtotal: 99.99,
taxRate: 0.10,
taxAmount: 10.00,
platformCommissionRate: 0.10,
platformCommission: 10.00,
total: 110.00
},
shippingAddress: {
firstName: "John",
lastName: "Doe",
street: "123 Main St",
city: "New York",
state: "NY",
zip: "10001",
country: "USA",
phone: "+1-555-0123"
},
billingAddress: { ... },
paymentMethod: "stripe",
paymentStatus: "completed",
paymentDetails: {
transactionId: "ch_123456",
provider: "stripe",
last4: "4242",
paidAt: ISODate()
},
orderStatus: "delivered",
trackingNumber: "1Z999AA10123456784",
shippingCarrier: "UPS",
shippingCost: 5.00,
estimatedDelivery: ISODate(),
actualDelivery: ISODate(),
notes: "Customer notes",
createdAt: ISODate(),
updatedAt: ISODate()
})

Index: db.orders.createIndex({ orderId: 1 }, { unique: true })
Index: db.orders.createIndex({ customerId: 1 })
Index: db.orders.createIndex({ "items.sellerId": 1 })
Index: db.orders.createIndex({ createdAt: -1 })

---

SELLER_EARNINGS COLLECTION

db.sellerEarnings.insertOne({
\_id: ObjectId(),
sellerId: "seller_1",
totalGrossAmount: 5000.00,
totalCommissionAmount: 500.00,
totalNetEarnings: 4500.00,
commissionRate: 0.10,
transactions: [
{
transactionId: "TXN-123456",
orderId: "ORD-123456",
grossAmount: 99.99,
commissionAmount: 10.00,
netEarnings: 89.99,
status: "completed",
createdAt: ISODate()
}
],
pendingPayouts: 0,
completedPayouts: 1,
totalPayedOut: 1000.00,
lastPayoutDate: ISODate(),
updatedAt: ISODate()
})

Index: db.sellerEarnings.createIndex({ sellerId: 1 }, { unique: true })

---

SELLER_SHARES COLLECTION

db.sellerShares.insertOne({
\_id: ObjectId(),
sellerId: "seller_1",
totalShares: 45,
shareHistory: [
{
transactionId: "SHR-123456",
type: "allocation", // "allocation", "transfer_in", "transfer_out", "redeemed"
sharesAmount: 5,
earnings: 500,
relatedSellerId: null,
status: "completed",
createdAt: ISODate()
}
],
lastUpdated: ISODate()
})

Index: db.sellerShares.createIndex({ sellerId: 1 }, { unique: true })

---

PAYOUTS COLLECTION

db.payouts.insertOne({
\_id: ObjectId(),
payoutId: "PAYOUT-123456",
sellerId: "seller_1",
amount: 500.00,
payoutMethod: "bank_transfer", // "bank_transfer", "paypal", "check"
bankDetails: {
accountHolderName: "John Doe",
accountNumber: "\***\*1234",
routingNumber: "\*\***5678",
bankName: "Bank of Example"
},
status: "completed", // "pending", "processing", "completed", "failed"
transactionId: "TXN-123456",
requestedAt: ISODate(),
processedAt: ISODate(),
completedAt: ISODate(),
failureReason: null,
notes: "Payout successful"
})

Index: db.payouts.createIndex({ payoutId: 1 }, { unique: true })
Index: db.payouts.createIndex({ sellerId: 1 })
Index: db.payouts.createIndex({ status: 1 })

---

PAYMENT_ACCOUNTS COLLECTION

db.paymentAccounts.insertOne({
\_id: ObjectId(),
userId: "user_123",
email: "user@example.com",
passwordHash: "hashed_password",
paymentMethods: [
{
methodId: "pm_123456",
type: "card", // "card", "bank", "paypal", "mobilemoney"
cardDetails: {
cardHolderName: "John Doe",
cardNumber: "****4242",
expiryDate: "12/25",
cvv: "***",
brand: "Visa",
issuer: "Bank of Example"
},
isDefault: true,
isVerified: true,
addedAt: ISODate()
}
],
sessions: [
{
sessionId: "SES-123456",
token: "jwt_token",
createdAt: ISODate(),
expiresAt: ISODate()
}
],
isVerified: true,
createdAt: ISODate(),
lastLogin: ISODate(),
updatedAt: ISODate()
})

Index: db.paymentAccounts.createIndex({ userId: 1 }, { unique: true })
Index: db.paymentAccounts.createIndex({ email: 1 }, { unique: true })

---

REVIEWS COLLECTION

db.reviews.insertOne({
\_id: ObjectId(),
reviewId: "REV-123456",
productId: "prod_1",
sellerId: "seller_1",
customerId: "cust_123",
orderId: "ORD-123456",
rating: 5,
title: "Excellent product!",
comment: "Great quality and fast shipping",
images: ["https://example.com/review1.jpg"],
helpful: 125,
notHelpful: 5,
status: "approved", // "pending", "approved", "rejected"
createdAt: ISODate(),
updatedAt: ISODate()
})

Index: db.reviews.createIndex({ productId: 1 })
Index: db.reviews.createIndex({ sellerId: 1 })
Index: db.reviews.createIndex({ customerId: 1 })

---

CATEGORIES COLLECTION

db.categories.insertOne({
\_id: ObjectId(),
categoryId: "cat_electronics",
name: "Electronics",
slug: "electronics",
description: "Electronic devices and gadgets",
image: "https://example.com/electronics.jpg",
subcategories: [
{
subcategoryId: "subcat_audio",
name: "Audio",
slug: "audio"
}
],
isActive: true,
displayOrder: 1,
createdAt: ISODate()
})

Index: db.categories.createIndex({ categoryId: 1 }, { unique: true })
Index: db.categories.createIndex({ slug: 1 }, { unique: true })

---

COUPONS COLLECTION

db.coupons.insertOne({
\_id: ObjectId(),
couponCode: "SAVE10",
description: "10% off all products",
discountType: "percentage", // "percentage", "fixed"
discountValue: 10,
maxUses: 100,
currentUses: 45,
minOrderAmount: 50,
applicableCategories: ["Electronics", "Fashion"],
applicableSellers: [],
startDate: ISODate(),
expiryDate: ISODate(),
isActive: true,
createdBy: "admin_1",
createdAt: ISODate()
})

Index: db.coupons.createIndex({ couponCode: 1 }, { unique: true })

---

ADMIN_LOGS COLLECTION

db.adminLogs.insertOne({
\_id: ObjectId(),
logId: "LOG-123456",
adminId: "admin_1",
action: "seller_verified",
resourceType: "seller",
resourceId: "seller_1",
changes: {
verificationStatus: { from: "pending", to: "verified" }
},
ipAddress: "192.168.1.1",
userAgent: "Mozilla/5.0...",
status: "success",
createdAt: ISODate()
})

Index: db.adminLogs.createIndex({ adminId: 1 })
Index: db.adminLogs.createIndex({ resourceId: 1 })
Index: db.adminLogs.createIndex({ createdAt: -1 })

---

SETTINGS COLLECTION

db.settings.insertOne({
\_id: ObjectId(),
settingKey: "platform_commission_rate",
settingValue: 0.10,
description: "Platform commission rate for all transactions",
category: "payment",
isEditable: true,
updatedBy: "admin_1",
updatedAt: ISODate()
})

---

MongoDB Connection String

MongoDB Atlas (Cloud):
mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority

Local MongoDB:
mongodb://localhost:27017/ecommerce-marketplace

---

Aggregation Pipeline Examples

Total Sales by Seller:
db.orders.aggregate([
{ $match: { paymentStatus: "completed" } },
{ $unwind: "$items" },
{ $group: {
_id: "$items.sellerId",
totalSales: { $sum: "$items.subtotal" },
orderCount: { $sum: 1 }
}
},
{ $sort: { totalSales: -1 } }
])

---

Performance Optimization Tips

1. Use indexes for frequently queried fields
2. Partition large collections by date ranges
3. Archive old orders to separate collection
4. Use aggregation pipelines for reporting
5. Implement connection pooling
6. Regular backup strategy

---

Backup Strategy

Daily backup at 2 AM UTC
30-day retention policy
Test restore procedures weekly
