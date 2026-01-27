/**
 * Main API service that switches between real and mock APIs
 */

import mockApiService from "./mockApi";

// Configuration
const USE_MOCK_API =
  import.meta.env.VITE_USE_MOCK_API === "true" ||
  process.env.NODE_ENV === "development";

// Real API configuration (if available)
const REAL_API_BASE =
  import.meta.env.VITE_API_BASE_URL || "https://api.tiktok.com";
const REAL_CLIENT_ID = import.meta.env.VITE_TIKTOK_CLIENT_ID;

// Helper function to get stored token
const getStoredToken = () => {
  return localStorage.getItem("tiktok_access_token");
};

// Helper function to set token
const setStoredToken = (tokenData) => {
  localStorage.setItem("tiktok_access_token", tokenData.access_token);
  localStorage.setItem(
    "tiktok_token_expiry",
    Date.now() + tokenData.expires_in * 1000,
  );
  localStorage.setItem("tiktok_refresh_token", tokenData.refresh_token);
};

// Error handler
const handleApiError = (error) => {
  console.error("API Error:", error);

  // Network error
  if (!error.response) {
    return {
      message: "Network error. Please check your connection.",
      status: 0,
      retryable: true,
    };
  }

  const { status, data } = error.response;

  let userMessage = "An error occurred";
  let retryable = false;

  switch (status) {
    case 400:
      if (data.error === "invalid_grant") {
        userMessage = "Invalid authorization code. Please try reconnecting.";
        retryable = true;
      } else {
        userMessage = data.error_description || "Invalid request";
      }
      break;

    case 401:
      userMessage = "Your session has expired. Please reconnect.";
      localStorage.removeItem("tiktok_access_token");
      retryable = true;
      break;

    case 403:
      userMessage =
        data.error === "geo_restricted"
          ? "This feature is not available in your region."
          : "Access forbidden. Please check your permissions.";
      break;

    case 404:
      userMessage = "Resource not found.";
      break;

    case 422:
      userMessage = "Validation failed. Please check your inputs.";
      if (data.details) {
        // Return validation details for form errors
        return {
          message: userMessage,
          status,
          details: data.details,
          validation: true,
        };
      }
      break;

    case 429:
      userMessage = "Too many requests. Please try again later.";
      retryable = true;
      break;

    case 500:
    case 502:
    case 503:
    case 504:
      userMessage =
        "TikTok API is currently unavailable. Please try again later.";
      retryable = true;
      break;

    default:
      userMessage =
        data?.message ||
        data?.error_description ||
        "An unexpected error occurred";
  }

  return {
    message: userMessage,
    status,
    retryable,
    data,
  };
};

// Real API implementation (simplified - would be more complex in production)
const realApi = {
  initiateOAuth: () => {
    const params = new URLSearchParams({
      client_key: REAL_CLIENT_ID,
      response_type: "code",
      scope:
        "ads.audience:READ,ads.creative:WRITE,ads.report:READ,user.info.basic",
      redirect_uri: `${window.location.origin}/callback`,
      state: Math.random().toString(36).substring(7),
    });

    return `https://www.tiktok.com/v2/auth/authorize/?${params}`;
  },

  handleOAuthCallback: async (code) => {
    // In production, this would be handled by a backend server
    console.warn("Real OAuth callback would require backend server");
    return mockApiService.handleOAuthCallback(code);
  },

  validateToken: async (token) => {
    // In production, validate with TikTok API
    return mockApiService.validateToken(token);
  },
};

// Main API service that switches between real and mock
const apiService = {
  // OAuth
  initiateOAuth: () => {
    return USE_MOCK_API
      ? mockApiService.initiateOAuth()
      : realApi.initiateOAuth();
  },

  handleOAuthCallback: async (code) => {
    try {
      const tokenData = USE_MOCK_API
        ? await mockApiService.handleOAuthCallback(code)
        : await realApi.handleOAuthCallback(code);

      setStoredToken(tokenData);
      return tokenData;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  validateToken: async () => {
    const token = getStoredToken();
    if (!token) {
      throw { status: 401, message: "No token found" };
    }

    try {
      return USE_MOCK_API
        ? await mockApiService.validateToken(token)
        : await realApi.validateToken(token);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // User
  getUserInfo: async () => {
    const token = getStoredToken();
    if (!token) throw { status: 401, message: "No token found" };

    try {
      return await mockApiService.getUserInfo(token);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Music
  validateMusicId: async (musicId) => {
    const token = getStoredToken();
    if (!token) throw { status: 401, message: "No token found" };

    try {
      return await mockApiService.validateMusicId(musicId, token);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  searchMusic: async (query) => {
    const token = getStoredToken();
    if (!token) throw { status: 401, message: "No token found" };

    try {
      return await mockApiService.searchMusic(query, token);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  uploadMusic: async (fileData) => {
    const token = getStoredToken();
    if (!token) throw { status: 401, message: "No token found" };

    try {
      return await mockApiService.uploadMusic(fileData, token);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Ads
  createAd: async (adData) => {
    const token = getStoredToken();
    if (!token) throw { status: 401, message: "No token found" };

    try {
      return await mockApiService.createAd(adData, token);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  getAds: async (options = {}) => {
    const token = getStoredToken();
    if (!token) throw { status: 401, message: "No token found" };

    try {
      return await mockApiService.getAds(token, options);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  getAdAnalytics: async (adId, timeframe = "LAST_7_DAYS") => {
    const token = getStoredToken();
    if (!token) throw { status: 401, message: "No token found" };

    try {
      return await mockApiService.getAdAnalytics(adId, token, timeframe);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Business
  getBusinessAccount: async () => {
    const token = getStoredToken();
    if (!token) throw { status: 401, message: "No token found" };

    try {
      return await mockApiService.getBusinessAccount(token);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Utility
  clearData: () => {
    localStorage.removeItem("tiktok_access_token");
    localStorage.removeItem("tiktok_token_expiry");
    localStorage.removeItem("tiktok_refresh_token");

    if (USE_MOCK_API) {
      return mockApiService.clearMockData();
    }

    return Promise.resolve({ success: true });
  },

  getStats: () => {
    if (USE_MOCK_API) {
      return mockApiService.getMockStats();
    }

    return Promise.resolve({ message: "Stats only available in mock mode" });
  },

  simulateError: (errorType) => {
    if (USE_MOCK_API) {
      return mockApiService.simulateError(errorType);
    }

    return Promise.reject({
      message: "Error simulation only available in mock mode",
    });
  },
};

export default apiService;

// Export individual functions for backward compatibility
export const initiateOAuth = () => apiService.initiateOAuth();
export const handleOAuthCallback = (code) =>
  apiService.handleOAuthCallback(code);
export const validateToken = () => apiService.validateToken();
export const getUserInfo = () => apiService.getUserInfo();
export const validateMusicId = (musicId) => apiService.validateMusicId(musicId);
export const createAd = (adData) => apiService.createAd(adData);
export const getAds = (options) => apiService.getAds(options);
export const getAdAnalytics = (adId, timeframe) =>
  apiService.getAdAnalytics(adId, timeframe);
export const clearData = () => apiService.clearData();
