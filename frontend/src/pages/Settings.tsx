import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  UserIcon, 
  ShieldCheckIcon, 
  BellIcon,
  TrashIcon,
  DownloadIcon,
  MoonIcon,
  SunIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const Settings: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'profile' | 'privacy' | 'notifications' | 'data'>('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleUpdateProfile = async (updates: any) => {
    setIsLoading(true);
    try {
      await updateProfile(updates);
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    // This would typically call an API endpoint to delete the account
    console.log('Delete account requested');
    setShowDeleteConfirm(false);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'privacy', label: 'Privacy', icon: ShieldCheckIcon },
    { id: 'notifications', label: 'Notifications', icon: BellIcon },
    { id: 'data', label: 'Data & Export', icon: DownloadIcon },
  ];

  return (
    <div className="min-h-screen bg-calm-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Settings
          </h1>
          <p className="text-gray-600">
            Manage your account preferences and privacy settings
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card">
              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        activeTab === tab.id
                          ? 'bg-primary-100 text-primary-600'
                          : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'profile' && (
                <div className="card">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    Profile Settings
                  </h2>
                  
                  <div className="space-y-6">
                    {/* User Info */}
                    <div className="flex items-center space-x-4">
                      <div className="avatar">
                        {user?.username?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {user?.username || 'Guest User'}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {user?.isAnonymous ? 'Guest Account' : 'Member Account'}
                        </p>
                      </div>
                    </div>

                    {/* Username */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Username
                      </label>
                      <input
                        type="text"
                        defaultValue={user?.username || ''}
                        className="input-field"
                        disabled={user?.isAnonymous}
                      />
                      {user?.isAnonymous && (
                        <p className="text-sm text-gray-500 mt-1">
                          Guest accounts cannot change their username
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    {!user?.isAnonymous && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email
                        </label>
                        <input
                          type="email"
                          defaultValue={user?.email || ''}
                          className="input-field"
                        />
                      </div>
                    )}

                    {/* Theme */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Theme
                      </label>
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={toggleTheme}
                          className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                        >
                          {isDark ? (
                            <SunIcon className="w-5 h-5" />
                          ) : (
                            <MoonIcon className="w-5 h-5" />
                          )}
                          <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <button
                        onClick={() => handleUpdateProfile({})}
                        disabled={isLoading}
                        className="btn-primary disabled:opacity-50"
                      >
                        {isLoading ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'privacy' && (
                <div className="card">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    Privacy & Security
                  </h2>
                  
                  <div className="space-y-6">
                    {/* Data Retention */}
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3">
                        Data Retention
                      </h3>
                      <div className="space-y-3">
                        <label className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name="retention"
                            value="30"
                            className="text-primary-600"
                          />
                          <span className="text-sm text-gray-700">30 days</span>
                        </label>
                        <label className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name="retention"
                            value="90"
                            defaultChecked
                            className="text-primary-600"
                          />
                          <span className="text-sm text-gray-700">90 days</span>
                        </label>
                        <label className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name="retention"
                            value="365"
                            className="text-primary-600"
                          />
                          <span className="text-sm text-gray-700">1 year</span>
                        </label>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        Your data will be automatically deleted after the selected period
                      </p>
                    </div>

                    {/* Analytics */}
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3">
                        Analytics & Improvement
                      </h3>
                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="text-primary-600 rounded"
                        />
                        <span className="text-sm text-gray-700">
                          Allow anonymous usage data to improve the app
                        </span>
                      </label>
                      <p className="text-sm text-gray-500 mt-2">
                        This helps us improve Echoes for everyone. No personal information is shared.
                      </p>
                    </div>

                    {/* Crisis Support */}
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3">
                        Crisis Support
                      </h3>
                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          className="text-primary-600 rounded"
                        />
                        <span className="text-sm text-gray-700">
                          Allow crisis support team to contact me if needed
                        </span>
                      </label>
                      <p className="text-sm text-gray-500 mt-2">
                        Only used in emergency situations when you're at risk
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <button className="btn-primary">
                        Save Privacy Settings
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="card">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    Notifications
                  </h2>
                  
                  <div className="space-y-6">
                    {/* Daily Reminders */}
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3">
                        Daily Reminders
                      </h3>
                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="text-primary-600 rounded"
                        />
                        <span className="text-sm text-gray-700">
                          Send daily check-in reminders
                        </span>
                      </label>
                    </div>

                    {/* Growth Updates */}
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3">
                        Growth Updates
                      </h3>
                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="text-primary-600 rounded"
                        />
                        <span className="text-sm text-gray-700">
                          Weekly growth insights and milestones
                        </span>
                      </label>
                    </div>

                    {/* Crisis Alerts */}
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3">
                        Crisis Alerts
                      </h3>
                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="text-primary-600 rounded"
                        />
                        <span className="text-sm text-gray-700">
                          Important safety and support information
                        </span>
                      </label>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <button className="btn-primary">
                        Save Notification Settings
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'data' && (
                <div className="card">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    Data & Export
                  </h2>
                  
                  <div className="space-y-6">
                    {/* Export Data */}
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3">
                        Export Your Data
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Download all your journal entries, conversations, and growth data
                      </p>
                      <div className="flex space-x-3">
                        <button className="btn-secondary">
                          <DownloadIcon className="w-4 h-4 mr-2" />
                          Export as JSON
                        </button>
                        <button className="btn-secondary">
                          <DownloadIcon className="w-4 h-4 mr-2" />
                          Export as PDF
                        </button>
                      </div>
                    </div>

                    {/* Delete Account */}
                    <div className="pt-6 border-t border-gray-100">
                      <h3 className="font-medium text-gray-900 mb-3">
                        Delete Account
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Permanently delete your account and all associated data. This action cannot be undone.
                      </p>
                      
                      {!showDeleteConfirm ? (
                        <button
                          onClick={() => setShowDeleteConfirm(true)}
                          className="flex items-center space-x-2 px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors duration-200"
                        >
                          <TrashIcon className="w-4 h-4" />
                          <span>Delete Account</span>
                        </button>
                      ) : (
                        <div className="space-y-4">
                          <div className="flex items-center space-x-2 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                            <p className="text-sm text-red-700">
                              Are you sure you want to delete your account? This action cannot be undone.
                            </p>
                          </div>
                          <div className="flex space-x-3">
                            <button
                              onClick={handleDeleteAccount}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
                            >
                              Yes, Delete Account
                            </button>
                            <button
                              onClick={() => setShowDeleteConfirm(false)}
                              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
