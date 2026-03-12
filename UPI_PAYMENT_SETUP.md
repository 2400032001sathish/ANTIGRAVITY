# UPI Payment Setup & Configuration Guide

## Quick Start

### Prerequisites
- Node.js v14+
- MongoDB instance
- Express.js application running on port 5000
- Modern web browser with camera support

---

## Frontend Setup

### 1. Include Required Libraries

The payment.html already includes:
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jsqr/1.4.0/jsQR.js"></script>
```

### 2. Configure UPI Details

Edit the following in `payment.html`:
```javascript
const BACKEND_URL = "http://localhost:5000";  // Your backend URL
const UPI_ID = "6304101559@ybl";              // Your UPI ID
```

### 3. Verify CSS Styles

Ensure the following CSS classes are present:
```css
.upi-tabs, .tab-btn, .tab-btn.active-tab
#cameraPreview, #qrCanvas
.payment-section, .qr-code-section
```

---

## Backend Setup

### 1. Update Dependencies

Ensure `package.json` has:
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.5.0",
    "razorpay": "^2.9.1",
    "uuid": "^9.0.0",
    "cors": "^2.8.5"
  }
}
```

### 2. Database Schema

MongoDB collection structure:
```javascript
// Orders collection
{
  orderId: String (unique),
  userId: String,
  email: String,
  serviceType: String,
  amount: Number,
  paymentMethod: String,      // 'razorpay' or 'upi'
  upiId: String,
  transactionRef: String,
  paymentStatus: String,      // pending, completed, expired
  orderStatus: String,        // pending, paid, expired
  paidAt: Date,
  expiryTime: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### 3. Environment Variables

Add to `.env`:
```
# Existing
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Optional (for future integration)
UPI_API_KEY=your_upi_api_key
WEBHOOK_SECRET=your_webhook_secret
```

### 4. Register Routes

In `server.js`:
```javascript
const paymentRoutes = require('./routes/payment');
app.use('/api/payments', paymentRoutes);
```

---

## UPI ID Configuration

### Step 1: Get Your UPI ID

1. Open any UPI app (Google Pay, PhonePe, etc.)
2. Go to Settings → Payments Settings
3. Find YOUR UPI ID (e.g., 6304101559@ybl)
4. Copy the complete UPI ID

### Step 2: Update Configuration

In `payment.html`:
```javascript
const UPI_ID = "your_upi_id@provider";
```

In `payment-utils.js` (if using utility functions):
```javascript
const UPI_ID = "your_upi_id@provider";  // Add if needed
```

### Step 3: Test Configuration

Open browser console and run:
```javascript
// Test UPI validation
PaymentUtils.isValidUPI("6304101559@ybl");  // Should return true

// Generate test QR
PaymentUtils.generateUPIQRCodeURL("6304101559@ybl", 5000);
```

---

## Feature Configuration

### Enable/Disable Features

#### Disable QR Scanner (Use Manual Only)
In `payment.html`, hide the scanner tab:
```html
<!-- Hide this button -->
<button onclick="switchUPITab('scanner')" class="tab-btn" style="display: none;">
```

#### Disable QR Download Button
In `payment.html`:
```html
<!-- Comment out or hide -->
<!-- <button onclick="downloadQRCode()" class="confirm-btn">⬇️ Download QR</button> -->
```

#### Disable UPI App Direct Open
In `payment.html`:
```html
<!-- Comment out or hide -->
<!-- <button onclick="openUPIApp()" class="confirm-btn">📱 Open in UPI App</button> -->
```

### Customize UPI Details

In `payment.html`:
```javascript
// Change payee name
pn: 'Your Company Name'

// Change transaction note
tn: 'Custom payment description'
```

---

## Payment Amount Configuration

### Dynamic Amount Calculation

Current implementation in `loadPaymentDetails()`:
```javascript
if(videoRequest) {
  amount = videoPricing.price;  // From localStorage
}
```

### Fixed Amount Override

To use fixed amount:
```javascript
const FIXED_AMOUNT = 5000;  // ₹50
```

---

## QR Code Configuration

### QR Code Generator API

Current: `https://api.qrserver.com/v1/create-qr-code/`

To use a different service:
```javascript
const QRCODE_API = "https://your-qr-api.com/v1/qr";
```

### QR Code Size

Default: 300x300 pixels

To change:
```javascript
const QR_SIZE = "400x400";  // or "250x250"
```

---

## Camera & Scanner Configuration

### Default Camera

Currently uses rear camera (mobile default):
```javascript
facingMode: 'environment'  // Rear camera
```

To use front camera:
```javascript
facingMode: 'user'  // Front camera
```

### Scanner Timeout

Set auto-stop timeout:
```javascript
const SCANNER_TIMEOUT = 120000;  // 2 minutes
```

### QR Detection Speed

Adjust scan interval:
```javascript
requestAnimationFrame(scan);  // Change to setTimeout for slower scan
```

---

## Payment Expiry Configuration

### Default Expiry Time

Currently set to 30 minutes:
```javascript
expiryTime: new Date(Date.now() + 30 * 60 * 1000)
```

To change to 60 minutes:
```javascript
expiryTime: new Date(Date.now() + 60 * 60 * 1000)
```

---

## API Response Format

### Create UPI Payment Response
```json
{
  "success": true,
  "orderId": "UPI_1677289200000_abc12345",
  "upiId": "6304101559@ybl",
  "amount": 5000,
  "currency": "INR",
  "upiLink": "upi://pay?pa=6304101559%40ybl&pn=Antigravity%20Digital&am=5000&tn=Service%20Payment",
  "message": "UPI payment request created successfully"
}
```

### Verify UPI Payment Response
```json
{
  "success": true,
  "message": "UPI Payment verified successfully",
  "order": {
    "orderId": "UPI_1677289200000_abc12345",
    "orderStatus": "paid",
    "paymentStatus": "completed",
    "amount": 5000,
    "serviceType": "website",
    "paymentMethod": "upi",
    "paidAt": "2026-02-27T10:30:00Z",
    "createdAt": "2026-02-27T10:15:00Z",
    "updatedAt": "2026-02-27T10:30:00Z"
  }
}
```

### Get Payment Status Response
```json
{
  "success": true,
  "orderId": "UPI_1677289200000_abc12345",
  "orderStatus": "pending",
  "paymentStatus": "pending",
  "amount": 5000,
  "serviceType": "website",
  "paymentMethod": "upi",
  "upiId": "6304101559@ybl",
  "isExpired": false,
  "expiryTime": "2026-02-27T10:45:00Z",
  "createdAt": "2026-02-27T10:15:00Z",
  "updatedAt": "2026-02-27T10:15:00Z"
}
```

---

## Testing Configuration

### Test UPI IDs (For Development)

Use test UPI IDs to test without actual payments:
```javascript
const TEST_UPI_IDS = [
  "test@ybl",
  "merchant@okhdfcbank",
  "seller@okaxis"
];
```

### Mock Data

For testing without backend:
```javascript
const MOCK_ORDERS = [
  {
    orderId: "UPI_1677289200000_test01",
    upiId: "6304101559@ybl",
    amount: 5000,
    status: "completed"
  }
];
```

### Console Logging

Enable debug logging:
```javascript
const DEBUG = true;

if (DEBUG) {
  console.log('[UPI Payment] Init', { BACKEND_URL, UPI_ID });
}
```

---

## Mobile Configuration

### Android

UPI apps typically handle these handlers:
- Google Pay (`com.google.android.apps.walletnfchost`)
- PhonePe (`com.phonepe.app`)
- BHIM (`in.org.npci.upiapp`)

### iOS

UPI apps available:
- Google Pay
- PayTM
- PhonePe

---

## CORS Configuration

If frontend and backend on different origins:

In `server.js`:
```javascript
const cors = require('cors');
app.use(cors({
  origin: 'https://your-frontend-domain.com',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));
```

---

## Local Development Setup

### Start Backend
```bash
cd backend
npm install
npm run dev
# Server runs on http://localhost:5000
```

### Test APIs

#### Test Create UPI Payment
```bash
curl -X POST http://localhost:5000/api/payments/upi/create \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test_user",
    "email": "test@example.com",
    "serviceType": "website",
    "amount": 5000,
    "upiId": "6304101559@ybl"
  }'
```

#### Test Verify Payment
```bash
curl -X POST http://localhost:5000/api/payments/upi/verify \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "UPI_1677289200000_abc12345",
    "upiId": "6304101559@ybl"
  }'
```

---

## Deployment Checklist

- [ ] Update BACKEND_URL to production domain
- [ ] Update UPI_ID to production UPI
- [ ] Disable console logging in production
- [ ] Set up HTTPS for camera access
- [ ] Configure CORS for production domain
- [ ] Update environment variables
- [ ] Test all payment flows
- [ ] Set up error monitoring
- [ ] Create backup of payment data
- [ ] Document custom configurations

---

## Troubleshooting Configuration

### Payment Not Creating

Check:
1. Backend is running on correct port
2. BACKEND_URL is correct
3. Database is connected
4. CORS is configured properly

### Camera Not Working

Check:
1. HTTPS enabled (required for camera)
2. Browser permissions granted
3. Device has camera hardware
4. jsQR library loaded

### QR Code Not Generating

Check:
1. QR API is accessible
2. Amount is valid
3. UPI ID is valid format
4. Internet connection available

---

## Security Checklist

- [ ] UPI IDs validated on both frontend and backend
- [ ] Payment expiry implemented (30 mins)
- [ ] No sensitive data in localStorage
- [ ] HTTPS enabled in production
- [ ] CORS properly configured
- [ ] Input validation on backend
- [ ] Rate limiting implemented
- [ ] Error messages don't leak sensitive info
- [ ] Logs don't contain UPI IDs or amounts
- [ ] Database backups configured

---

## Performance Optimization

### Lazy Load QR Library
```javascript
// Load jsQR only when scanner tab opened
function switchUPITab(tabName) {
  if (tabName === "scanner") {
    loadJsQRLibrary();
  }
}
```

### Cache QR Code
```javascript
const cachedQR = localStorage.getItem('qrCode_' + orderId);
if (cachedQR) {
  document.getElementById("qrCode").src = cachedQR;
}
```

### Optimize Camera Preview
```javascript
// Reduce preview size for faster processing
videoElement.style.width = '100%';
videoElement.style.height = 'auto';
videoElement.style.maxWidth = '300px';
```

---

## Version Control

Keep track of configuration in git:
```
.env                           (gitignored)
.env.example                   (in git)
payment.html                   (in git)
paymentController.js           (in git)
```

---

## Support Resources

- [UPI Standard Documentation](https://www.npci.org.in/upi/resource_guides)
- [jsQR GitHub](https://github.com/cozmo/jsQR)
- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Razorpay Integration](https://docs.razorpay.com/)

---

For issues or questions, refer to the main UPI_PAYMENT_IMPLEMENTATION.md file.
