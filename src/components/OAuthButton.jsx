import React, { useState } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { SiTiktok } from 'react-icons/si';
import toast from 'react-hot-toast';
import { initiateOAuth, handleOAuthCallback } from '../services/api';

const OAuthButton = () => {
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    setLoading(true);
    try {
      // In production, this would redirect to TikTok OAuth
      const authUrl = await initiateOAuth();
      window.location.href = authUrl;
    } catch (error) {
      toast.error('Failed to initiate OAuth. Please try again.');
      console.error('OAuth Init Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle OAuth callback if code is in URL
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code) {
      handleOAuthCallback(code).then(() => {
        // Remove code from URL
        window.history.replaceState({}, '', window.location.pathname);
        toast.success('Account connected successfully!');
      });
    }
  }, []);

  return (
    <div className="space-y-4">
      <button
        onClick={handleConnect}
        disabled={loading}
        className="w-full max-w-sm mx-auto flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-[#FF0050] to-[#00F2EA] text-white font-semibold rounded-xl hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>Connecting...</span>
          </>
        ) : (
          <>
            <SiTiktok className="text-2xl" />
            <span>Connect TikTok Ads Account</span>
            <FcGoogle className="text-2xl" />
          </>
        )}
      </button>
      
      <div className="text-sm text-gray-500 max-w-sm mx-auto">
        <p className="mb-2">Required permissions:</p>
        <ul className="list-disc list-inside space-y-1 text-left">
          <li>ads.audience:READ</li>
          <li>ads.creative:WRITE</li>
          <li>ads.report:READ</li>
        </ul>
      </div>
    </div>
  );
};

export default OAuthButton;