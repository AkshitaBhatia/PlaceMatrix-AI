/**
 * API Fetch Helper Module for Placement Management System
 */
const API = {
  baseUrl: '/api',

  getToken() {
    return localStorage.getItem('placement_token');
  },

  setToken(token) {
    localStorage.setItem('placement_token', token);
  },

  clearToken() {
    localStorage.removeItem('placement_token');
    localStorage.removeItem('placement_user');
  },

  getUser() {
    try {
      return JSON.parse(localStorage.getItem('placement_user'));
    } catch (e) {
      return null;
    }
  },

  setUser(user) {
    localStorage.setItem('placement_user', JSON.stringify(user));
  },

  async request(endpoint, method = 'GET', body = null) {
    const headers = {
      'Content-Type': 'application/json'
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      method,
      headers
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Server request failed.');
      }

      return data;
    } catch (err) {
      console.error(`API Error (${method} ${endpoint}):`, err);
      throw err;
    }
  },

  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span>${type === 'success' ? '✅' : type === 'error' ? '⚠️' : 'ℹ️'}</span>
      <span>${message}</span>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 4000);
  }
};
