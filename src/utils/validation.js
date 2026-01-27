export const validateCampaignName = (name) => {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Campaign name is required' };
  }
  
  if (name.trim().length < 3) {
    return { valid: false, error: 'Campaign name must be at least 3 characters' };
  }
  
  if (name.length > 50) {
    return { valid: false, error: 'Campaign name must be 50 characters or less' };
  }
  
  return { valid: true };
};

export const validateAdText = (text) => {
  if (!text || text.trim().length === 0) {
    return { valid: false, error: 'Ad text is required' };
  }
  
  if (text.length > 100) {
    return { valid: false, error: 'Ad text must be 100 characters or less' };
  }
  
  return { valid: true };
};

export const validateMusicSelection = (objective, musicOption, musicId) => {
  if (objective === 'CONVERSIONS') {
    if (musicOption === 'NO_MUSIC') {
      return { 
        valid: false, 
        error: 'Music is required for Conversions objective' 
      };
    }
    
    if (musicOption === 'EXISTING_MUSIC' && !musicId?.trim()) {
      return { 
        valid: false, 
        error: 'Music ID is required for Existing Music option' 
      };
    }
  }
  
  if (musicOption === 'EXISTING_MUSIC' && musicId) {
    if (!/^(MUSIC_|)\d+$/.test(musicId)) {
      return { 
        valid: false, 
        error: 'Music ID must be numeric or start with MUSIC_' 
      };
    }
  }
  
  return { valid: true };
};

export const validateForm = (formData) => {
  const errors = {};
  
  // Campaign name validation
  const campaignNameValidation = validateCampaignName(formData.campaignName);
  if (!campaignNameValidation.valid) {
    errors.campaignName = campaignNameValidation.error;
  }
  
  // Ad text validation
  const adTextValidation = validateAdText(formData.adText);
  if (!adTextValidation.valid) {
    errors.adText = adTextValidation.error;
  }
  
  // CTA validation
  if (!formData.cta) {
    errors.cta = 'Call to Action is required';
  }
  
  // Music validation
  const musicValidation = validateMusicSelection(
    formData.objective,
    formData.music_option,
    formData.music_id
  );
  if (!musicValidation.valid) {
    errors.music = musicValidation.error;
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const formatErrorForDisplay = (apiError) => {
  const errorMap = {
    'invalid_client': 'Invalid client credentials. Please check your app configuration.',
    'invalid_grant': 'Authorization code is invalid or expired.',
    'unauthorized_client': 'Client is not authorized to request an authorization code.',
    'redirect_uri_mismatch': 'Redirect URI does not match the registered URI.',
    'invalid_scope': 'Requested scope is invalid, unknown, or malformed.',
    'access_denied': 'User denied the authorization request.',
    'server_error': 'TikTok server error. Please try again later.',
    'temporarily_unavailable': 'TikTok authorization server is temporarily unavailable.',
    'geo_restricted': 'This feature is not available in your region.',
    'token_expired': 'Your session has expired. Please reconnect.',
    'insufficient_permissions': 'Missing required permissions. Please grant all requested scopes.',
  };
  
  return errorMap[apiError] || 'An unexpected error occurred. Please try again.';
};