const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// ==================== RAZORPAY ROUTES ====================
// Create order and initialize Razorpay payment
router.post('/create-order', paymentController.createOrder);

// Verify payment signature
router.post('/verify-payment', paymentController.verifyPayment);

// Get payment status
router.get('/status/:orderId', paymentController.getPaymentStatus);

// Get user orders
router.get('/orders/:userId', paymentController.getUserOrders);

// Razorpay webhook
router.post('/webhook', paymentController.handleWebhook);

// ==================== UPI ROUTES ====================
// Create UPI payment request
router.post('/upi/create', paymentController.createUPIPayment);

// Verify UPI payment
router.post('/upi/verify', paymentController.verifyUPIPayment);

// Get UPI payment status
router.get('/upi/status/:orderId', paymentController.getUPIPaymentStatus);

// Generate UPI QR Code
router.post('/upi/generate-qr', paymentController.generateUPIQRCode);

module.exports = router;
