const Razorpay = require('razorpay');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const Order = require('../models/Order');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create Order and initialize Razorpay payment
exports.createOrder = async (req, res) => {
  try {
    const { userId, email, serviceType, amount, metadata } = req.body;

    // Validate inputs
    if (!userId || !email || !serviceType || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Generate unique order ID
    const orderId = `ORDER_${Date.now()}_${uuidv4().substring(0, 8)}`;

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      receipt: orderId,
      notes: {
        serviceType,
        userId,
        email,
        ...metadata
      }
    });

    // Save order to database
    const order = new Order({
      orderId,
      userId,
      email,
      serviceType,
      amount,
      razorpayOrderId: razorpayOrder.id,
      paymentStatus: 'created',
      orderStatus: 'pending',
      metadata,
      expiryTime: new Date(Date.now() + 30 * 60 * 1000) // 30 minutes expiry
    });

    await order.save();

    res.status(200).json({
      success: true,
      orderId: order.orderId,
      razorpayOrderId: razorpayOrder.id,
      amount: amount,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
      prefill: {
        name: userId,
        email: email
      }
    });

  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message
    });
  }
};

// Verify Payment Signature
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

    // Verify signature
    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature'
      });
    }

    // Update order in database
    const order = await Order.findOneAndUpdate(
      { orderId },
      {
        razorpayPaymentId,
        razorpaySignature,
        paymentStatus: 'authorized',
        orderStatus: 'paid',
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      order: {
        orderId: order.orderId,
        razorpayOrderId: order.razorpayOrderId,
        razorpayPaymentId: razorpayPaymentId,
        orderStatus: order.orderStatus,
        amount: order.amount
      }
    });

  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({
      success: false,
      message: 'Payment verification failed',
      error: error.message
    });
  }
};

// Get Payment Status
exports.getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({ orderId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // If payment ID exists, fetch latest status from Razorpay
    if (order.razorpayPaymentId) {
      try {
        const payment = await razorpay.payments.fetch(order.razorpayPaymentId);
        order.paymentStatus = payment.status;
        await order.save();
      } catch (error) {
        console.error('Error fetching from Razorpay:', error);
      }
    }

    res.status(200).json({
      success: true,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      amount: order.amount,
      serviceType: order.serviceType,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    });

  } catch (error) {
    console.error('Error getting payment status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get payment status',
      error: error.message
    });
  }
};

// Webhook to handle Razorpay events
exports.handleWebhook = async (req, res) => {
  try {
    const event = req.body.event;
    const payload = req.body.payload;

    console.log(`Received webhook: ${event}`);

    switch (event) {
      case 'payment.authorized':
        await handlePaymentAuthorized(payload.payment);
        break;

      case 'payment.failed':
        await handlePaymentFailed(payload.payment);
        break;

      case 'payment.captured':
        await handlePaymentCaptured(payload.payment);
        break;

      default:
        console.log(`Unhandled event: ${event}`);
    }

    // Always respond with success to prevent Razorpay retries
    res.status(200).json({ success: true });

  } catch (error) {
    console.error('Webhook error:', error);
    res.status(200).json({ success: true }); // Still return 200 to Razorpay
  }
};

async function handlePaymentAuthorized(payment) {
  try {
    const order = await Order.findOneAndUpdate(
      { razorpayPaymentId: payment.id },
      {
        paymentStatus: 'authorized',
        orderStatus: 'paid',
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (order) {
      console.log(`Payment authorized for order: ${order.orderId}`);
    }
  } catch (error) {
    console.error('Error handling payment.authorized:', error);
  }
}

async function handlePaymentFailed(payment) {
  try {
    const order = await Order.findOneAndUpdate(
      { razorpayPaymentId: payment.id },
      {
        paymentStatus: 'failed',
        orderStatus: 'failed',
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (order) {
      console.log(`Payment failed for order: ${order.orderId}`);
    }
  } catch (error) {
    console.error('Error handling payment.failed:', error);
  }
}

async function handlePaymentCaptured(payment) {
  try {
    const order = await Order.findOneAndUpdate(
      { razorpayPaymentId: payment.id },
      {
        paymentStatus: 'captured',
        orderStatus: 'paid',
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (order) {
      console.log(`Payment captured for order: ${order.orderId}`);
    }
  } catch (error) {
    console.error('Error handling payment.captured:', error);
  }
}

// Get all orders for a user
exports.getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders
    });

  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
};

// ==================== UPI PAYMENT HANDLERS ====================

// Create UPI Payment Request
exports.createUPIPayment = async (req, res) => {
  try {
    const { userId, email, serviceType, amount, upiId, metadata } = req.body;

    // Validate inputs
    if (!userId || !email || !serviceType || !amount || !upiId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Generate unique order ID
    const orderId = `UPI_${Date.now()}_${uuidv4().substring(0, 8)}`;

    // Validate UPI ID format (basic check)
    const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/;
    if (!upiRegex.test(upiId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid UPI ID format'
      });
    }

    // Create order in database
    const order = new Order({
      orderId,
      userId,
      email,
      serviceType,
      amount,
      paymentMethod: 'upi',
      upiId: upiId,
      paymentStatus: 'pending',
      orderStatus: 'pending',
      metadata,
      expiryTime: new Date(Date.now() + 30 * 60 * 1000) // 30 minutes expiry
    });

    await order.save();

    // Generate UPI deep link
    const upiDeepLink = generateUPILink(upiId, amount, userId, serviceType);

    res.status(200).json({
      success: true,
      orderId: order.orderId,
      upiId: upiId,
      amount: amount,
      currency: 'INR',
      upiLink: upiDeepLink,
      message: 'UPI payment request created successfully'
    });

  } catch (error) {
    console.error('Error creating UPI payment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create UPI payment',
      error: error.message
    });
  }
};

// Verify UPI Payment (Client confirmation)
exports.verifyUPIPayment = async (req, res) => {
  try {
    const { orderId, upiId, transactionRef } = req.body;

    // Validate inputs
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      });
    }

    // Find order
    const order = await Order.findOne({ orderId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if order is expired
    if (order.expiryTime && new Date() > order.expiryTime) {
      order.orderStatus = 'expired';
      await order.save();
      return res.status(400).json({
        success: false,
        message: 'Payment request has expired'
      });
    }

    // Update order with payment confirmation
    order.paymentStatus = 'completed';
    order.orderStatus = 'paid';
    if (upiId) order.upiId = upiId;
    if (transactionRef) order.transactionRef = transactionRef;
    order.paidAt = new Date();
    order.updatedAt = new Date();

    await order.save();

    res.status(200).json({
      success: true,
      message: 'UPI Payment verified successfully',
      order: {
        orderId: order.orderId,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        amount: order.amount,
        serviceType: order.serviceType,
        paymentMethod: 'upi',
        paidAt: order.paidAt,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt
      }
    });

  } catch (error) {
    console.error('Error verifying UPI payment:', error);
    res.status(500).json({
      success: false,
      message: 'Payment verification failed',
      error: error.message
    });
  }
};

// Get UPI Payment Status
exports.getUPIPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({ orderId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if order is expired
    const isExpired = order.expiryTime && new Date() > order.expiryTime;

    res.status(200).json({
      success: true,
      orderId: order.orderId,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      amount: order.amount,
      serviceType: order.serviceType,
      paymentMethod: order.paymentMethod || 'upi',
      upiId: order.upiId,
      isExpired: isExpired,
      expiryTime: order.expiryTime,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    });

  } catch (error) {
    console.error('Error getting UPI payment status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get payment status',
      error: error.message
    });
  }
};

// Helper function to generate UPI deep link
function generateUPILink(upiId, amount, userName, description) {
  const params = {
    pa: upiId,
    pn: 'Antigravity%20Digital',
    am: amount,
    tn: `Service%20Payment%20from%20${encodeURIComponent(userName)}`,
    tr: `AGD_${Date.now()}`
  };

  const queryString = Object.keys(params)
    .map(key => `${key}=${params[key]}`)
    .join('&');

  return `upi://pay?${queryString}`;
}

// Get UPI QR Code
exports.generateUPIQRCode = async (req, res) => {
  try {
    const { orderId, upiId, amount } = req.body;

    if (!upiId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'UPI ID and amount are required'
      });
    }

    const upiString = `upi://pay?pa=${upiId}&pn=Antigravity%20Digital&am=${amount}&tn=Service%20Payment`;
    
    res.status(200).json({
      success: true,
      qrCodeData: encodeURIComponent(upiString),
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiString)}`
    });

  } catch (error) {
    console.error('Error generating UPI QR code:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate QR code',
      error: error.message
    });
  }
};
