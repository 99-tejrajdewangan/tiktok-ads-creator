/**
 * Mock API Service for TikTok Ads Creation Flow
 * Simulates real API responses for development and testing
 */

// Simulated database
const mockDatabase = {
  users: {},
  ads: [],
  music: [],
  tokens: {},
  sessions: {}
};

// Initialize with some mock data
const initializeMockData = () => {
  mockDatabase.music = [
    { id: 'MUSIC_123456', title: 'Trendy Beat 2024', artist: 'DJ TikTok', duration: 30 },
    { id: 'MUSIC_789012', title: 'Viral Sound', artist: 'Trend Setter', duration: 15 },
    { id: 'MUSIC_345678', title: 'Chill Vibes', artist: 'LoFi Creator', duration: 60 },
    { id: 'MUSIC_901234', title: 'Epic Background', artist: 'Sound Master', duration: 45 },
    { id: 'MUSIC_567890', title: 'Upbeat Commercial', artist: 'Ad Music Pro', duration: 20 },
  ];

  mockDatabase.ads = [
    {
      id: 'ad_001',
      campaignName: 'Summer Sale Launch',
      objective: 'CONVERSIONS',
      adText: 'Get 50% off on summer collection! Limited time offer.',
      cta: 'SHOP_NOW',
      music_option: 'EXISTING_MUSIC',
      music_id: 'MUSIC_123456',
      status: 'ACTIVE',
      created_at: '2024-01-15T10:30:00Z',
      impressions: 45000,
      clicks: 1500,
      spend: 450
    },
    {
      id: 'ad_002',
      campaignName: 'Brand Awareness Campaign',
      objective: 'TRAFFIC',
      adText: 'Discover our new eco-friendly products. Sustainable living starts here.',
      cta: 'LEARN_MORE',
      music_option: 'UPLOAD_MUSIC',
      music_id: 'MUSIC_CUSTOM_001',
      status: 'PENDING',
      created_at: '2024-01-20T14:20:00Z',
      impressions: 0,
      clicks: 0,
      spend: 0
    }
  ];
};

// Simulate API delay
const simulateDelay = (min = 300, max = 1500) => {
  return new Promise(resolve => 
    setTimeout(resolve, Math.random() * (max - min) + min)
  );
};

// Generate mock error based on probability
const shouldThrowError = (errorType) => {
  const errorProbabilities = {
    NETWORK: 0.05,      // 5% chance of network error
    AUTH: 0.03,         // 3% chance of auth error
    VALIDATION: 0.08,   // 8% chance of validation error
    GEO_RESTRICTED: 0.02, // 2% chance of geo restriction
    SERVER: 0.01,       // 1% chance of server error
    RATE_LIMIT: 0.04    // 4% chance of rate limiting
  };

  return Math.random() < errorProbabilities[errorType];
};

// Mock API Error Responses
const mockApiErrors = {
  NETWORK: {
    status: 0,
    message: 'Network error. Please check your internet connection.',
    retryable: true
  },
  AUTH: {
    status: 401,
    error: 'invalid_token',
    message: 'Invalid or expired access token',
    details: 'The access token provided is invalid or has expired.'
  },
  GEO_RESTRICTED: {
    status: 403,
    error: 'geo_restricted',
    message: 'Service unavailable in your region',
    details: 'This feature is not available in your current location.'
  },
  VALIDATION: {
    status: 422,
    error: 'validation_error',
    message: 'Validation failed',
    details: {}
  },
  SERVER: {
    status: 500,
    error: 'internal_server_error',
    message: 'Internal server error',
    details: 'Please try again later.'
  },
  RATE_LIMIT: {
    status: 429,
    error: 'rate_limit_exceeded',
    message: 'Too many requests',
    details: 'Please wait before making another request.'
  }
};

// Mock TikTok OAuth API
export const mockTikTokOAuth = {
  // Get OAuth authorization URL
  getAuthUrl: () => {
    const params = new URLSearchParams({
      client_key: 'mock_client_id',
      response_type: 'code',
      scope: 'ads.audience:READ,ads.creative:WRITE,ads.report:READ,user.info.basic',
      redirect_uri: `${window.location.origin}/callback`,
      state: Math.random().toString(36).substring(7)
    });
    
    return `https://www.tiktok.com/mock/v2/auth/authorize/?${params}`;
  },

  // Exchange authorization code for access token
  exchangeCodeForToken: async (code) => {
    await simulateDelay(800, 1200);
    
    if (shouldThrowError('NETWORK')) {
      throw mockApiErrors.NETWORK;
    }
    
    if (code === 'invalid_code' || !code) {
      throw {
        status: 400,
        error: 'invalid_grant',
        message: 'Invalid authorization code'
      };
    }
    
    const accessToken = `mock_access_token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const refreshToken = `mock_refresh_token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    mockDatabase.tokens[accessToken] = {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 3600,
      scope: 'ads.audience:READ ads.creative:WRITE',
      token_type: 'Bearer',
      created_at: Date.now(),
      user_id: 'mock_user_001'
    };
    
    return mockDatabase.tokens[accessToken];
  },

  // Validate access token
  validateToken: async (token) => {
    await simulateDelay(200, 500);
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    const tokenData = mockDatabase.tokens[token];
    const isExpired = Date.now() - tokenData.created_at > tokenData.expires_in * 1000;
    
    if (isExpired) {
      delete mockDatabase.tokens[token];
      throw mockApiErrors.AUTH;
    }
    
    return { valid: true, expires_in: tokenData.expires_in };
  },

  // Refresh access token
  refreshToken: async (refreshToken) => {
    await simulateDelay(800, 1200);
    
    // Find token by refresh token
    const oldToken = Object.values(mockDatabase.tokens).find(t => t.refresh_token === refreshToken);
    
    if (!oldToken) {
      throw mockApiErrors.AUTH;
    }
    
    const newAccessToken = `mock_access_token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    mockDatabase.tokens[newAccessToken] = {
      ...oldToken,
      access_token: newAccessToken,
      created_at: Date.now()
    };
    
    delete mockDatabase.tokens[oldToken.access_token];
    
    return mockDatabase.tokens[newAccessToken];
  }
};

// Mock TikTok Ads API
export const mockTikTokAdsApi = {
  // Get user information
  getUserInfo: async (token) => {
    await simulateDelay(400, 800);
    
    if (shouldThrowError('AUTH')) {
      throw mockApiErrors.AUTH;
    }
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    return {
      id: 'mock_user_001',
      display_name: 'TikTok Advertiser',
      email: 'advertiser@example.com',
      avatar: 'https://i.pravatar.cc/150?img=1',
      ad_accounts: [
        {
          id: 'act_123456789',
          name: 'Main Business Account',
          currency: 'USD',
          timezone: 'America/New_York',
          balance: 1500.00
        },
        {
          id: 'act_987654321',
          name: 'Test Campaign Account',
          currency: 'EUR',
          timezone: 'Europe/London',
          balance: 500.00
        }
      ],
      business_center: {
        id: 'bc_001',
        name: 'Digital Marketing Inc.'
      }
    };
  },

  // Get ad accounts
  getAdAccounts: async (token) => {
    await simulateDelay(300, 700);
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    return {
      data: [
        {
          id: 'act_123456789',
          name: 'Primary Ad Account',
          currency: 'USD',
          timezone: 'America/New_York',
          status: 'ACTIVE'
        },
        {
          id: 'act_987654321',
          name: 'Secondary Ad Account',
          currency: 'EUR',
          timezone: 'Europe/Paris',
          status: 'ACTIVE'
        }
      ],
      total: 2
    };
  },

  // Validate music ID
  validateMusicId: async (musicId, token) => {
    await simulateDelay(600, 1000);
    
    if (shouldThrowError('GEO_RESTRICTED')) {
      throw mockApiErrors.GEO_RESTRICTED;
    }
    
    if (shouldThrowError('NETWORK')) {
      throw mockApiErrors.NETWORK;
    }
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    // Simulate geo restriction for specific music IDs
    if (musicId === 'MUSIC_RESTRICTED') {
      throw {
        status: 403,
        error: 'geo_restricted',
        message: 'This music is not available in your region',
        details: 'Content rights restrictions prevent playback in your location.'
      };
    }
    
    // Simulate invalid music ID
    if (musicId === 'INVALID_MUSIC' || !musicId || musicId.length < 3) {
      throw {
        status: 422,
        error: 'invalid_music_id',
        message: 'Invalid Music ID',
        details: 'The provided Music ID is invalid or does not exist.'
      };
    }
    
    // Simulate rate limiting
    if (shouldThrowError('RATE_LIMIT')) {
      throw mockApiErrors.RATE_LIMIT;
    }
    
    // Check if music exists in mock database
    const existingMusic = mockDatabase.music.find(m => m.id === musicId);
    
    if (existingMusic) {
      return {
        valid: true,
        music_id: musicId,
        title: existingMusic.title,
        artist: existingMusic.artist,
        duration: existingMusic.duration,
        cover_url: 'https://picsum.photos/200/200',
        is_licensed: true
      };
    }
    
    // Generate mock music data for valid-looking IDs
    if (musicId.startsWith('MUSIC_') || /^\d{9,}$/.test(musicId)) {
      const mockMusic = {
        id: musicId,
        title: `Track ${musicId.substring(0, 6)}`,
        artist: 'TikTok Creator',
        duration: Math.floor(Math.random() * 60) + 15, // 15-75 seconds
        cover_url: `https://picsum.photos/200/200?random=${Math.random()}`,
        is_licensed: Math.random() > 0.2 // 80% chance of being licensed
      };
      
      // Add to mock database for future reference
      mockDatabase.music.push(mockMusic);
      
      return {
        valid: true,
        ...mockMusic
      };
    }
    
    throw {
      status: 422,
      error: 'invalid_music_id',
      message: 'Invalid Music ID format',
      details: 'Music ID must start with "MUSIC_" or be a 9+ digit number.'
    };
  },

  // Search music library
  searchMusic: async (query, token) => {
    await simulateDelay(800, 1500);
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    if (shouldThrowError('RATE_LIMIT')) {
      throw mockApiErrors.RATE_LIMIT;
    }
    
    const results = mockDatabase.music.filter(music =>
      music.title.toLowerCase().includes(query.toLowerCase()) ||
      music.artist.toLowerCase().includes(query.toLowerCase())
    );
    
    return {
      data: results.slice(0, 10), // Limit to 10 results
      total: results.length,
      has_more: results.length > 10,
      next_cursor: results.length > 10 ? 'next_page_token' : null
    };
  },

  // Upload custom music (simulated)
  uploadMusic: async (fileData, token) => {
    await simulateDelay(2000, 4000); // Longer delay for upload
    
    if (shouldThrowError('NETWORK')) {
      throw mockApiErrors.NETWORK;
    }
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    // Simulate file validation errors
    if (fileData.name && fileData.name.includes('invalid')) {
      throw {
        status: 422,
        error: 'invalid_file',
        message: 'Invalid audio file',
        details: 'The uploaded file is not a valid audio format or is corrupted.'
      };
    }
    
    // Simulate file size limit
    if (fileData.size && fileData.size > 50 * 1024 * 1024) { // 50MB
      throw {
        status: 422,
        error: 'file_too_large',
        message: 'File size exceeds limit',
        details: 'Maximum file size is 50MB.'
      };
    }
    
    const musicId = `MUSIC_CUSTOM_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    
    const customMusic = {
      id: musicId,
      title: fileData.name?.replace(/\.[^/.]+$/, "") || 'Custom Upload',
      artist: 'Your Brand',
      duration: Math.floor(Math.random() * 120) + 30, // 30-150 seconds
      cover_url: 'https://picsum.photos/200/200?random=custom',
      is_licensed: true,
      is_custom: true,
      upload_date: new Date().toISOString(),
      status: 'PROCESSING'
    };
    
    // Simulate processing delay
    setTimeout(() => {
      const musicIndex = mockDatabase.music.findIndex(m => m.id === musicId);
      if (musicIndex > -1) {
        mockDatabase.music[musicIndex].status = 'READY';
      }
    }, 5000);
    
    mockDatabase.music.push(customMusic);
    
    return {
      music_id: musicId,
      upload_id: `upload_${Date.now()}`,
      status: 'PROCESSING',
      estimated_completion: new Date(Date.now() + 5000).toISOString()
    };
  },

  // Create new ad
  createAd: async (adData, token) => {
    await simulateDelay(1500, 2500); // Longer delay for ad creation
    
    if (shouldThrowError('NETWORK')) {
      throw mockApiErrors.NETWORK;
    }
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    // Validate required fields
    const validationErrors = {};
    
    if (!adData.campaignName || adData.campaignName.trim().length < 3) {
      validationErrors.campaignName = 'Campaign name must be at least 3 characters';
    }
    
    if (!adData.adText || adData.adText.trim().length === 0) {
      validationErrors.adText = 'Ad text is required';
    } else if (adData.adText.length > 100) {
      validationErrors.adText = 'Ad text must be 100 characters or less';
    }
    
    if (!adData.cta) {
      validationErrors.cta = 'Call to Action is required';
    }
    
    // Validate music based on objective
    if (adData.objective === 'CONVERSIONS' && adData.music_option === 'NO_MUSIC') {
      validationErrors.music = 'Music is required for Conversions objective';
    }
    
    if (adData.music_option === 'EXISTING_MUSIC' && !adData.music_id) {
      validationErrors.music = 'Music ID is required for Existing Music option';
    }
    
    // Check for invalid music ID
    if (adData.music_option === 'EXISTING_MUSIC' && adData.music_id === 'INVALID_MUSIC') {
      validationErrors.music = 'Invalid Music ID. Please use a valid TikTok Music ID.';
    }
    
    // Simulate geo restriction for certain campaign names
    if (adData.campaignName.toLowerCase().includes('restricted') || 
        adData.campaignName.toLowerCase().includes('blocked')) {
      throw mockApiErrors.GEO_RESTRICTED;
    }
    
    if (Object.keys(validationErrors).length > 0) {
      throw {
        status: 422,
        error: 'validation_error',
        message: 'Validation failed',
        details: validationErrors
      };
    }
    
    // Simulate server error
    if (shouldThrowError('SERVER')) {
      throw mockApiErrors.SERVER;
    }
    
    // Simulate rate limiting
    if (shouldThrowError('RATE_LIMIT')) {
      throw mockApiErrors.RATE_LIMIT;
    }
    
    const adId = `ad_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newAd = {
      id: adId,
      ...adData,
      status: 'PENDING_REVIEW',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ad_account_id: 'act_123456789',
      preview_url: `https://mock-ads.com/preview/${adId}`,
      estimated_review_time: '1-3 hours',
      budget: adData.budget || 100.00,
      schedule: adData.schedule || 'IMMEDIATE'
    };
    
    mockDatabase.ads.push(newAd);
    
    // Simulate auto-approval after delay for demo
    setTimeout(() => {
      const adIndex = mockDatabase.ads.findIndex(ad => ad.id === adId);
      if (adIndex > -1 && mockDatabase.ads[adIndex].status === 'PENDING_REVIEW') {
        mockDatabase.ads[adIndex].status = 'ACTIVE';
        mockDatabase.ads[adIndex].approved_at = new Date().toISOString();
      }
    }, 10000); // Auto-approve after 10 seconds for demo
    
    return newAd;
  },

  // Get ad by ID
  getAd: async (adId, token) => {
    await simulateDelay(300, 700);
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    const ad = mockDatabase.ads.find(ad => ad.id === adId);
    
    if (!ad) {
      throw {
        status: 404,
        error: 'not_found',
        message: 'Ad not found',
        details: `Ad with ID ${adId} does not exist.`
      };
    }
    
    return ad;
  },

  // Get all ads
  getAds: async (token, options = {}) => {
    await simulateDelay(400, 800);
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    let filteredAds = [...mockDatabase.ads];
    
    // Apply filters
    if (options.status) {
      filteredAds = filteredAds.filter(ad => ad.status === options.status);
    }
    
    if (options.search) {
      const searchLower = options.search.toLowerCase();
      filteredAds = filteredAds.filter(ad => 
        ad.campaignName.toLowerCase().includes(searchLower) ||
        ad.adText.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply pagination
    const page = options.page || 1;
    const limit = options.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedAds = filteredAds.slice(startIndex, endIndex);
    
    return {
      data: paginatedAds,
      total: filteredAds.length,
      page,
      limit,
      has_more: endIndex < filteredAds.length,
      next_cursor: endIndex < filteredAds.length ? `page_${page + 1}` : null
    };
  },

  // Update ad
  updateAd: async (adId, updates, token) => {
    await simulateDelay(800, 1200);
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    const adIndex = mockDatabase.ads.findIndex(ad => ad.id === adId);
    
    if (adIndex === -1) {
      throw {
        status: 404,
        error: 'not_found',
        message: 'Ad not found'
      };
    }
    
    // Don't allow updates to active ads in this mock
    if (mockDatabase.ads[adIndex].status === 'ACTIVE') {
      throw {
        status: 403,
        error: 'cannot_update',
        message: 'Cannot update active ads',
        details: 'Please pause the ad before making changes.'
      };
    }
    
    mockDatabase.ads[adIndex] = {
      ...mockDatabase.ads[adIndex],
      ...updates,
      updated_at: new Date().toISOString()
    };
    
    return mockDatabase.ads[adIndex];
  },

  // Delete ad
  deleteAd: async (adId, token) => {
    await simulateDelay(300, 700);
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    const adIndex = mockDatabase.ads.findIndex(ad => ad.id === adId);
    
    if (adIndex === -1) {
      throw {
        status: 404,
        error: 'not_found',
        message: 'Ad not found'
      };
    }
    
    // Don't allow deletion of active ads
    if (mockDatabase.ads[adIndex].status === 'ACTIVE') {
      mockDatabase.ads[adIndex].status = 'ARCHIVED';
      return { 
        success: true, 
        message: 'Ad archived (cannot delete active ads)' 
      };
    }
    
    mockDatabase.ads.splice(adIndex, 1);
    return { success: true, message: 'Ad deleted successfully' };
  },

  // Get ad analytics
  getAdAnalytics: async (adId, token, timeframe = 'LAST_7_DAYS') => {
    await simulateDelay(800, 1200);
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    const ad = mockDatabase.ads.find(ad => ad.id === adId);
    
    if (!ad) {
      throw {
        status: 404,
        error: 'not_found',
        message: 'Ad not found'
      };
    }
    
    // Generate mock analytics data
    const timeframes = {
      'LAST_24_HOURS': 24,
      'LAST_7_DAYS': 7,
      'LAST_30_DAYS': 30,
      'LAST_90_DAYS': 90
    };
    
    const days = timeframes[timeframe] || 7;
    const analytics = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const impressions = Math.floor(Math.random() * 10000) + 1000;
      const clicks = Math.floor(impressions * (Math.random() * 0.05 + 0.01)); // 1-6% CTR
      const spend = clicks * (Math.random() * 0.5 + 0.1); // $0.1-$0.6 per click
      const conversions = Math.floor(clicks * (Math.random() * 0.1 + 0.01)); // 1-11% conversion rate
      
      analytics.push({
        date: date.toISOString().split('T')[0],
        impressions,
        clicks,
        ctr: (clicks / impressions * 100).toFixed(2),
        spend: parseFloat(spend.toFixed(2)),
        conversions,
        conversion_rate: (conversions / clicks * 100).toFixed(2),
        cost_per_conversion: conversions > 0 ? parseFloat((spend / conversions).toFixed(2)) : 0
      });
    }
    
    // Calculate totals
    const totals = analytics.reduce((acc, day) => ({
      impressions: acc.impressions + day.impressions,
      clicks: acc.clicks + day.clicks,
      spend: acc.spend + day.spend,
      conversions: acc.conversions + day.conversions
    }), { impressions: 0, clicks: 0, spend: 0, conversions: 0 });
    
    totals.ctr = (totals.clicks / totals.impressions * 100).toFixed(2);
    totals.conversion_rate = (totals.conversions / totals.clicks * 100).toFixed(2);
    totals.cost_per_conversion = totals.conversions > 0 ? 
      parseFloat((totals.spend / totals.conversions).toFixed(2)) : 0;
    
    return {
      ad_id: adId,
      timeframe,
      analytics,
      totals,
      breakdown: {
        by_hour: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          impressions: Math.floor(Math.random() * 1000) + 100,
          clicks: Math.floor(Math.random() * 50) + 5
        })),
        by_device: [
          { device: 'iOS', percentage: 45, spend: totals.spend * 0.45 },
          { device: 'Android', percentage: 35, spend: totals.spend * 0.35 },
          { device: 'Desktop', percentage: 15, spend: totals.spend * 0.15 },
          { device: 'Other', percentage: 5, spend: totals.spend * 0.05 }
        ],
        by_gender: [
          { gender: 'Male', percentage: 55, spend: totals.spend * 0.55 },
          { gender: 'Female', percentage: 42, spend: totals.spend * 0.42 },
          { gender: 'Other', percentage: 3, spend: totals.spend * 0.03 }
        ],
        by_age: [
          { age: '18-24', percentage: 35, spend: totals.spend * 0.35 },
          { age: '25-34', percentage: 40, spend: totals.spend * 0.40 },
          { age: '35-44', percentage: 15, spend: totals.spend * 0.15 },
          { age: '45+', percentage: 10, spend: totals.spend * 0.10 }
        ]
      }
    };
  }
};

// Mock TikTok Business API
export const mockTikTokBusinessApi = {
  // Get business account info
  getBusinessAccount: async (token) => {
    await simulateDelay(400, 800);
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    return {
      id: 'business_001',
      name: 'Digital Marketing Inc.',
      industry: 'E-commerce',
      website: 'https://example.com',
      phone: '+1234567890',
      address: '123 Business St, City, Country',
      timezone: 'America/New_York',
      currency: 'USD',
      created_at: '2023-01-01T00:00:00Z',
      status: 'ACTIVE'
    };
  },

  // Get billing information
  getBillingInfo: async (token) => {
    await simulateDelay(300, 700);
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    return {
      payment_methods: [
        {
          id: 'pm_001',
          type: 'CREDIT_CARD',
          last_four: '4242',
          brand: 'VISA',
          expiry_month: 12,
          expiry_year: 2025,
          is_default: true
        },
        {
          id: 'pm_002',
          type: 'PAYPAL',
          email: 'paypal@example.com',
          is_default: false
        }
      ],
      billing_address: {
        line1: '123 Business St',
        city: 'San Francisco',
        state: 'CA',
        postal_code: '94107',
        country: 'US'
      },
      invoices: [
        {
          id: 'inv_001',
          amount: 1500.00,
          currency: 'USD',
          status: 'PAID',
          period: '2024-01',
          due_date: '2024-02-01',
          paid_date: '2024-01-28'
        },
        {
          id: 'inv_002',
          amount: 1200.00,
          currency: 'USD',
          status: 'PENDING',
          period: '2024-02',
          due_date: '2024-03-01'
        }
      ],
      credit_balance: 500.00
    };
  },

  // Get spending limits
  getSpendingLimits: async (token) => {
    await simulateDelay(200, 500);
    
    if (!token || !mockDatabase.tokens[token]) {
      throw mockApiErrors.AUTH;
    }
    
    return {
      daily_limit: 1000.00,
      monthly_limit: 30000.00,
      current_daily_spend: 450.00,
      current_monthly_spend: 12500.00,
      reset_time_daily: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
      reset_time_monthly: new Date(Date.now() + 2592000000).toISOString() // Next month
    };
  }
};

// Main mock API service that switches between real and mock based on environment
class MockApiService {
  constructor() {
    this.useMock = process.env.NODE_ENV === 'development' || 
                   import.meta.env.VITE_USE_MOCK_API === 'true';
    this.initialized = false;
  }

  async initialize() {
    if (!this.initialized) {
      initializeMockData();
      this.initialized = true;
      console.log('Mock API initialized with sample data');
    }
  }

  // OAuth methods
  async initiateOAuth() {
    await this.initialize();
    return mockTikTokOAuth.getAuthUrl();
  }

  async handleOAuthCallback(code) {
    await this.initialize();
    return mockTikTokOAuth.exchangeCodeForToken(code);
  }

  async validateToken(token) {
    await this.initialize();
    return mockTikTokOAuth.validateToken(token);
  }

  async refreshToken(refreshToken) {
    await this.initialize();
    return mockTikTokOAuth.refreshToken(refreshToken);
  }

  // User methods
  async getUserInfo(token) {
    await this.initialize();
    return mockTikTokAdsApi.getUserInfo(token);
  }

  async getAdAccounts(token) {
    await this.initialize();
    return mockTikTokAdsApi.getAdAccounts(token);
  }

  // Music methods
  async validateMusicId(musicId, token) {
    await this.initialize();
    return mockTikTokAdsApi.validateMusicId(musicId, token);
  }

  async searchMusic(query, token) {
    await this.initialize();
    return mockTikTokAdsApi.searchMusic(query, token);
  }

  async uploadMusic(fileData, token) {
    await this.initialize();
    return mockTikTokAdsApi.uploadMusic(fileData, token);
  }

  // Ad methods
  async createAd(adData, token) {
    await this.initialize();
    return mockTikTokAdsApi.createAd(adData, token);
  }

  async getAd(adId, token) {
    await this.initialize();
    return mockTikTokAdsApi.getAd(adId, token);
  }

  async getAds(token, options = {}) {
    await this.initialize();
    return mockTikTokAdsApi.getAds(token, options);
  }

  async updateAd(adId, updates, token) {
    await this.initialize();
    return mockTikTokAdsApi.updateAd(adId, updates, token);
  }

  async deleteAd(adId, token) {
    await this.initialize();
    return mockTikTokAdsApi.deleteAd(adId, token);
  }

  async getAdAnalytics(adId, token, timeframe) {
    await this.initialize();
    return mockTikTokAdsApi.getAdAnalytics(adId, token, timeframe);
  }

  // Business methods
  async getBusinessAccount(token) {
    await this.initialize();
    return mockTikTokBusinessApi.getBusinessAccount(token);
  }

  async getBillingInfo(token) {
    await this.initialize();
    return mockTikTokBusinessApi.getBillingInfo(token);
  }

  async getSpendingLimits(token) {
    await this.initialize();
    return mockTikTokBusinessApi.getSpendingLimits(token);
  }

  // Utility methods
  async simulateError(errorType = 'RANDOM') {
    await simulateDelay(300, 700);
    
    const errorTypes = Object.keys(mockApiErrors);
    const selectedType = errorType === 'RANDOM' 
      ? errorTypes[Math.floor(Math.random() * errorTypes.length)]
      : errorType;
    
    throw mockApiErrors[selectedType] || mockApiErrors.SERVER;
  }

  async clearMockData() {
    mockDatabase.users = {};
    mockDatabase.ads = [];
    mockDatabase.music = [];
    mockDatabase.tokens = {};
    mockDatabase.sessions = {};
    
    // Reinitialize with default data
    initializeMockData();
    
    return { success: true, message: 'Mock data cleared and reset' };
  }

  async getMockStats() {
    return {
      users: Object.keys(mockDatabase.users).length,
      ads: mockDatabase.ads.length,
      music: mockDatabase.music.length,
      tokens: Object.keys(mockDatabase.tokens).length,
      sessions: Object.keys(mockDatabase.sessions).length
    };
  }
}

// Create singleton instance
const mockApiService = new MockApiService();

export default mockApiService;

// Also export individual functions for convenience
export {
  mockTikTokOAuth,
  mockTikTokAdsApi,
  mockTikTokBusinessApi,
  mockApiErrors
};