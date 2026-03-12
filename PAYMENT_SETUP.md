# Quick Start Guide - Real-time Payment System

## 🚀 5-Minute Setup

### Step 1: Backend Setup (2 minutes)
```bash
cd backend
npm install
```

### Step 2: Configure Environment (1 minute)
Edit `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/antigravity
RAZORPAY_KEY_ID=rzp_test_XXXXX  # Get from https://dashboard.razorpay.com
RAZORPAY_KEY_SECRET=XXXXX
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Step 3: Start Backend (1 minute)
```bash
npm run dev
```
✅ Server running on port 5000

### Step 4: Update Frontend (1 minute)
In `payment.html`, line 89:
```javascript
const BACKEND_URL = "http://localhost:5000";
```

---

## 🧪 Test Payment Flow

### Test Credentials (Razorpay Test Mode)
- **Card:** 4111 1111 1111 1111
- **Expiry:** Any future date
- **CVV:** Any 3 digits
- **OTP:** 000000

### Step 1: Open Payment Page
```
1. Go to login.html
2. Login with test credentials
3. Select a service (Video or Website)
4. Click "Request Service"
5. Proceed to payment
```

### Step 2: Complete Test Payment
```
1. Click "Pay Now with Razorpay"
2. Use test card credentials above
3. Confirm payment
4. Check payment status on dashboard
```

### Step 3: Database Verification
```bash
# In MongoDB shell
use antigravity
db.orders.find()
```

---

## 📊 Real-time Status Monitoring

### Check Order Status
```bash
curl http://localhost:5000/api/payments/status/ORDER_xxxxx
```

### View All Orders
```bash
curl http://localhost:5000/api/payments/orders/user123
```

### Health Check
```bash
curl http://localhost:5000/api/health
```

---

## 🔧 Troubleshooting

| Error | Solution |
|-------|----------|
| `ECONNREFUSED 127.0.0.1:27017` | Start MongoDB: `mongod` |
| `Invalid API Key` | Check Razorpay keys in `.env` |
| `CORS Error` | Update `FRONTEND_URL` in `.env` |
| `Cannot GET /api/payments/status` | Ensure order ID is correct |

---

## 📁 Project Structure
```
Antigravity/
├── backend/
│   ├── models/
│   │   └── Order.js
│   ├── controllers/
│   │   └── paymentController.js
│   ├── routes/
│   │   └── payment.js
│   ├── server.js
│   ├── package.json
│   ├── .env
│   └── README.md
├── payment.html
├── login.html
└── dashboard.html
```

---

## 🎯 Next Steps

1. **Get Razorpay API Keys**
   - Visit https://dashboard.razorpay.com
   - Go to Settings > API Keys
   - Copy Key ID and Secret

2. **Setup MongoDB**
   - Download from https://mongodb.com
   - Or use MongoDB Atlas for cloud (free tier)

3. **Deploy to Production**
   - Backend: Heroku, Railway, or AWS
   - Frontend: Vercel, Netlify, or GitHub Pages
   - Update URLs in config

4. **Enable Webhooks**
   - In Razorpay Dashboard
   - Settings > Webhooks
   - Add webhook URL (update .env WEBHOOK_SECRET)

---

## 💡 Key Features Implemented

✅ Real-time payment processing  
✅ Secure signature verification  
✅ Automatic order tracking  
✅ MongoDB persistence  
✅ Razorpay webhook integration  
✅ User payment history  
✅ REST API endpoints  
✅ CORS enabled  
✅ Environment configuration  
✅ Error handling & logging  

---

## 📞 Support
- Razorpay Docs: https://razorpay.com/docs/
- Node.js: https://nodejs.org/docs/
- MongoDB: https://docs.mongodb.com/

**Happy Payments! 🎉**
