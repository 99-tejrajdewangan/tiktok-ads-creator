import { useState } from 'react';
import { submitAd } from '../services/api';
import toast from 'react-hot-toast';

export const useAdSubmission = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSubmitted, setLastSubmitted] = useState(null);

  const submit = async (adData) => {
    setLoading(true);
    setError(null);
    
    try {
      // Validate required fields
      if (!adData.campaignName?.trim()) {
        throw new Error('Campaign name is required');
      }

      if (adData.objective === 'CONVERSIONS' && !adData.music_option) {
        throw new Error('Music is required for Conversions objective');
      }

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      const result = await submitAd(adData);
      setLastSubmitted({
        ...adData,
        id: result.id,
        submittedAt: new Date().toISOString(),
      });
      
      toast.success('Ad submitted successfully!');
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Failed to submit ad. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setError(null);
    setLastSubmitted(null);
  };

  return {
    submit,
    loading,
    error,
    lastSubmitted,
    reset,
  };
};