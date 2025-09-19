import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  HeartIcon, 
  ShieldCheckIcon, 
  UserIcon,
  EyeSlashIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';

const Onboarding: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isLogin, setIsLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login, register, loginAsGuest } = useAuth();
  const navigate = useNavigate();

  const steps = [
    {
      title: "Welcome to Echoes",
      subtitle: "Your safe space for emotional growth",
      content: (
        <div className="text-center space-y-6">
          <div className="w-24 h-24 bg-gradient-primary rounded-full flex items-center justify-center mx-auto">
            <HeartIcon className="w-12 h-12 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              You're in a safe place
            </h2>
            <p className="text-lg text-gray-600 max-w-md mx-auto">
              Share what's on your mind — your Echo is just for you. Practice conversations, 
              express yourself, and grow with AI-powered support.
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Privacy & Safety First",
      subtitle: "Your data is protected and private",
      content: (
        <div className="space-y-6">
          <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-xl">
            <ShieldCheckIcon className="w-8 h-8 text-green-600" />
            <div>
              <h3 className="font-semibold text-green-900">End-to-End Encryption</h3>
              <p className="text-sm text-green-700">Your thoughts are encrypted and never shared</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-xl">
            <EyeSlashIcon className="w-8 h-8 text-blue-600" />
            <div>
              <h3 className="font-semibold text-blue-900">Anonymous Option</h3>
              <p className="text-sm text-blue-700">Use guest mode for complete anonymity</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 p-4 bg-purple-50 rounded-xl">
            <HeartIcon className="w-8 h-8 text-purple-600" />
            <div>
              <h3 className="font-semibold text-purple-900">Crisis Support</h3>
              <p className="text-sm text-purple-700">Immediate help resources when you need them</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Choose Your Journey",
      subtitle: "How would you like to get started?",
      content: (
        <div className="space-y-4">
          <div className="grid gap-4">
            <button
              onClick={() => setIsLogin(false)}
              className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                !isLogin 
                  ? 'border-primary-500 bg-primary-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3">
                <UserIcon className="w-6 h-6 text-primary-600" />
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Create Account</h3>
                  <p className="text-sm text-gray-600">Save your progress and access all features</p>
                </div>
              </div>
            </button>
            
            <button
              onClick={() => setIsLogin(true)}
              className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                isLogin 
                  ? 'border-primary-500 bg-primary-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3">
                <UserIcon className="w-6 h-6 text-primary-600" />
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Sign In</h3>
                  <p className="text-sm text-gray-600">Continue your emotional growth journey</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      ),
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError('');

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(formData.username, formData.email, formData.password);
      }
      navigate('/home');
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestMode = async () => {
    setIsLoading(true);
    try {
      await loginAsGuest();
      navigate('/home');
    } catch (err: any) {
      setError(err.message || 'Failed to start guest mode. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl shadow-xl p-8"
        >
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">
                Step {currentStep + 1} of {steps.length}
              </span>
              <span className="text-sm font-medium text-primary-600">
                {Math.round(((currentStep + 1) / steps.length) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Step Content */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {steps[currentStep].title}
            </h1>
            <p className="text-gray-600 mb-6">
              {steps[currentStep].subtitle}
            </p>
            {steps[currentStep].content}
          </div>

          {/* Form Fields for Step 3 */}
          {currentStep === 2 && (
            <div className="space-y-4 mb-6">
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Choose a username"
                    required
                  />
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="your@email.com"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Create a secure password"
                  required
                />
              </div>
              
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Confirm your password"
                    required
                  />
                </div>
              )}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            {currentStep === 2 ? (
              <>
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="w-full btn-primary flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                      <ArrowRightIcon className="w-5 h-5" />
                    </>
                  )}
                </button>
                
                <button
                  onClick={handleGuestMode}
                  disabled={isLoading}
                  className="w-full btn-secondary disabled:opacity-50"
                >
                  Continue as Guest
                </button>
              </>
            ) : (
              <button
                onClick={handleNext}
                className="w-full btn-primary flex items-center justify-center space-x-2"
              >
                <span>Continue</span>
                <ArrowRightIcon className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Privacy Notice */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 text-center">
              By continuing, you agree to our privacy policy and terms of service. 
              Your data is encrypted and never shared.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Onboarding;
