import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import OAuthButton from './components/OAuthButton';
import AdForm from './components/AdForm';
import ErrorBanner from './components/ErrorBanner';
import { useTikTokAuth } from './hooks/useTikTokAuth';
import './App.css';

function App() {
  const { isAuthenticated, user, error, clearError } = useTikTokAuth();
  const [globalError, setGlobalError] = useState(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Toaster position="top-right" />
      
      {/* Global Error Banner */}
      {globalError && (
        <ErrorBanner 
          message={globalError} 
          onClose={() => setGlobalError(null)}
        />
      )}
      
      {/* App-specific errors */}
      {error && (
        <ErrorBanner 
          message={error} 
          onClose={clearError}
        />
      )}

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            TikTok Ads Creator
          </h1>
          <p className="text-gray-600">
            Create compelling TikTok ads with seamless OAuth integration
          </p>
        </header>

        <main className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          {!isAuthenticated ? (
            <div className="text-center py-12">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Connect Your TikTok Ads Account
              </h2>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Connect your account to start creating engaging TikTok ads with 
                automatic validation and error handling.
              </p>
              <OAuthButton />
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-800">
                    Welcome, {user?.display_name || 'Creator'}!
                  </h2>
                  <p className="text-green-600 text-sm mt-1">
                    ✓ Account connected successfully
                  </p>
                </div>
                <button
                  onClick={() => {
                    localStorage.removeItem('tiktok_access_token');
                    window.location.reload();
                  }}
                  className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  Disconnect
                </button>
              </div>
              
              <AdForm setGlobalError={setGlobalError} />
            </div>
          )}
        </main>

        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>This is a simulation for TikTok Ads creation flow. Not affiliated with TikTok.</p>
        </footer>
      </div>
    </div>
  );
}

export default App;