/**
 * MedGuardian Authentication Service
 * Shared across User, Pharmacist, and Delivery Agent portals
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Store authentication state in localStorage
const AUTH_TOKEN_KEY = 'medguardian_token';
const USER_DATA_KEY = 'medguardian_user';

class AuthService {
  /**
   * Login user/pharmacist/delivery agent
   * @param {string} email - User email
   * @param {string} phone - User phone (optional, for users)
   * @param {string} password - User password
   * @param {string} role - user | pharmacist | delivery_agent
   */
  static async login(email, phone, password, role) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email || undefined,
          phone: phone || undefined,
          password,
          role
        })
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Login failed');
      }

      // Store token and user data
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      localStorage.setItem(USER_DATA_KEY, JSON.stringify(data.user));

      return {
        success: true,
        token: data.token,
        user: data.user
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error.message
      };
    }
  }

  /**
   * Register new user
   * @param {object} userData - User registration data
   */
  static async register(userData) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Registration failed');
      }

      // Store token and user data
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      localStorage.setItem(USER_DATA_KEY, JSON.stringify(data.user));

      return {
        success: true,
        token: data.token,
        user: data.user
      };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: error.message
      };
    }
  }

  /**
   * Logout user
   */
  static logout() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USER_DATA_KEY);
    return {
      success: true,
      message: 'Logged out successfully'
    };
  }

  /**
   * Get current authentication token
   */
  static getToken() {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  }

  /**
   * Get current user data
   */
  static getCurrentUser() {
    const userStr = localStorage.getItem(USER_DATA_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated() {
    return !!this.getToken() && !!this.getCurrentUser();
  }

  /**
   * Get authorization headers
   */
  static getAuthHeaders() {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  /**
   * Make authenticated API call
   */
  static async apiCall(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers
      }
    });

    const data = await response.json();

    if (!response.ok) {
      // If 401, token might be expired
      if (response.status === 401) {
        this.logout();
        window.location.href = '/login';
      }
      throw new Error(data.message || 'API request failed');
    }

    return data;
  }
}

export default AuthService;
