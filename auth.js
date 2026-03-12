// Modern Auth Helper Functions
const API_BASE = 'http://localhost:5000/api';

// Validation
export const validateEmail = (email) => {
  const re = /^\\w+([.-]?\\w+)*@\\w+([.-]?\\w+)*(\\.\\w{2,3})+$/;
  return re.test(email);
};

export const validatePassword = (pass) => pass.length >= 8;

export const validateName = (name) => name.length >= 2 && name.length <= 50;

export const validateSignup = (formData) => {
  const errors = {};
  
  if (!formData.fullName?.trim()) errors.fullName = 'Full name is required';
  else if (!validateName(formData.fullName)) errors.fullName = 'Name must be 2-50 chars';
  
  if (!formData.email?.trim()) errors.email = 'Email is required';
  else if (!validateEmail(formData.email)) errors.email = 'Invalid email format';
  
  if (!formData.password) errors.password = 'Password is required';
  else if (!validatePassword(formData.password)) errors.password = 'Password min 8 chars';
  
  if (formData.confirmPassword !== formData.password) {
    errors.confirmPassword = 'Passwords do not match';
  }
  
  return { isValid: Object.keys(errors).length === 0, errors };
};

export const validateLogin = (formData) => {
  const errors = {};
  
  if (!formData.email?.trim()) errors.email = 'Email required';
  else if (!validateEmail(formData.email)) errors.email = 'Invalid email';
  
  if (!formData.password) errors.password = 'Password required';
  
  return { isValid: Object.keys(errors).length === 0, errors };
};

// API Calls
export const apiCall = async (endpoint, options = {}) => {
  try {
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      credentials: 'include'  // Cookies
    };
    
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      ...config
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'API error');
    }
    
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const signup = (formData) => apiCall('/auth/signup', {
  method: 'POST',
  body: JSON.stringify(formData)
});

export const login = (formData) => apiCall('/auth/login', {
  method: 'POST',
  body: JSON.stringify(formData)
});

export const getMe = () => apiCall('/auth/me');

// Token Management
export const getToken = () => localStorage.getItem('token') || document.cookie.split('; ').find(row => row.startsWith('jwt='))?.split('=')[1];

export const setToken = (token) => {
  localStorage.setItem('token', token);
  // Also set cookie if backend sets httpOnly
};

export const clearAuth = () => {
  localStorage.removeItem('token');
  document.cookie = 'jwt=; Max-Age=0; path=/;';
};

// Check auth status
export const isAuthenticated = async () => {
  try {
    await getMe();
    return true;
  } catch {
    return false;
  }
};

// Show message with animation
export const showMessage = (message, type = 'success') => {
  // Create toast
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => toast.remove(), 4000);
};

// Loading
export const showLoading = (btn) => {
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Loading...';
};

export const hideLoading = (btn, originalText) => {
  btn.disabled = false;
  btn.innerHTML = originalText;
};

