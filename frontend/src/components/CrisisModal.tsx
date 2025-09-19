import React from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { 
  ExclamationTriangleIcon, 
  PhoneIcon, 
  ChatBubbleLeftRightIcon,
  GlobeAltIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { useCrisis } from '../contexts/CrisisContext';

const CrisisModal: React.FC = () => {
  const { 
    isCrisisModalOpen, 
    closeCrisisModal, 
    crisisDetection, 
    crisisResources 
  } = useCrisis();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'high':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const getSeverityMessage = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'We\'re concerned about you. Please reach out for help immediately.';
      case 'high':
        return 'We\'re here to support you. Consider reaching out for help.';
      case 'medium':
        return 'Remember, you\'re not alone. Support is available.';
      default:
        return 'We care about your wellbeing.';
    }
  };

  return (
    <Transition appear show={isCrisisModalOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={closeCrisisModal}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-warm-100 rounded-full flex items-center justify-center">
                      <ExclamationTriangleIcon className="w-6 h-6 text-warm-600" />
                    </div>
                    <div>
                      <Dialog.Title as="h3" className="text-lg font-semibold text-gray-900">
                        You're Not Alone
                      </Dialog.Title>
                      <p className="text-sm text-gray-600">
                        {crisisDetection ? getSeverityMessage(crisisDetection.severity) : 'Support is available'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={closeCrisisModal}
                    className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>

                {crisisDetection && (
                  <div className={`mb-6 p-4 rounded-xl border ${getSeverityColor(crisisDetection.severity)}`}>
                    <h4 className="font-medium mb-2">Immediate Support Available</h4>
                    <ul className="text-sm space-y-1">
                      {crisisDetection.suggestedActions.map((action, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <span className="text-xs mt-1">•</span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Get Help Now</h4>
                  
                  {/* Crisis Hotline */}
                  <a
                    href={`tel:${crisisResources.hotline}`}
                    className="flex items-center space-x-3 p-4 bg-red-50 border border-red-200 rounded-xl hover:bg-red-100 transition-colors duration-200"
                  >
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <PhoneIcon className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <div className="font-medium text-red-900">Crisis Hotline</div>
                      <div className="text-sm text-red-700">{crisisResources.hotline}</div>
                    </div>
                  </a>

                  {/* Crisis Text Line */}
                  <a
                    href={`sms:${crisisResources.textLine}`}
                    className="flex items-center space-x-3 p-4 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors duration-200"
                  >
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <ChatBubbleLeftRightIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium text-blue-900">Crisis Text Line</div>
                      <div className="text-sm text-blue-700">Text HOME to {crisisResources.textLine}</div>
                    </div>
                  </a>

                  {/* Website */}
                  <a
                    href={crisisResources.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-3 p-4 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition-colors duration-200"
                  >
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <GlobeAltIcon className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="font-medium text-green-900">Online Resources</div>
                      <div className="text-sm text-green-700">Visit support website</div>
                    </div>
                  </a>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500 text-center">
                    This is a safe space. Your privacy is protected, and these resources are here to help.
                  </p>
                </div>

                <div className="mt-4 flex space-x-3">
                  <button
                    onClick={closeCrisisModal}
                    className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                  >
                    I'm Safe
                  </button>
                  <a
                    href={`tel:${crisisResources.hotline}`}
                    className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors duration-200 text-center"
                  >
                    Call Now
                  </a>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default CrisisModal;
