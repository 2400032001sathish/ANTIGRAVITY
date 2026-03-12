# UPI Payment Implementation Guide

## Overview
This document explains the UPI (Unified Payments Interface) payment system implemented for Antigravity Digital. The system allows clients to make payments using UPI IDs with QR code generation and scanning functionality.

---

## Features Implemented

### 1. **Manual UPI Payment**
- Display UPI ID for manual payment entry
- Copy UPI ID to clipboard with one click
- Dynamic QR code generation based on payment amount
- Download QR code as image
- Open payment in UPI app directly

### 2. **QR Code Scanner**
- Real-time QR code scanning using device camera
- File upload alternative for QR code images
- Extract UPI ID from scanned QR codes
- Verification and confirmation of scanned UPI

### 3. **Backend UPI Payment Handling**
- Create UPI payment requests
- Store payment details in database
- Verify UPI payments
- Track payment status and expiry (30 minutes)
- Generate QR codes dynamically

---

## Frontend Implementation

### Files Modified

#### `payment.html`
- Added tabbed interface for "Manual Payment" and "Scan QR"
- Integrated jsQR library for QR code scanning
- Added camera access functionality
- File upload support for QR code images
- Download QR code functionality
- Enhanced UPI payment confirmation flow

#### `payment-utils.js`
- Added UPI validation functions
- UPI ID format validation
- UPI link generation
- QR code URL generation
- UPI payment record management
- localStorage utilities for UPI payments

### Key Functions

#### Manual Payment Functions
```javascript
generateQRCode()           // Generate QR code based on amount
copyUPI()                  // Copy UPI ID to clipboard
openUPIApp()              // Open UPI app with payment details
downloadQRCode()          // Download QR code as image
```

#### Scanner Functions
```javascript
startCamera()             // Request camera permission and start scanning
stopCamera()              // Stop camera and clean up
scanQRCode()              // Continuous QR code scanning loop
processUploadedQR()       // Process uploaded QR code image
handleScannedQRCode()     // Handle scanned QR data
showScannerResult()       // Display scanner results
verifyScanResult()        // Verify and confirm scanned UPI
```

#### Payment Confirmation
```javascript
confirmClientPayment()    // Confirm payment and save to localStorage
```

---

## Backend Implementation

### Files Modified

#### `paymentController.js`
Added new endpoints:

1. **Create UPI Payment**
   - Route: `POST /api/payments/upi/create`
   - Generates unique order ID
   - Validates UPI ID format
   - Creates order in database
   - Returns UPI deep link and QR code data

2. **Verify UPI Payment**
   - Route: `POST /api/payments/upi/verify`
   - Verifies payment confirmation
   - Updates order status to "paid"
   - Records transaction reference

3. **Get UPI Payment Status**
   - Route: `GET /api/payments/upi/status/:orderId`
   - Returns current payment status
   - Checks for payment expiry
   - Returns all payment details

4. **Generate UPI QR Code**
   - Route: `POST /api/payments/upi/generate-qr`
   - Generates QR code URL
   - Returns encoded UPI string

#### `Order.js` (Model)
Updated schema to support UPI:
```javascript
paymentMethod: String     // 'razorpay' or 'upi'
upiId: String            // UPI ID used for payment
transactionRef: String   // Transaction reference
paidAt: Date            // Payment completion timestamp
```

#### `payment.js` (Routes)
Added UPI routes:
```javascript
POST   /api/payments/upi/create        // Create UPI payment
POST   /api/payments/upi/verify        // Verify UPI payment
GET    /api/payments/upi/status/:id    // Get payment status
POST   /api/payments/upi/generate-qr   // Generate QR code
```

---

## Payment Flow

### Client Payment Flow (UPI)

1. **Initiation**
   - Client selects service and amount
   - Navigates to payment.html
   - System loads payment details

2. **Payment Method Selection**
   - Client chooses between "Manual Payment" or "Scan QR"

3. **Manual Payment Path**
   - QR code is automatically generated
   - Client can copy UPI ID or scan QR
   - Client can download QR code
   - Client can open UPI app directly

4. **Scanner Path**
   - Client starts camera
   - System scans for QR codes in real-time
   - Alternatively, client uploads QR image
   - System extracts UPI ID from QR
   - Client verifies the scanned UPI ID

5. **Confirmation**
   - Client confirms payment completion
   - Payment record is saved to localStorage
   - Backend is notified (optional)
   - Success message is displayed

---

## UPI Format & Standards

### UPI Deep Link Format
```
upi://pay?pa=<UPI_ID>&pn=<PAYEE_NAME>&am=<AMOUNT>&tn=<TRANSACTION_NOTE>&tr=<TRANSACTION_REF>
```

### Parameters
- **pa** (Payee Address): UPI ID (e.g., 6304101559@ybl)
- **pn** (Payee Name): Name of the payee
- **am** (Amount): Payment amount in INR
- **tn** (Transaction Note): Payment description
- **tr** (Transaction Reference): Unique transaction reference

### UPI ID Format
```
[username]@[provider]
```

Examples:
- `6304101559@ybl` (Yes Bank)
- `user@okhdfcbank` (HDFC Bank)
- `user@okaxis` (Axis Bank)
- `user@oksbi` (SBI)
- `user@okicici` (ICICI Bank)

### QR Code Content
The QR code encodes the complete UPI deep link, which includes:
- UPI ID
- Payee name
- Amount
- Transaction note

---

## Database Schema Changes

### Order Collection
New fields added:
```javascript
{
  paymentMethod: String,      // 'razorpay' or 'upi'
  upiId: String,             // UPI ID for payment
  transactionRef: String,    // Unique transaction reference
  paidAt: Date,              // Payment completion timestamp
  expiryTime: Date,          // Payment request expiry (30 mins)
}
```

### Payment Status Values
- **pending**: Payment request created
- **completed**: Payment confirmed by client
- **expired**: Payment request expired (> 30 mins)

### Order Status Values
- **pending**: Awaiting payment
- **paid**: Payment received
- **expired**: Payment request expired
- **failed**: Payment failed

---

## Security Considerations

1. **UPI ID Validation**
   - Client-side: Regex validation
   - Server-side: UPI format validation

2. **Payment Expiry**
   - 30-minute expiry window for payment requests
   - Automatic expiry check on verification

3. **Transaction Reference**
   - Unique reference generated per transaction
   - Prevents duplicate payments

4. **localStorage**
   - Payment data stored locally for display
   - Not used for actual transactions
   - Backend is source of truth

---

## Usage Examples

### Frontend Usage

#### Generate QR Code
```javascript
// Called automatically on page load for clients
generateQRCode();
// Retrieves amount from localStorage and creates QR URL
```

#### Copy UPI ID
```javascript
// User clicks "Copy UPI ID" button
copyUPI();
// Uses Clipboard API to copy UPI ID
```

#### Start Scanner
```javascript
// User clicks "Start Camera"
startCamera();
// Requests camera permission and begins scanning
```

#### Verify Payment
```javascript
// User confirms payment completion
confirmClientPayment();
// Saves payment record and shows success message
```

### Backend Usage

#### Create UPI Payment
```bash
curl -X POST http://localhost:5000/api/payments/upi/create \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "john_doe",
    "email": "john@example.com",
    "serviceType": "video",
    "amount": 5000,
    "upiId": "6304101559@ybl"
  }'
```

#### Verify UPI Payment
```bash
curl -X POST http://localhost:5000/api/payments/upi/verify \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "UPI_1234567890_abc123",
    "upiId": "6304101559@ybl"
  }'
```

#### Check Payment Status
```bash
curl http://localhost:5000/api/payments/upi/status/UPI_1234567890_abc123
```

---

## Testing Checklist

### Manual Payment
- [ ] QR code generates correctly
- [ ] QR code contains correct payment amount
- [ ] Copy UPI ID button works
- [ ] Download QR code button works
- [ ] Open UPI app button works (mobile)
- [ ] Payment confirmation works

### QR Scanner
- [ ] Camera access request appears
- [ ] Camera preview displays correctly
- [ ] Real-time QR scanning works
- [ ] File upload works
- [ ] QR parsing correct
- [ ] Scanned UPI ID displays correctly

### Payment Verification
- [ ] Payment status updates correctly
- [ ] Payment records save to localStorage
- [ ] Expiry check works (30 mins)
- [ ] Success message displays
- [ ] Dashboard redirect works

### Backend
- [ ] Order created with correct data
- [ ] UPI ID validation works
- [ ] Payment status checks work
- [ ] Database records save correctly
- [ ] Expiry calculation correct

---

## Troubleshooting

### Camera Not Accessible
- Check browser permissions
- Ensure HTTPS in production
- Try different browser
- Check device camera hardware

### QR Code Not Scanning
- Ensure good lighting
- QR code should be clear
- Camera focus should be good
- Try uploading image instead

### Payment Not Confirming
- Check localStorage is enabled
- Verify payment details
- Check browser console for errors
- Ensure backend connection works

### UPI App Not Opening
- Check if mobile device
- Check if UPI app installed
- Verify UPI ID format
- Try manual entry instead

---

## Future Enhancements

1. **Real-time Payment Verification**
   - Integrate with bank APIs
   - Automatic payment confirmation
   - Webhook-based verification

2. **Multiple UPI Providers**
   - Support different UPI apps
   - Detect and launch specific app
   - App availability check

3. **Payment History**
   - Detailed transaction history
   - Download transaction receipts
   - Payment status notifications

4. **Error Handling**
   - Retry mechanism
   - Fallback payment methods
   - User-friendly error messages

5. **Analytics**
   - Payment success rate
   - Average payment time
   - Popular payment methods
   - User behavior tracking

---

## Version Information

- **Implementation Date**: 2026-02-27
- **Frontend Framework**: Vanilla JavaScript
- **Backend Framework**: Express.js
- **Database**: MongoDB
- **QR Library**: jsQR 1.4.0
- **QR Generator**: qrserver.com API

---

## Support & Documentation

For more information:
- jsQR Documentation: https://github.com/cozmo/jsQR
- UPI Standards: https://www.npci.org.in/
- Razorpay Docs: https://docs.razorpay.com/
- Express API: https://expressjs.com/

---

## License

This implementation is part of Antigravity Digital Payment System. All rights reserved.
