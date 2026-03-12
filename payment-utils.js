// Payment utility functions for frontend

const PaymentUtils = {
  // Format currency
  formatCurrency: (amount, currency = 'INR') => {
    const symbols = {
      'INR': '₹',
      'USD': '$',
      'EUR': '€'
    };
    return `${symbols[currency] || currency} ${amount.toLocaleString()}`;
  },

  // Format date
  formatDate: (date) => {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  },

  // Get payment status color
  getStatusColor: (status) => {
    const colors = {
      'paid': '#28a745',
      'pending': '#ffc107',
      'failed': '#dc3545',
      'refunded': '#6c757d'
    };
    return colors[status] || '#17a2b8';
  },

  // Get payment status badge
  getStatusBadge: (status) => {
    return `<span style="background: ${PaymentUtils.getStatusColor(status)}; color: white; padding: 5px 10px; border-radius: 3px; font-size: 12px; font-weight: bold;">${status.toUpperCase()}</span>`;
  },

  // Validate email
  isValidEmail: (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  // Format amount to paise (for Razorpay)
  toPaise: (amount) => {
    return Math.round(amount * 100);
  },

  // Convert paise to amount
  fromPaise: (paise) => {
    return (paise / 100).toFixed(2);
  },

  // Save user info to localStorage
  saveUserInfo: (userData) => {
    localStorage.setItem('user', userData.name || 'User');
    localStorage.setItem('userEmail', userData.email || '');
    localStorage.setItem('userId', userData.id || '');
  },

  // Get user info from localStorage
  getUserInfo: () => {
    return {
      name: localStorage.getItem('user') || '',
      email: localStorage.getItem('userEmail') || '',
      id: localStorage.getItem('userId') || ''
    };
  },

  // Check payment eligibility
  canInitiatePayment: () => {
    const user = localStorage.getItem('user');
    const service = localStorage.getItem('currentPaymentService');
    const amount = localStorage.getItem('currentPaymentAmount');
    return !!(user && service && amount);
  },

  // Generate order ID for fallback
  generateOrderId: () => {
    return `ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  // Check if payment is in progress
  isPaymentInProgress: () => {
    const status = localStorage.getItem('paymentStatus');
    return status === 'in-progress';
  },

  // Clear payment data after completion
  clearPaymentData: () => {
    localStorage.removeItem('currentPaymentService');
    localStorage.removeItem('currentPaymentAmount');
    localStorage.removeItem('videoRequest');
    localStorage.removeItem('webRequest');
    localStorage.removeItem('webPurposes');
    localStorage.removeItem('videoPricing');
    localStorage.removeItem('webPricing');
  },

  // Retry payment on failure
  retryPayment: async (backendURL, orderData) => {
    try {
      const response = await fetch(`${backendURL}/api/payments/status/${orderData.orderId}`);
      return await response.json();
    } catch (error) {
      console.error('Retry failed:', error);
      return { success: false, error: error.message };
    }
  },

  // Log payment event
  logPaymentEvent: (event, details) => {
    const timestamp = new Date().toISOString();
    const log = {
      event,
      timestamp,
      details,
      userAgent: navigator.userAgent
    };
    console.log('[Payment Event]', log);
    // Can be sent to analytics service
  },

  // ==================== UPI UTILITIES ====================

  // Validate UPI ID format
  isValidUPI: (upiId) => {
    const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/;
    return upiRegex.test(upiId);
  },

  // Extract UPI ID from UPI string
  extractUPIFromString: (upiString) => {
    const match = upiString.match(/pa=([^&]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  },

  // Generate UPI deep link
  generateUPILink: (upiId, amount, userName, description) => {
    if (!PaymentUtils.isValidUPI(upiId)) {
      console.error('Invalid UPI ID');
      return null;
    }

    const params = {
      pa: upiId,
      pn: 'Antigravity Digital',
      am: amount,
      tn: `${description} from ${userName}`,
      tr: `AGD_${Date.now()}`
    };

    return `upi://pay?` + Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&');
  },

  // Generate QR code URL for UPI
  generateUPIQRCodeURL: (upiId, amount, description = 'Service Payment') => {
    const upiString = `upi://pay?pa=${upiId}&pn=Antigravity%20Digital&am=${amount}&tn=${encodeURIComponent(description)}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiString)}`;
  },

  // Validate UPI payment before confirmation
  validateUPIPayment: (orderId, upiId, amount) => {
    const errors = [];

    if (!orderId) errors.push('Order ID is required');
    if (!upiId || !PaymentUtils.isValidUPI(upiId)) errors.push('Invalid UPI ID');
    if (!amount || amount <= 0) errors.push('Invalid amount');

    return {
      valid: errors.length === 0,
      errors: errors
    };
  },

  // Format UPI payment details for display
  formatUPIPaymentDetails: (payment) => {
    return {
      transactionId: payment.transactionRef || 'N/A',
      upiId: payment.upiId,
      amount: `₹${payment.amount}`,
      timestamp: new Date(payment.paidAt).toLocaleString('en-IN'),
      status: payment.orderStatus.toUpperCase()
    };
  },

  // Create UPI payment record
  createUPIPaymentRecord: (orderId, upiId, amount, serviceType) => {
    return {
      orderId,
      upiId,
      amount,
      serviceType,
      paymentMethod: 'upi',
      timestamp: new Date().toISOString(),
      status: 'pending'
    };
  },

  // Save UPI payment to localStorage
  saveUPIPayment: (payment) => {
    let upiPayments = JSON.parse(localStorage.getItem('upiPayments') || '[]');
    upiPayments.push(payment);
    localStorage.setItem('upiPayments', JSON.stringify(upiPayments));
  },

  // Get UPI payments from localStorage
  getUPIPayments: () => {
    return JSON.parse(localStorage.getItem('upiPayments') || '[]');
  },

  // Check if UPI ID is reachable (basic check)
  canOpenUPIApp: () => {
    return /Android|iPhone|iPad|iPod/.test(navigator.userAgent);
  }
};

// Export for Node.js if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PaymentUtils;
}
