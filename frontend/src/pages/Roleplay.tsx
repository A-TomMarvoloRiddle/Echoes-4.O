import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChatBubbleLeftRightIcon, 
  UserIcon,
  SparklesIcon,
  PlayIcon,
  StopIcon,
  ArrowRightIcon,
  TrophyIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { roleplayAPI } from '../utils/api';
import { RoleplaySession, RoleplayScenario, RoleplayMessage } from '../types';

const Roleplay: React.FC = () => {
  const { user } = useAuth();
  const [scenarios, setScenarios] = useState<RoleplayScenario[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<RoleplayScenario | null>(null);
  const [currentSession, setCurrentSession] = useState<RoleplaySession | null>(null);
  const [messages, setMessages] = useState<RoleplayMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const personas = {
    parent: { name: 'Parent', emoji: '👨‍👩‍👧‍👦', color: 'bg-blue-500' },
    friend: { name: 'Friend', emoji: '👫', color: 'bg-green-500' },
    teacher: { name: 'Teacher', emoji: '👩‍🏫', color: 'bg-purple-500' },
    counselor: { name: 'Counselor', emoji: '🧑‍⚕️', color: 'bg-pink-500' },
    sibling: { name: 'Sibling', emoji: '👨‍👧', color: 'bg-orange-500' },
  };

  useEffect(() => {
    fetchScenarios();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchScenarios = async () => {
    setIsLoading(true);
    try {
      const data = await roleplayAPI.getScenarios();
      setScenarios(data);
    } catch (error) {
      console.error('Failed to fetch scenarios:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const startSession = async (scenario: RoleplayScenario) => {
    setIsLoading(true);
    try {
      const session = await roleplayAPI.createSession(scenario.id);
      setCurrentSession(session);
      setSelectedScenario(scenario);
      setMessages([]);
      setShowFeedback(false);
    } catch (error) {
      console.error('Failed to start session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !currentSession) return;

    const userMessage: RoleplayMessage = {
      id: Date.now().toString(),
      session_id: currentSession.id,
      role: 'user',
      content: newMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setIsProcessing(true);

    try {
      const response = await roleplayAPI.sendMessage(currentSession.id, newMessage);
      
      const aiMessage: RoleplayMessage = {
        id: (Date.now() + 1).toString(),
        session_id: currentSession.id,
        role: 'ai',
        content: response.aiResponse,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);

      // Check if session is completed
      if (response.feedback) {
        setShowFeedback(true);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const endSession = async () => {
    if (!currentSession) return;

    try {
      const response = await roleplayAPI.completeSession(currentSession.id);
      setShowFeedback(true);
    } catch (error) {
      console.error('Failed to end session:', error);
    }
  };

  const startNewSession = () => {
    setCurrentSession(null);
    setSelectedScenario(null);
    setMessages([]);
    setShowFeedback(false);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (isLoading && !currentSession) {
    return (
      <div className="min-h-screen bg-calm-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading scenarios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-calm-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Practice Conversations
          </h1>
          <p className="text-gray-600">
            Build confidence by practicing difficult conversations in a safe space
          </p>
        </div>

        {!currentSession ? (
          /* Scenario Selection */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scenarios.map((scenario, index) => {
              const persona = personas[scenario.persona as keyof typeof personas];
              return (
                <motion.div
                  key={scenario.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="card-hover cursor-pointer"
                  onClick={() => startSession(scenario)}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 ${persona?.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <span className="text-2xl">{persona?.emoji}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">
                          {scenario.title}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(scenario.difficulty)}`}>
                          {scenario.difficulty}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">
                        {scenario.description}
                      </p>
                      <p className="text-xs text-gray-500">
                        Context: {scenario.context}
                      </p>
                    </div>
                    <ArrowRightIcon className="w-5 h-5 text-gray-400" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          /* Chat Interface */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Chat Area */}
            <div className="lg:col-span-3">
              <div className="card h-[600px] flex flex-col">
                {/* Chat Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-100">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 ${personas[selectedScenario?.persona as keyof typeof personas]?.color} rounded-full flex items-center justify-center`}>
                      <span className="text-lg">{personas[selectedScenario?.persona as keyof typeof personas]?.emoji}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {personas[selectedScenario?.persona as keyof typeof personas]?.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {selectedScenario?.title}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={endSession}
                      className="px-3 py-1 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                    >
                      End Session
                    </button>
                    <button
                      onClick={startNewSession}
                      className="px-3 py-1 text-sm bg-primary-100 text-primary-600 rounded-lg hover:bg-primary-200 transition-colors duration-200"
                    >
                      New Session
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  <AnimatePresence>
                    {messages.map((message, index) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.1 }}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-xs lg:max-w-md ${message.role === 'user' ? 'chat-bubble user' : 'chat-bubble ai'}`}>
                          <p className="text-sm">{message.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  {isProcessing && (
                    <div className="flex justify-start">
                      <div className="chat-bubble ai">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="p-4 border-t border-gray-100">
                  <div className="flex space-x-3">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      placeholder="Type your message..."
                      className="flex-1 input-field"
                      disabled={isProcessing}
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!newMessage.trim() || isProcessing}
                      className="btn-primary disabled:opacity-50"
                    >
                      <ArrowRightIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="space-y-6">
                {/* Session Info */}
                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Session Info
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600">Scenario</p>
                      <p className="font-medium text-gray-900">
                        {selectedScenario?.title}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Difficulty</p>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(selectedScenario?.difficulty || 'easy')}`}>
                        {selectedScenario?.difficulty}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Messages</p>
                      <p className="font-medium text-gray-900">
                        {messages.length}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tips */}
                <div className="card">
                  <div className="flex items-center space-x-2 mb-4">
                    <LightBulbIcon className="w-5 h-5 text-yellow-600" />
                    <h3 className="font-semibold text-gray-900">
                      Tips
                    </h3>
                  </div>
                  <div className="space-y-3 text-sm text-gray-600">
                    <p>• Be honest about your feelings</p>
                    <p>• Ask for what you need</p>
                    <p>• Listen actively to responses</p>
                    <p>• Practice makes perfect</p>
                  </div>
                </div>

                {/* Feedback */}
                {showFeedback && currentSession?.feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card"
                  >
                    <div className="flex items-center space-x-2 mb-4">
                      <TrophyIcon className="w-5 h-5 text-yellow-600" />
                      <h3 className="font-semibold text-gray-900">
                        Session Feedback
                      </h3>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Overall Score</p>
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary-500 h-2 rounded-full"
                              style={{ width: `${currentSession.feedback.confidence}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-900">
                            {currentSession.feedback.confidence}%
                          </span>
                        </div>
                      </div>
                      
                      {currentSession.feedback.suggestions && (
                        <div>
                          <p className="text-sm text-gray-600 mb-2">Suggestions</p>
                          <ul className="space-y-1">
                            {currentSession.feedback.suggestions.slice(0, 3).map((suggestion, index) => (
                              <li key={index} className="text-sm text-gray-700">
                                • {suggestion}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Roleplay;
