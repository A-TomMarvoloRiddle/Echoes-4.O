import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  MicrophoneIcon, 
  PencilIcon, 
  ChatBubbleLeftRightIcon,
  ChartBarIcon,
  HeartIcon,
  SparklesIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { journalAPI } from '../utils/api';
import { JournalEntry, MoodType } from '../types';

const Home: React.FC = () => {
  const { user } = useAuth();
  const [recentEntry, setRecentEntry] = useState<JournalEntry | null>(null);
  const [currentMood, setCurrentMood] = useState<MoodType>('calm');
  const [isLoading, setIsLoading] = useState(true);

  const moods: { type: MoodType; emoji: string; label: string }[] = [
    { type: 'happy', emoji: '😊', label: 'Happy' },
    { type: 'sad', emoji: '😢', label: 'Sad' },
    { type: 'anxious', emoji: '😰', label: 'Anxious' },
    { type: 'calm', emoji: '😌', label: 'Calm' },
    { type: 'hopeful', emoji: '🌟', label: 'Hopeful' },
    { type: 'frustrated', emoji: '😤', label: 'Frustrated' },
    { type: 'excited', emoji: '🤩', label: 'Excited' },
    { type: 'overwhelmed', emoji: '😵', label: 'Overwhelmed' },
  ];

  useEffect(() => {
    const fetchRecentEntry = async () => {
      try {
        const response = await journalAPI.getEntries(1, 1);
        if (response.items.length > 0) {
          setRecentEntry(response.items[0]);
        }
      } catch (error) {
        console.error('Failed to fetch recent entry:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecentEntry();
  }, []);

  const quickActions = [
    {
      title: 'Voice Journal',
      description: 'Record your thoughts and feelings',
      icon: MicrophoneIcon,
      link: '/journal?mode=voice',
      color: 'bg-blue-500',
    },
    {
      title: 'Practice Conversation',
      description: 'Roleplay difficult conversations',
      icon: ChatBubbleLeftRightIcon,
      link: '/roleplay',
      color: 'bg-purple-500',
    },
    {
      title: 'Draw Your Mood',
      description: 'Express yourself through art',
      icon: PencilIcon,
      link: '/journal?mode=doodle',
      color: 'bg-pink-500',
    },
    {
      title: 'View Growth',
      description: 'See your emotional journey',
      icon: ChartBarIcon,
      link: '/dashboard',
      color: 'bg-green-500',
    },
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-screen bg-calm-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="bg-gradient-primary rounded-2xl p-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  {getGreeting()}, {user?.username || 'Friend'}! 🌱
                </h1>
                <p className="text-lg opacity-90">
                  How are you feeling today? Take a moment to check in with yourself.
                </p>
              </div>
              <div className="hidden md:block">
                <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <HeartIcon className="w-10 h-10" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Mood Check */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-1"
          >
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Quick Mood Check
              </h2>
              <div className="grid grid-cols-4 gap-2 mb-4">
                {moods.map((mood) => (
                  <button
                    key={mood.type}
                    onClick={() => setCurrentMood(mood.type)}
                    className={`mood-emoji ${
                      currentMood === mood.type ? 'active' : 'hover:bg-gray-50'
                    }`}
                    title={mood.label}
                  >
                    {mood.emoji}
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-600 text-center">
                Feeling {moods.find(m => m.type === currentMood)?.label.toLowerCase()} today
              </p>
            </div>
          </motion.div>

          {/* Recent Entry */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Recent Reflection
                </h2>
                <Link
                  to="/journal"
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center space-x-1"
                >
                  <span>View All</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : recentEntry ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      {recentEntry.type === 'voice' && <MicrophoneIcon className="w-5 h-5 text-primary-600" />}
                      {recentEntry.type === 'text' && <PencilIcon className="w-5 h-5 text-primary-600" />}
                      {recentEntry.type === 'doodle' && <PencilIcon className="w-5 h-5 text-primary-600" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {recentEntry.type === 'voice' && 'Voice Journal'}
                        {recentEntry.type === 'text' && 'Text Entry'}
                        {recentEntry.type === 'doodle' && 'Doodle'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(recentEntry.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {recentEntry.generatedNarrative && (
                    <div className="bg-gradient-warm bg-opacity-20 p-4 rounded-xl">
                      <div className="flex items-start space-x-2">
                        <SparklesIcon className="w-5 h-5 text-purple-600 mt-0.5" />
                        <p className="text-gray-700 italic">
                          "{recentEntry.generatedNarrative}"
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">Mood:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {moods.find(m => m.type === recentEntry.mood)?.emoji} {moods.find(m => m.type === recentEntry.mood)?.label}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <PencilIcon className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Start Your Journey
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Begin by sharing your thoughts and feelings
                  </p>
                  <Link
                    to="/journal"
                    className="btn-primary inline-flex items-center space-x-2"
                  >
                    <span>Create First Entry</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-8"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            What would you like to do today?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.title}
                  to={action.link}
                  className="card-hover group"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 ${action.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors duration-200">
                        {action.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {action.description}
                      </p>
                    </div>
                    <ArrowRightIcon className="w-5 h-5 text-gray-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all duration-200" />
                  </div>
                </Link>
              );
            })}
          </div>
        </motion.div>

        {/* Daily Prompt */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8"
        >
          <div className="bg-gradient-warm rounded-2xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <SparklesIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white">
                Daily Reflection Prompt
              </h3>
            </div>
            <p className="text-white text-lg mb-4">
              "What's one thing you're grateful for today, and how did it make you feel?"
            </p>
            <Link
              to="/journal"
              className="inline-flex items-center space-x-2 bg-white bg-opacity-20 text-white px-4 py-2 rounded-lg hover:bg-opacity-30 transition-all duration-200"
            >
              <span>Share Your Answer</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Home;
