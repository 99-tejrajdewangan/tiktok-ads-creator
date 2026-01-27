import React from 'react';
import { FiCheckCircle, FiCopy, FiExternalLink } from 'react-icons/fi';

const SuccessModal = ({ isOpen, onClose, adData }) => {
  if (!isOpen) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(adData.id);
    alert('Ad ID copied to clipboard!');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <div className="text-center mb-6">
          <FiCheckCircle className="text-green-500 text-5xl mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            Ad Created Successfully!
          </h3>
          <p className="text-gray-600">
            Your TikTok ad is now being processed and will go live soon.
          </p>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <h4 className="font-semibold text-gray-800 mb-3">Ad Details</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Campaign Name:</span>
              <span className="font-medium">{adData.campaignName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Ad ID:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-medium">{adData.id}</span>
                <button
                  onClick={handleCopyId}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiCopy />
                </button>
              </div>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Objective:</span>
              <span className="font-medium">{adData.objective}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                Pending Review
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition"
          >
            Create Another Ad
          </button>
          <button
            onClick={() => window.open('https://ads.tiktok.com', '_blank')}
            className="flex-1 px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
          >
            View in Ads Manager
            <FiExternalLink />
          </button>
        </div>

        <p className="text-xs text-gray-500 text-center mt-4">
          This is a simulation. In production, this would redirect to your actual ad.
        </p>
      </div>
    </div>
  );
};

export default SuccessModal;