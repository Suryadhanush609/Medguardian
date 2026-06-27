/* Utility Functions */

// LocalStorage helpers
const storage = {
  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error reading from storage: ${key}`, error);
      return defaultValue;
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing to storage: ${key}`, error);
    }
  },
  remove: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing from storage: ${key}`, error);
    }
  },
  clear: () => {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing storage', error);
    }
  }
};

// DOM utilities
const dom = {
  query: (selector) => document.querySelector(selector),
  queryAll: (selector) => document.querySelectorAll(selector),
  create: (tag, options = {}) => {
    const element = document.createElement(tag);
    if (options.class) element.className = options.class;
    if (options.id) element.id = options.id;
    if (options.html) element.innerHTML = options.html;
    if (options.text) element.textContent = options.text;
    if (options.attrs) {
      Object.keys(options.attrs).forEach(key => {
        element.setAttribute(key, options.attrs[key]);
      });
    }
    return element;
  },
  addClass: (element, className) => element.classList.add(className),
  removeClass: (element, className) => element.classList.remove(className),
  toggleClass: (element, className) => element.classList.toggle(className),
  hasClass: (element, className) => element.classList.contains(className),
  setAttr: (element, key, value) => element.setAttribute(key, value),
  getAttr: (element, key) => element.getAttribute(key),
  on: (element, event, handler) => {
    if (Array.isArray(element)) {
      element.forEach(el => el.addEventListener(event, handler));
    } else {
      element.addEventListener(event, handler);
    }
  },
  off: (element, event, handler) => element.removeEventListener(event, handler),
  show: (element) => element.style.display = '',
  hide: (element) => element.style.display = 'none',
  html: (element, html) => element.innerHTML = html,
  text: (element, text) => element.textContent = text,
  append: (parent, child) => {
    if (Array.isArray(child)) {
      child.forEach(c => parent.appendChild(c));
    } else {
      parent.appendChild(child);
    }
  },
  remove: (element) => element.remove(),
  empty: (element) => element.innerHTML = ''
};

// Format utilities
const format = {
  currency: (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  },
  number: (num, decimals = 0) => {
    return Number(num).toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  },
  date: (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  },
  time: (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  },
  datetime: (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US') + ' ' + d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  },
  percentage: (value, total) => {
    return Math.round((value / total) * 100) + '%';
  }
};

// Validation utilities
const validate = {
  required: (value) => value !== null && value !== undefined && value !== '',
  email: (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
  password: (password) => password && password.length >= 6,
  phone: (phone) => /^\d{10,}$/.test(phone.replace(/\D/g, '')),
  number: (value) => !isNaN(value) && value !== '',
  positive: (value) => Number(value) > 0,
  minLength: (value, length) => value && value.length >= length,
  maxLength: (value, length) => !value || value.length <= length,
  match: (value1, value2) => value1 === value2,
  custom: (value, pattern) => pattern.test(value)
};

// String Utilities
const strings = {
  // Levenshtein distance for fuzzy search
  levenshtein: (a, b) => {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;

    const matrix = [];

    // increment along the first column of each row
    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }

    // increment each column in the first row
    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }

    // Fill in the rest of the matrix
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            Math.min(
              matrix[i][j - 1] + 1, // insertion
              matrix[i - 1][j] + 1  // deletion
            )
          );
        }
      }
    }

    return matrix[b.length][a.length];
  }
};

// Debounce function
const debounce = (func, delay = 300) => {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
};

// Throttle function
const throttle = (func, limit = 300) => {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Request helper
const request = async (url, options = {}) => {
  try {
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };
    const response = await fetch(url, config);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Request failed:', error);
    throw error;
  }
};

// Array utilities
const array = {
  unique: (arr) => [...new Set(arr)],
  flatten: (arr) => arr.flat(Infinity),
  chunk: (arr, size) => {
    const chunks = [];
    for (let i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size));
    }
    return chunks;
  },
  groupBy: (arr, key) => {
    return arr.reduce((groups, item) => {
      const k = item[key];
      groups[k] = groups[k] || [];
      groups[k].push(item);
      return groups;
    }, {})
  },
  sortBy: (arr, key, desc = false) => {
    return [...arr].sort((a, b) => {
      const aVal = a[key];
      const bVal = b[key];
      if (desc) return bVal > aVal ? 1 : -1;
      return aVal > bVal ? 1 : -1;
    });
  }
};

// Delay function
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

console.log('Utilities loaded');
