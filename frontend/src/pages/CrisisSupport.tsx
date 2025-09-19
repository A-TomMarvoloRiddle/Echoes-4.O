import React from 'react';
import { motion } from 'framer-motion';
import { 
  PhoneIcon, 
  ChatBubbleLeftRightIcon,
  GlobeAltIcon,
  HeartIcon,
  ShieldCheckIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const CrisisSupport: React.FC = () => {
  const crisisResources = {
    hotline: '988',
    textLine: '741741',
    website: 'https://suicidepreventionlifeline.org',
    localResources: [
      {
        name: 'National Suicide Prevention Lifeline',
        number: '988',
        description: '24/7 crisis support and suicide prevention',
        available: '24/7'
      },
      {
        name: 'Crisis Text Line',
        number: 'Text HOME to 741741',
        description: 'Free, 24/7 crisis support via text',
        available: '24/7'
      },
      {
        name: 'Emergency Services',
        number: '911',
        description: 'For immediate life-threatening emergencies',
        available: '24/7'
      },
      {
        name: 'National Alliance on Mental Illness (NAMI)',
        number: '1-800-950-NAMI',
        description: 'Mental health support and resources',
        available: 'Mon-Fri 10am-6pm ET'
      },
      {
        name: 'Substance Abuse and Mental Health Services Administration',
        number: '1-800-662-HELP',
        description: 'Treatment referral and information service',
        available: '24/7'
      }
    ]
  };

  const supportTips = [
    "You are not alone in this. Many people care about you and want to help.",
    "These feelings are temporary, even when they don't feel that way.",
    "Reaching out for help is a sign of strength, not weakness.",
    "Professional help is available and can make a real difference.",
    "Your life has value and meaning, even when it's hard to see."
  ];

  return (
    <div className="min-h-screen bg-calm-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="w-20 h-20 bg-warm-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <HeartIcon className="w-10 h-10 text-warm-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            You're Not Alone
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Help is available 24/7. These resources are here to support you through difficult times.
          </p>
        </motion.div>

        {/* Immediate Help */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Immediate Help Available
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Crisis Hotline */}
            <div className="card text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <PhoneIcon className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Crisis Hotline
              </h3>
              <p className="text-3xl font-bold text-red-600 mb-2">
                {crisisResources.hotline}
              </p>
              <p className="text-gray-600 mb-4">
                24/7 crisis support and suicide prevention
              </p>
              <a
                href={`tel:${crisisResources.hotline}`}
                className="btn-primary w-full"
              >
                Call Now
              </a>
            </div>

            {/* Crisis Text Line */}
            <div className="card text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ChatBubbleLeftRightIcon className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Crisis Text Line
              </h3>
              <p className="text-lg font-bold text-blue-600 mb-2">
                Text HOME to {crisisResources.textLine}
              </p>
              <p className="text-gray-600 mb-4">
                Free, 24/7 crisis support via text
              </p>
              <a
                href={`sms:${crisisResources.textLine}`}
                className="btn-primary w-full"
              >
                Text Now
              </a>
            </div>

            {/* Emergency Services */}
            <div className="card text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheckIcon className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Emergency Services
              </h3>
              <p className="text-3xl font-bold text-orange-600 mb-2">
                911
              </p>
              <p className="text-gray-600 mb-4">
                For immediate life-threatening emergencies
              </p>
              <a
                href="tel:911"
                className="btn-primary w-full"
              >
                Call 911
              </a>
            </div>
          </div>
        </motion.div>

        {/* Additional Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Additional Support Resources
          </h2>
          
          <div className="space-y-4">
            {crisisResources.localResources.slice(3).map((resource, index) => (
              <div key={index} className="card">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {resource.name}
                    </h3>
                    <p className="text-gray-600 mb-2">
                      {resource.description}
                    </p>
                    <div className="flex items-center space-x-4">
                      <span className="text-lg font-bold text-primary-600">
                        {resource.number}
                      </span>
                      <div className="flex items-center space-x-1 text-sm text-gray-500">
                        <ClockIcon className="w-4 h-4" />
                        <span>{resource.available}</span>
                      </div>
                    </div>
                  </div>
                  <div className="ml-4">
                    {resource.number.includes('1-800') ? (
                      <a
                        href={`tel:${resource.number}`}
                        className="btn-secondary"
                      >
                        Call
                      </a>
                    ) : (
                      <a
                        href={crisisResources.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary"
                      >
                        Visit
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Support Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Remember
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {supportTips.map((tip, index) => (
              <div key={index} className="flex items-start space-x-3 p-4 bg-gradient-warm bg-opacity-20 rounded-xl">
                <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <HeartIcon className="w-3 h-3 text-white" />
                </div>
                <p className="text-gray-700">{tip}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Online Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-center"
        >
          <div className="card">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <GlobeAltIcon className="w-8 h-8 text-primary-600" />
              <h2 className="text-2xl font-bold text-gray-900">
                Online Resources
              </h2>
            </div>
            <p className="text-gray-600 mb-6">
              Visit these websites for additional support and information
            </p>
            <a
              href={crisisResources.website}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Visit Support Website
            </a>
          </div>
        </motion.div>

        {/* Footer Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-12"
        >
          <div className="bg-gradient-primary rounded-2xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">
              Your Life Matters
            </h3>
            <p className="text-lg opacity-90 max-w-2xl mx-auto">
              No matter what you're going through, there are people who care about you and want to help. 
              You don't have to face this alone. Reach out for support - it's the bravest thing you can do.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CrisisSupport;
