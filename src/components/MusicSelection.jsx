import React, { useState } from 'react';
import { FaMusic, FaUpload, FaBan } from 'react-icons/fa';
import { FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { validateMusicId } from '../services/api';

const MusicSelection = ({
  objective,
  musicOption,
  setMusicOption,
  musicId,
  setMusicId,
  error,
  setError,
}) => {
  const [validating, setValidating] = useState(false);

  const handleValidateMusic = async () => {
    if (!musicId.trim()) {
      setError('Please enter a Music ID');
      return;
    }

    setValidating(true);
    try {
      const isValid = await validateMusicId(musicId);
      if (isValid) {
        setError('');
        toast.success('Music ID validated successfully!');
      } else {
        setError('Invalid Music ID. Please check and try again.');
      }
    } catch (err) {
      const { status } = err.response || {};
      if (status === 403) {
        setError('Music validation not available in your region');
      } else {
        setError('Failed to validate Music ID. Please try again.');
      }
    } finally {
      setValidating(false);
    }
  };

  const options = [
    {
      id: 'EXISTING_MUSIC',
      icon: <FaMusic className="text-purple-600" />,
      title: 'Use Existing Music',
      description: 'Enter a TikTok Music ID',
      disabled: false,
    },
    {
      id: 'UPLOAD_MUSIC',
      icon: <FaUpload className="text-green-600" />,
      title: 'Upload Custom Music',
      description: 'Simulate music upload',
      disabled: false,
    },
    {
      id: 'NO_MUSIC',
      icon: <FaBan className={objective === 'CONVERSIONS' ? 'text-gray-400' : 'text-red-600'} />,
      title: 'No Music',
      description: objective === 'CONVERSIONS' ? 'Not allowed for Conversions' : 'Skip music',
      disabled: objective === 'CONVERSIONS',
    },
  ];

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-700">
        Music Selection
      </label>
      
      <div className="grid md:grid-cols-3 gap-4">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => {
              if (!option.disabled) {
                setMusicOption(option.id);
                setError('');
              }
            }}
            disabled={option.disabled}
            className={`p-4 border-2 rounded-xl text-left transition-all ${
              musicOption === option.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            } ${
              option.disabled
                ? 'opacity-50 cursor-not-allowed'
                : 'cursor-pointer hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="text-xl">{option.icon}</div>
              <span className="font-medium">{option.title}</span>
            </div>
            <p className="text-sm text-gray-600">{option.description}</p>
          </button>
        ))}
      </div>

      {/* Music ID Input */}
      {musicOption === 'EXISTING_MUSIC' && (
        <div className="mt-4 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={musicId}
              onChange={(e) => {
                setMusicId(e.target.value);
                setError('');
              }}
              placeholder="Enter TikTok Music ID (e.g., 123456789)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={handleValidateMusic}
              disabled={validating || !musicId.trim()}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {validating ? 'Validating...' : 'Validate'}
            </button>
          </div>
          {error && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              <FiAlertCircle /> {error}
            </p>
          )}
        </div>
      )}

      {/* Upload Simulation */}
      {musicOption === 'UPLOAD_MUSIC' && (
        <div className="mt-4 p-4 border border-dashed border-gray-300 rounded-lg text-center">
          <FaUpload className="text-3xl text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600 mb-2">Music upload simulation</p>
          <button
            type="button"
            onClick={() => {
              const mockId = `MUSIC_${Date.now()}`;
              setMusicId(mockId);
              toast.success(`Generated Music ID: ${mockId}`);
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Generate Mock Music ID
          </button>
        </div>
      )}

      {/* No Music Warning */}
      {musicOption === 'NO_MUSIC' && objective === 'TRAFFIC' && (
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800 text-sm">
            ⚠️ Note: Ads without music may have lower engagement rates.
          </p>
        </div>
      )}
    </div>
  );
};

export default MusicSelection;