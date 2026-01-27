import axios from 'axios';

// Base URL for TikTok API (mock for this assignment)
const BASE_URL = 'https://ads.tiktok.com/open_api';
const MOCK_API = '/api/mock'; // For local development

// OAuth Configuration
const CLIENT_ID = import.meta.env.VITE_TIKTOK_CLIENT_ID || 'mock_client_id';
const REDIRECT_URI = `${window.location.origin}/callback`;

export const initiateOAuth = () => {
  const params = new URLSearchParams({
    client_key: CLIENT_ID,
    response_type: 'code',
    scope: 'ads.audience:READ,ads.creative:WRITE,ads.report:READ',
    redirect_uri: REDIRECT_URI,
    state: Math.random().toString(36).substring(7),
  });

  return Promise.resolve(`https://www.tiktok.com/v2/auth/authorize/?${params}`);
};

export const handleOAuthCallback = async (code) => {
  try {
    // Mock token exchange
    const mockToken = `mock_access_token_${Date.now()}`;
    localStorage.setItem('tiktok_access_token', mockToken);
    localStorage.setItem('tiktok_token_expiry', Date.now() + 3600000);
    
    return { access_token: mockToken, expires_in: 3600 };
  } catch (error) {
    throw handleApiError(error);
  }
};

export const validateToken = async (token) => {
  try {
    // Mock validation
    const expiry = localStorage.getItem('tiktok_token_expiry');
    return expiry && Date.now() < parseInt(expiry);
  } catch (error) {
    throw handleApiError(error);
  }
};

export const getUserInfo = async (token) => {
  try {
    // Mock user info
    return {
      id: 'mock_user_123',
      display_name: 'TikTok Creator',
      email: 'creator@example.com',
    };
  } catch (error) {
    throw handleApiError(error);
  }
};

export const validateMusicId = async (musicId) => {
  try {
    // Mock validation
    if (!musicId || musicId.includes('invalid')) {
      throw new Error('Invalid Music ID');
    }
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return musicId.startsWith('MUSIC_') || /^\d+$/.test(musicId);
  } catch (error) {
    throw handleApiError(error);
  }
};

export const submitAd = async (adData) => {
  try {
    const token = localStorage.getItem('tiktok_access_token');
    
    if (!token) {
      throw { response: { status: 401, data: { error: 'Unauthorized' } } };
    }

    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulate different error scenarios
    if (adData.music_option === 'EXISTING_MUSIC' && adData.music_id === '123456') {
      throw {
        response: {
          status: 422,
          data: { error: 'Invalid music ID provided' }
        }
      };
    }

    if (Math.random() < 0.1) { // 10% chance of geo-restriction error
      throw {
        response: {
          status: 403,
          data: { error: 'API not available in this region' }
        }
      };
    }

    return {
      id: `ad_${Date.now()}`,
      status: 'PENDING',
      ...adData,
    };
  } catch (error) {
    throw handleApiError(error);
  }
};

// Error handling utility
export const handleApiError = (error) => {
  const { response } = error;
  
  if (!response) {
    return {
      message: 'Network error. Please check your connection.',
      status: 0,
    };
  }

  const { status, data } = response;
  
  let userMessage = 'An error occurred';
  
  switch (status) {
    case 400:
      userMessage = data.error?.includes('scope') 
        ? 'Missing required permissions. Please reconnect with proper scopes.'
        : 'Invalid request. Please check your inputs.';
      break;
    case 401:
      userMessage = 'Your session has expired. Please reconnect.';
      localStorage.removeItem('tiktok_access_token');
      break;
    case 403:
      userMessage = 'Access restricted. This action is not available in your region.';
      break;
    case 422:
      userMessage = 'Validation failed. Please check your inputs.';
      break;
    case 429:
      userMessage = 'Too many requests. Please try again later.';
      break;
    case 500:
      userMessage = 'TikTok API is currently unavailable. Please try again later.';
      break;
    default:
      userMessage = data?.error || 'An unexpected error occurred';
  }

  return {
    message: userMessage,
    status,
    data,
    original: error,
  };
};

// Create axios instance with interceptors
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tiktok_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(handleApiError(error))
);

export default apiClient;