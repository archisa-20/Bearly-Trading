import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1'; // Connected to backend

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => {
    // Update last activity timestamp on successful requests
    localStorage.setItem('lastActivity', Date.now().toString());
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Only logout if token is actually invalid, not just on any 401
      const token = localStorage.getItem('token');
      if (!token) {
        localStorage.removeItem('user');
        window.location.href = '/login';
      } else {
        // Token exists but was rejected - clear everything
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (username, email, password) =>
    api.post('/users/register', { username, email, password }),
  
  login: (username, password) =>
    api.post('/users/login', { username, password }),
  
  getCurrentUser: () =>
    api.get('/users/me'),
  
  updateProfile: (data) =>
    api.put('/users/me', data),
};

// Trading API
export const tradingAPI = {
  executeTrade: (data) =>
    api.post('/trading/trade', data),
  
  getTradeHistory: (limit = 50) =>
    api.get(`/trading/history?limit=${limit}`),
  
  getQuote: (symbol) =>
    api.get(`/trading/quote/${symbol}`),
  
  getStockQuote: (symbol) =>
    api.get(`/trading/quote/${symbol}`),
};

// Portfolio API
export const portfolioAPI = {
  getPortfolio: () =>
    api.get('/portfolio/me'),
  
  getMyPortfolio: () =>
    api.get('/portfolio/me'),
  
  getUserPortfolio: (userId) =>
    api.get(`/portfolio/${userId}`),
};

// Leaderboard API
export const leaderboardAPI = {
  getLeaderboard: (limit = 10) =>
    api.get(`/leaderboard/?limit=${limit}`),
};

// Learning API
export const learningAPI = {
  getAllModules: () =>
    api.get('/learning/modules'),
  
  getModuleById: (id) =>
    api.get(`/learning/modules/${id}`),
  
  getModulesByDifficulty: (difficulty) =>
    api.get(`/learning/modules/difficulty/${difficulty}`),
};

// Achievements API
export const achievementsAPI = {
  getAllAchievements: () =>
    api.get('/achievements/all'),
  
  getMyProgress: () =>
    api.get('/achievements/me'),
  
  getUnlocked: () =>
    api.get('/achievements/unlocked'),
  
  checkAchievements: () =>
    api.post('/achievements/check'),
};

// Challenges API
export const challengesAPI = {
  getAllChallenges: () =>
    api.get('/challenges/all'),
  
  getDailyChallenges: () =>
    api.get('/challenges/daily'),
  
  getWeeklyChallenges: () =>
    api.get('/challenges/weekly'),
  
  getSpecialChallenges: () =>
    api.get('/challenges/special'),
  
  checkChallenges: () =>
    api.post('/challenges/check'),
};

export default api;
