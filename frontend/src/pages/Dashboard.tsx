import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ChartBarIcon, 
  TrendingUpIcon, 
  CalendarIcon,
  SparklesIcon,
  TrophyIcon,
  DownloadIcon,
  ShareIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { growthAPI } from '../utils/api';
import { GrowthInsights, MoodDataPoint, ConfidenceDataPoint } from '../types';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [insights, setInsights] = useState<GrowthInsights | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter'>('month');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchInsights();
  }, [selectedPeriod]);

  const fetchInsights = async () => {
    setIsLoading(true);
    try {
      const data = await growthAPI.getInsights(selectedPeriod);
      setInsights(data);
    } catch (error) {
      console.error('Failed to fetch insights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const exportGrowthStory = async (format: 'pdf' | 'json') => {
    try {
      const blob = await growthAPI.exportStory(format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `growth_story_${selectedPeriod}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const getMoodColor = (mood: string) => {
    const colors: { [key: string]: string } = {
      happy: 'text-green-600 bg-green-100',
      sad: 'text-blue-600 bg-blue-100',
      anxious: 'text-yellow-600 bg-yellow-100',
      calm: 'text-purple-600 bg-purple-100',
      hopeful: 'text-pink-600 bg-pink-100',
      frustrated: 'text-red-600 bg-red-100',
      excited: 'text-orange-600 bg-orange-100',
      overwhelmed: 'text-gray-600 bg-gray-100',
    };
    return colors[mood] || 'text-gray-600 bg-gray-100';
  };

  const getMoodEmoji = (mood: string) => {
    const emojis: { [key: string]: string } = {
      happy: '😊',
      sad: '😢',
      anxious: '😰',
      calm: '😌',
      hopeful: '🌟',
      frustrated: '😤',
      excited: '🤩',
      overwhelmed: '😵',
    };
    return emojis[mood] || '😐';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-calm-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your growth insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-calm-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Your Growth Journey
              </h1>
              <p className="text-gray-600">
                Track your emotional growth and celebrate your progress
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Period Selector */}
              <div className="flex bg-white rounded-lg p-1 shadow-sm">
                {(['week', 'month', 'quarter'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                      selectedPeriod === period
                        ? 'bg-primary-500 text-white'
                        : 'text-gray-600 hover:text-primary-600'
                    }`}
                  >
                    {period.charAt(0).toUpperCase() + period.slice(1)}
                  </button>
                ))}
              </div>
              
              {/* Export Buttons */}
              <div className="flex space-x-2">
                <button
                  onClick={() => exportGrowthStory('pdf')}
                  className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  <DownloadIcon className="w-4 h-4" />
                  <span className="text-sm">PDF</span>
                </button>
                <button
                  onClick={() => exportGrowthStory('json')}
                  className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  <ShareIcon className="w-4 h-4" />
                  <span className="text-sm">JSON</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {insights ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Growth Story */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-2"
            >
              <div className="card">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                    <SparklesIcon className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Your Growth Story
                  </h2>
                </div>
                
                <div className="bg-gradient-warm bg-opacity-20 p-6 rounded-xl mb-6">
                  <p className="text-gray-700 text-lg leading-relaxed">
                    {insights.growth_story}
                  </p>
                </div>
                
                {/* Key Insights */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900">Key Insights</h3>
                  {insights.insights.map((insight, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0" />
                      <p className="text-gray-700">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Stats Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="card">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  This {selectedPeriod}
                </h2>
                
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Journal Entries</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {insights.total_entries}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <ChartBarIcon className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Practice Sessions</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {insights.total_sessions}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <TrendingUpIcon className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Avg Mood Score</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {insights.average_mood_score}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-2xl">😊</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Confidence Score</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {insights.average_confidence_score}%
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                      <TrophyIcon className="w-6 h-6 text-yellow-600" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Mood Timeline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2"
            >
              <div className="card">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                    <CalendarIcon className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Mood Timeline
                  </h2>
                </div>
                
                {insights.mood_trend.length > 0 ? (
                  <div className="space-y-4">
                    {insights.mood_trend.slice(-7).map((mood, index) => (
                      <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                        <div className="text-2xl">
                          {getMoodEmoji(mood.mood)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-gray-900 capitalize">
                              {mood.mood}
                            </span>
                            <span className="text-sm text-gray-500">
                              {new Date(mood.date).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 mt-1">
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-primary-500 h-2 rounded-full"
                                style={{ width: `${(mood.score + 1) * 50}%` }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">
                              {mood.score.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CalendarIcon className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600">
                      Start journaling to see your mood timeline
                    </p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Milestones */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="card">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                    <TrophyIcon className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Milestones
                  </h2>
                </div>
                
                {insights.milestones.length > 0 ? (
                  <div className="space-y-4">
                    {insights.milestones.slice(0, 5).map((milestone, index) => (
                      <div key={index} className="p-4 bg-gradient-warm bg-opacity-20 rounded-lg">
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center flex-shrink-0">
                            <TrophyIcon className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">
                              {milestone.title}
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">
                              {milestone.description}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              {new Date(milestone.achieved_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <TrophyIcon className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600">
                      Keep practicing to unlock milestones
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ChartBarIcon className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Data Yet
            </h3>
            <p className="text-gray-600 mb-6">
              Start journaling and practicing conversations to see your growth insights
            </p>
            <div className="flex justify-center space-x-4">
              <a
                href="/journal"
                className="btn-primary"
              >
                Start Journaling
              </a>
              <a
                href="/roleplay"
                className="btn-secondary"
              >
                Practice Conversations
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
