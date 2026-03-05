/**
 * Frontend API Service
 * 
 * Centralized HTTP client for all backend API calls
 * Handles authentication with JWT tokens
 * Provides methods for:
 * - Product browsing and filtering
 * - Shopping cart management
 * - Order placement and tracking
 * - User authentication and profile
 * - Chat/messaging functionality
 * - Contact form submissions
 * 
 * Base URL: http://localhost:5000/api
 * 
 * Note: For production, update VITE_API_BASE in .env to production backend URL
 */

// 🌍 API Service
// Centralized API calls to backend

// ✅ Use relative path for proxying (Vite proxy handles this in dev)
// For production, update VITE_API_BASE in .env to production backend URL

// determine base URL; proxy configuration will forward '/api' to backend when using relative paths
const API_BASE =
  import.meta.env.VITE_API_BASE ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5001/api';

// debug output so it's clear which address is being used
console.log('✅ Frontend API Base URL:', API_BASE);

// ============================================
// PRODUCTS
// ============================================

export const productAPI = {
  // Get all products with filters
  getAll: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    // 🔄 Add timestamp to bust cache and force fresh data
    params.append('_t', Date.now());
    
    const url = `${API_BASE}/products?${params}`;
    console.log('🔵 [PRODUCTS] Fetching from:', url);
    
    try {
      const response = await fetch(url);
      console.log('🟢 [PRODUCTS] Response status:', response.status, response.statusText);
      const data = await response.json();
      console.log('🟢 [PRODUCTS] Data received:', data);
      return data;
    } catch (error) {
      console.error('🔴 [PRODUCTS] Fetch error:', error);
      throw error;
    }
  },

  // Get single product
  getById: async (id) => {
    const url = `${API_BASE}/products/${id}?_t=${Date.now()}`;
    try {
      const response = await fetch(url);
      const data = await response.json();
      console.log('🟢 [PRODUCT_BY_ID] Data received:', data);
      return data;
    } catch (error) {
      console.error('🔴 [PRODUCT_BY_ID] Fetch error:', error);
      throw error;
    }
  },

  // Get by category
  getByCategory: async (category) => {
    const url = `${API_BASE}/products/category/${category}?_t=${Date.now()}`;
    try {
      const response = await fetch(url);
      const data = await response.json();
      console.log('🟢 [PRODUCTS_BY_CATEGORY]', category, ':', data);
      return data;
    } catch (error) {
      console.error('🔴 [PRODUCTS_BY_CATEGORY] Fetch error:', error);
      throw error;
    }
  },

  // Get categories
  getCategories: async () => {
    // try the dedicated categories endpoint first
    try {
      const resp = await fetch(`${API_BASE}/categories/active`);
      if (resp.ok) {
        console.log('🔵 [CATEGORIES] fetched from /categories/active');
        return await resp.json();
      }
      console.warn('⚠️ [CATEGORIES] /categories/active returned', resp.status, resp.statusText);
    } catch (e) {
      console.warn('⚠️ [CATEGORIES] error fetching /categories/active', e.message);
    }

    // fallback to old products-based route for compatibility
    console.log('🔁 [CATEGORIES] falling back to /products/list/categories');
    const response = await fetch(`${API_BASE}/products/list/categories`);
    return response.json();
  }
};

// ============================================
// CART
// ============================================

export const cartAPI = {
  // Get cart
  get: async (userId) => {
    const response = await fetch(`${import.meta.env.VITE_API_BASE}/cart/${userId}`);
    return response.json();
  },

  // Add to cart
  add: async (data, token = null) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${import.meta.env.VITE_API_BASE}/cart/add`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data)
    });
    return response.json();
  },

  // Remove from cart
  remove: async (data, token = null) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${import.meta.env.VITE_API_BASE}/cart/remove`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data)
    });
    return response.json();
  },

  // Update quantity
  update: async (data, token = null) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${import.meta.env.VITE_API_BASE}/cart/update`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data)
    });
    return response.json();
  },

  // Clear cart
  clear: async (userId) => {
    const response = await fetch(`${import.meta.env.VITE_API_BASE}/cart/clear/${userId}`, {
      method: 'POST'
    });
    return response.json();
  }
};

// ============================================
// ORDERS
// ============================================

export const orderAPI = {
  // Create order
  create: async (data) => {
    const response = await fetch(`${import.meta.env.VITE_API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  // Get order by ID
  getById: async (id) => {
    const response = await fetch(`${import.meta.env.VITE_API_BASE}/orders/${id}`);
    return response.json();
  },

  // Get user orders
  getUserOrders: async (userId) => {
    const response = await fetch(`${import.meta.env.VITE_API_BASE}/orders/user/${userId}`);
    return response.json();
  }
};

// ============================================
// AUTH
// ============================================

export const authAPI = {
  // Register
  register: async (data) => {
    const response = await fetch(`${import.meta.env.VITE_API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  // Get profile
  getProfile: async (token) => {
    const response = await fetch(`${import.meta.env.VITE_API_BASE}/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.json();
  },

  // Update profile
  updateProfile: async (data, token) => {
    const response = await fetch(`${import.meta.env.VITE_API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    return response.json();
  }
};

// ============================================
// CHAT
// ============================================

export const chatAPI = {
  // Send message
  sendMessage: async (data, token = null) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${import.meta.env.VITE_API_BASE}/chat/send`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to send message');
    }

    return response.json();
  },

  // Get conversation
  getConversation: async (conversationId) => {
    const response = await fetch(`${import.meta.env.VITE_API_BASE}/chat/conversation/${conversationId}`);
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to fetch conversation');
    }

    return response.json();
  }
};

// ============================================
// CONTACT
// ============================================

export const contactAPI = {
  // Submit form
  submit: async (data) => {
    const response = await fetch(`${import.meta.env.VITE_API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  }
};
