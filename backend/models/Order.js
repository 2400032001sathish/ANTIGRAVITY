const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
    required: true
  },
  userId: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  serviceType: {
    type: String,
    enum: ['video', 'website'],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  paymentMethod: {
    type: String,
    enum: ['razorpay', 'upi'],
    default: 'razorpay'
  },
  // Razorpay fields
  razorpayOrderId: {
    type: String,
    unique: true,
    sparse: true
  },
  razorpayPaymentId: {
    type: String,
    unique: true,
    sparse: true
  },
  razorpaySignature: String,
  
  // UPI fields
  upiId: {
    type: String,
    sparse: true
  },
  transactionRef: {
    type: String,
    sparse: true
  },
  
  paymentStatus: {
    type: String,
    enum: ['pending', 'created', 'authorized', 'failed', 'captured', 'completed', 'expired'],
    default: 'pending'
  },
  orderStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded', 'expired'],
    default: 'pending'
  },
  metadata: {
    serviceDetails: String,
    description: String,
    userRole: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  paidAt: Date,
  expiryTime: Date
});

// Update updatedAt before saving
orderSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Order', orderSchema);
