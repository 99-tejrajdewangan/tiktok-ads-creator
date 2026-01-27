import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { FiAlertCircle } from 'react-icons/fi';
import MusicSelection from './MusicSelection';
import { submitAd } from '../services/api';
import { useAdSubmission } from '../hooks/useAdSubmission';

const adSchema = z.object({
  campaignName: z.string()
    .min(3, 'Campaign name must be at least 3 characters')
    .max(50, 'Campaign name too long'),
  objective: z.enum(['TRAFFIC', 'CONVERSIONS']),
  adText: z.string()
    .min(1, 'Ad text is required')
    .max(100, 'Ad text must be 100 characters or less'),
  cta: z.string().min(1, 'CTA is required'),
});

const AdForm = ({ setGlobalError }) => {
  const [musicOption, setMusicOption] = useState('NO_MUSIC');
  const [musicId, setMusicId] = useState('');
  const [musicError, setMusicError] = useState('');
  const { submit, loading } = useAdSubmission();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(adSchema),
    defaultValues: {
      objective: 'TRAFFIC',
    },
  });

  const selectedObjective = watch('objective');

  const onSubmit = async (data) => {
    // Validate music selection based on objective
    if (selectedObjective === 'CONVERSIONS' && musicOption === 'NO_MUSIC') {
      setMusicError('Music is required for Conversions objective');
      return;
    }

    if (musicOption === 'EXISTING_MUSIC' && !musicId) {
      setMusicError('Please enter a valid Music ID');
      return;
    }

    const adData = {
      ...data,
      music_option: musicOption,
      music_id: musicId || null,
    };

    try {
      const result = await submit(adData);
      toast.success('Ad created successfully!');
      reset();
      setMusicOption('NO_MUSIC');
      setMusicId('');
      setMusicError('');
    } catch (error) {
      handleSubmissionError(error);
    }
  };

  const handleSubmissionError = (error) => {
    const { status, data } = error.response || {};
    
    switch (status) {
      case 401:
        setGlobalError('Session expired. Please reconnect your account.');
        break;
      case 403:
        setGlobalError('Action restricted in your region. Please try with a different account.');
        break;
      case 422:
        if (data?.error?.includes('music')) {
          setMusicError('Invalid Music ID. Please check and try again.');
        } else {
          toast.error('Validation failed. Please check your inputs.');
        }
        break;
      default:
        toast.error('Failed to create ad. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Campaign Name */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Campaign Name *
          </label>
          <input
            {...register('campaignName')}
            type="text"
            placeholder="e.g., Summer Sale 2024"
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.campaignName ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.campaignName && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              <FiAlertCircle /> {errors.campaignName.message}
            </p>
          )}
        </div>

        {/* Objective */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Objective *
          </label>
          <select
            {...register('objective')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="TRAFFIC">Traffic</option>
            <option value="CONVERSIONS">Conversions</option>
          </select>
          <p className="text-xs text-gray-500">
            {selectedObjective === 'CONVERSIONS' 
              ? 'Requires music selection'
              : 'Music optional'}
          </p>
        </div>
      </div>

      {/* Ad Text */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="block text-sm font-medium text-gray-700">
            Ad Text *
          </label>
          <span className="text-xs text-gray-500">
            {watch('adText')?.length || 0}/100 characters
          </span>
        </div>
        <textarea
          {...register('adText')}
          rows="3"
          placeholder="Write engaging ad copy here..."
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.adText ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.adText && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <FiAlertCircle /> {errors.adText.message}
          </p>
        )}
      </div>

      {/* CTA */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Call to Action *
        </label>
        <select
          {...register('cta')}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Select CTA</option>
          <option value="LEARN_MORE">Learn More</option>
          <option value="SHOP_NOW">Shop Now</option>
          <option value="SIGN_UP">Sign Up</option>
          <option value="DOWNLOAD">Download</option>
          <option value="WATCH_MORE">Watch More</option>
        </select>
        {errors.cta && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <FiAlertCircle /> {errors.cta.message}
          </p>
        )}
      </div>

      {/* Music Selection */}
      <MusicSelection
        objective={selectedObjective}
        musicOption={musicOption}
        setMusicOption={setMusicOption}
        musicId={musicId}
        setMusicId={setMusicId}
        error={musicError}
        setError={setMusicError}
      />

      {/* Submit Button */}
      <div className="pt-4">
        <button
          type="submit"
          disabled={loading}
          className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Creating Ad...
            </>
          ) : (
            'Create Ad Campaign'
          )}
        </button>
      </div>
    </form>
  );
};

export default AdForm;