# MongoDB Setup Guide for Windows

## Quick Start (MongoDB Atlas Cloud)

MongoDB Atlas is the easiest way to get started. No installation needed!

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster (M0 - Free)
4. Click "Connect" and copy the connection string
5. Add to your `.env` file as `MONGODB_URI`

Example:

```
MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/ecommerce-marketplace?retryWrites=true&w=majority
```

---

## Local Installation (Windows)

### Option 1: Using Chocolatey (Recommended)

If you have Chocolatey installed:

```powershell
# Run as Administrator
choco install mongodb-community
```

Then start the MongoDB service:

```powershell
# Windows Service Start (automatic)
net start MongoDB

# Or using PowerShell
Start-Service MongoDB
```

Check if running:

```powershell
Get-Service MongoDB
```

### Option 2: Manual Installation

1. Download Community Edition from https://www.mongodb.com/try/download/community
2. Run the installer (.msi file)
3. Choose "Install MongoDB as a Service"
4. MongoDB will start automatically

### Option 3: MongoDB Portable (No Installation)

1. Download portable version from https://www.mongodb.com/try/download/community
2. Extract to a folder (e.g., `C:\MongoDB`)
3. Create a `data` folder in the MongoDB directory
4. Open PowerShell and run:

```powershell
$mongoDir = "C:\MongoDB"
& "$mongoDir\bin\mongod.exe" --dbpath "$mongoDir\data"
```

---

## Verify Installation

```powershell
# Check if MongoDB is running (should return version number)
mongosh --version

# Or for older versions:
mongo --version

# Connect to MongoDB
mongosh
# or
mongo

# You should see a prompt like: "test> "
# Type: exit
```

---

## Connection String for .env

### Local MongoDB

```
MONGODB_URI=mongodb://localhost:27017/ecommerce-marketplace
```

### MongoDB Atlas

```
MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/ecommerce-marketplace?retryWrites=true&w=majority
```

Replace:

- `username` - Your MongoDB Atlas username
- `password` - Your MongoDB Atlas password
- `cluster0` - Your cluster name

---

## Troubleshooting

### MongoDB service won't start

```powershell
# Check service status
Get-Service MongoDB | Select-Object Status

# Restart service
Restart-Service MongoDB

# Check logs (if service fails)
Get-EventLog -LogName Application -Source MongoDB | Select-Object TimeGenerated, Message
```

### Port 27017 already in use

```powershell
# Find process using port 27017
netstat -ano | findstr :27017

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

### Connection refused

1. Make sure MongoDB is running: `Get-Service MongoDB`
2. Check connection string in `.env`
3. Verify network connectivity
4. Check MongoDB logs: `C:\Program Files\MongoDB\Server\6.0\log\mongod.log`

---

## Database Backup

```powershell
# Backup database
& "C:\Program Files\MongoDB\Server\6.0\bin\mongodump.exe" `
  --uri="mongodb://localhost:27017/ecommerce-marketplace" `
  --out="C:\Backups\mongodb-backup-$(Get-Date -f 'yyyy-MM-dd')"

# Restore database
& "C:\Program Files\MongoDB\Server\6.0\bin\mongorestore.exe" `
  --uri="mongodb://localhost:27017/ecommerce-marketplace" `
  "C:\Backups\mongodb-backup-2026-02-03"
```

---

## MongoDB Commands for Testing

```javascript
// Connect to MongoDB
mongosh

// Switch to database
use ecommerce-marketplace

// List collections
show collections

// View sample documents
db.users.find().limit(5)

// Get document count
db.orders.countDocuments()

// Delete test data
db.orders.deleteMany({})

// Exit
exit
```
