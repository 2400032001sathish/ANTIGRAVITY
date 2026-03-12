# Antigravity Digital - Real-time Payment Integration

## Overview
This system integrates **Razorpay** for secure real-time payment processing with a **Node.js/Express** backend and **MongoDB** database.

---

## Backend Setup

### Prerequisites
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (local or Atlas) - [Download](https://www.mongodb.com/try/download/community) or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **npm** (comes with Node.js)

### Installation Steps

#### 1. Install Dependencies
```bash
cd backend
npm install
```

#### 2. Configure Environment Variables
Edit `backend/.env` and add your credentials:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/antigravity

# Razorpay (Get from https://dashboard.razorpay.com)
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxx

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Webhook
WEBHOOK_SECRET=your_secure_webhook_secret
```

#### 3. Get Razorpay API Keys
1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com)
2. Navigate to **Settings > API Keys**
3. Copy `Key ID` and `Key Secret`
4. Paste them in `.env` file

#### 4. Setup MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB Community Server
# Start MongoDB service
mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a cluster
4. Copy connection string
5. Update `MONGODB_URI` in `.env`

#### 5. Start the Backend Server
```bash
# Development (with auto-reload)
npm run dev

# OR Production
npm start
```

Expected output:
```
✅ MongoDB connected successfully
🚀 Server running on port 5000
📡 Frontend URL: http://localhost:3000
🗄️  Database: mongodb://localhost:27017/antigravity
```

Check health: `http://localhost:5000/api/health`

---

## Frontend Integration

### Update Frontend Configuration
Edit `payment.html` and update the backend URL:

```javascript
const BACKEND_URL = "http://localhost:5000"; // Change this to your backend URL
```

### Payment Flow
1. User clicks "Pay Now" button
2. Frontend sends order details to backend
3. Backend creates Razorpay order
4. Razorpay checkout opens
5. User completes payment
6. Payment signature verified on backend
7. Order status updated in database
8. Real-time status updates on frontend

---

## API Endpoints

### 1. Create Order
```http
POST /api/payments/create-order
Content-Type: application/json

{
  "userId": "user123",
  "email": "user@example.com",
  "serviceType": "video",
  "amount": 1000,
  "metadata": {
    "serviceDetails": "Video Editing Service"
  }
}
```
**Response:**
```json
{
  "success": true,
  "orderId": "ORDER_1234567890_abc123",
  "razorpayOrderId": "order_XXXXX",
  "amount": 1000,
  "keyId": "rzp_live_XXXXX"
}
```

### 2. Verify Payment
```http
POST /api/payments/verify-payment
Content-Type: application/json

{
  "razorpayOrderId": "order_XXXXX",
  "razorpayPaymentId": "pay_XXXXX",
  "razorpaySignature": "signature_hash",
  "orderId": "ORDER_1234567890_abc123"
}
```

### 3. Get Payment Status
```http
GET /api/payments/status/:orderId
```

### 4. Get User Orders
```http
GET /api/payments/orders/:userId
```

### 5. Webhook
```http
POST /api/payments/webhook
```
Razorpay will POST payment events here.

---

## Razorpay Webhook Setup

### Register Webhook in Razorpay Dashboard
1. Go to **Settings > Webhooks**
2. Click **Add New Webhook**
3. Enter webhook URL:
   ```
   https://yourdomain.com/api/payments/webhook
   ```
4. Select events:
   - `payment.authorized`
   - `payment.failed`
   - `payment.captured`
5. Save and note the secret key in `.env`

---

## Database Schema

### Order Collection
```json
{
  "_id": ObjectId,
  "orderId": "ORDER_1234567890_abc123",
  "userId": "user123",
  "email": "user@example.com",
  "serviceType": "video|website",
  "amount": 1000,
  "currency": "INR",
  "razorpayOrderId": "order_XXXXX",
  "razorpayPaymentId": "pay_XXXXX",
  "razorpaySignature": "hash",
  "paymentStatus": "pending|created|authorized|failed|captured",
  "orderStatus": "pending|paid|failed|refunded",
  "metadata": { ... },
  "createdAt": ISODate,
  "updatedAt": ISODate,
  "expiryTime": ISODate
}
```

---

## Deployment

### Deploy Backend to Heroku
```bash
# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Add MongoDB Atlas URI
heroku config:set MONGODB_URI="your_atlas_uri"
heroku config:set RAZORPAY_KEY_ID="your_key"
heroku config:set RAZORPAY_KEY_SECRET="your_secret"

# Deploy
git push heroku main
```

### Deploy Frontend to Vercel/Netlify
1. Update `BACKEND_URL` to production URL
2. Deploy to Vercel or Netlify

---

## Payment Status Tracking

### Real-time Status Updates
- Orders expire after **30 minutes**
- Webhook updates status automatically
- Frontend can poll `/api/payments/status/:orderId` for updates

### Payment States
- **Pending**: Order created, awaiting payment
- **Created**: Razorpay order created
- **Authorized**: Payment authorized by bank
- **Captured**: Payment completed
- **Failed**: Payment failed/declined

---

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED
```
- Ensure MongoDB is running: `mongod`
- Check `MONGODB_URI` in `.env`

### Razorpay Key Error
```
Error: Invalid API Key
```
- Verify Key ID and Secret in Razorpay Dashboard
- Ensure keys are in `.env`

### CORS Error
```
Access to XMLHttpRequest blocked by CORS
```
- Update `FRONTEND_URL` in `.env`
- Backend automatically creates CORS headers

### Payment Verification Failed
- Check Razorpay signature in webhook
- Verify webhook secret in `.env`
- Enable webhook in Razorpay Dashboard

---

## Security Best Practices

✅ **Do's:**
- Keep API keys in `.env` (never commit)
- Verify payment signature on backend
- Use HTTPS in production
- Enable webhook verification
- Validate all user inputs
- Use environment variables for secrets

❌ **Don'ts:**
- Don't expose API keys in frontend
- Don't trust frontend payment status
- Don't skip signature verification
- Don't commit `.env` files
- Don't use test keys in production

---

## Commands Summary

```bash
# Backend setup
cd backend
npm install
npm run dev

# MongoDB local
mongod

# Check API health
curl http://localhost:5000/api/health

# View logs
tail -f logs/app.log
```

---

## Support & Resources

- [Razorpay Documentation](https://razorpay.com/docs/)
- [Express.js Guide](https://expressjs.com/)
- [MongoDB Docs](https://docs.mongodb.com/)
- [Node.js Best Practices](https://nodejs.org/en/docs/)

---

**Last Updated:** February 27, 2026
