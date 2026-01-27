export const TIKTOK_OAUTH_CONFIG = {
  AUTH_URL: 'https://www.tiktok.com/v2/auth/authorize/',
  TOKEN_URL: 'https://open-api.tiktok.com/oauth/access_token/',
  SCOPES: [
    'ads.audience:READ',
    'ads.creative:WRITE',
    'ads.report:READ',
    'user.info.basic',
  ].join(','),
  RESPONSE_TYPE: 'code',
  GRANT_TYPE: 'authorization_code',
};

export const AD_OBJECTIVES = [
  { value: 'TRAFFIC', label: 'Traffic', description: 'Drive visitors to your website' },
  { value: 'CONVERSIONS', label: 'Conversions', description: 'Optimize for purchases or sign-ups' },
  { value: 'AWARENESS', label: 'Awareness', description: 'Increase brand awareness' },
  { value: 'CONSIDERATION', label: 'Consideration', description: 'Drive engagement with your content' },
];

export const CTAS = [
  { value: 'LEARN_MORE', label: 'Learn More', icon: '📚' },
  { value: 'SHOP_NOW', label: 'Shop Now', icon: '🛒' },
  { value: 'SIGN_UP', label: 'Sign Up', icon: '✍️' },
  { value: 'DOWNLOAD', label: 'Download', icon: '📥' },
  { value: 'WATCH_MORE', label: 'Watch More', icon: '▶️' },
  { value: 'CONTACT_US', label: 'Contact Us', icon: '📞' },
  { value: 'BOOK_NOW', label: 'Book Now', icon: '📅' },
  { value: 'GET_QUOTE', label: 'Get Quote', icon: '💰' },
];

export const MUSIC_OPTIONS = [
  {
    id: 'EXISTING_MUSIC',
    label: 'Use Existing Music',
    description: 'Enter a TikTok Music ID from your library',
    icon: '🎵',
    allowedObjectives: ['TRAFFIC', 'CONVERSIONS', 'AWARENESS', 'CONSIDERATION'],
  },
  {
    id: 'UPLOAD_MUSIC',
    label: 'Upload Custom Music',
    description: 'Upload your own audio file',
    icon: '📤',
    allowedObjectives: ['TRAFFIC', 'CONVERSIONS', 'AWARENESS', 'CONSIDERATION'],
  },
  {
    id: 'NO_MUSIC',
    label: 'No Music',
    description: 'Create ad without background music',
    icon: '🔇',
    allowedObjectives: ['TRAFFIC', 'AWARENESS'],
  },
];

export const ERROR_TYPES = {
  OAUTH: {
    INVALID_CLIENT: 'invalid_client',
    INVALID_GRANT: 'invalid_grant',
    UNAUTHORIZED_CLIENT: 'unauthorized_client',
    REDIRECT_URI_MISMATCH: 'redirect_uri_mismatch',
    INVALID_SCOPE: 'invalid_scope',
    ACCESS_DENIED: 'access_denied',
  },
  API: {
    INVALID_TOKEN: 401,
    FORBIDDEN: 403,
    VALIDATION_ERROR: 422,
    RATE_LIMIT: 429,
    SERVER_ERROR: 500,
    GEO_RESTRICTED: 'geo_restricted',
  },
  VALIDATION: {
    CAMPAIGN_NAME: 'campaign_name',
    AD_TEXT: 'ad_text',
    MUSIC: 'music',
    CTA: 'cta',
    OBJECTIVE: 'objective',
  },
};

export const MOCK_DATA = {
  USER: {
    id: 'user_123456',
    display_name: 'TikTok Creator',
    email: 'creator@example.com',
    avatar: 'https://i.pravatar.cc/150?img=1',
    ad_accounts: [
      { id: 'act_123', name: 'Main Business Account', currency: 'USD' },
      { id: 'act_456', name: 'Personal Ads', currency: 'EUR' },
    ],
  },
  MUSIC_IDS: [
    '123456789',
    'MUSIC_987654',
    '555555555',
    'MUSIC_111222',
    '999888777',
  ],
  CAMPAIGN_NAMES: [
    'Summer Sale 2024',
    'Black Friday Special',
    'New Collection Launch',
    'Brand Awareness Campaign',
    'Holiday Promotion',
  ],
};