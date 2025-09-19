import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MicrophoneIcon, 
  PencilIcon, 
  PhotoIcon,
  PlayIcon,
  StopIcon,
  PaperAirplaneIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { useCrisis } from '../contexts/CrisisContext';
import { journalAPI } from '../utils/api';
import { JournalEntry, MoodType, RecordingState } from '../types';

const Journal: React.FC = () => {
  const { user } = useAuth();
  const { detectCrisis } = useCrisis();
  const [activeTab, setActiveTab] = useState<'voice' | 'text' | 'doodle'>('voice');
  const [textContent, setTextContent] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [recording, setRecording] = useState<RecordingState>({
    isRecording: false,
    duration: 0,
    waveform: []
  });
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [canvasData, setCanvasData] = useState('');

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

  const [selectedMood, setSelectedMood] = useState<MoodType>('calm');

  // Voice recording functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecording(prev => ({ ...prev, audioBlob }));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setRecording(prev => ({ ...prev, isRecording: true, duration: 0 }));

      // Update duration
      const interval = setInterval(() => {
        setRecording(prev => {
          if (prev.isRecording) {
            return { ...prev, duration: prev.duration + 1 };
          }
          clearInterval(interval);
          return prev;
        });
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording.isRecording) {
      mediaRecorderRef.current.stop();
      setRecording(prev => ({ ...prev, isRecording: false }));
    }
  };

  // Drawing functions
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#7C6FF6';
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      setCanvasData(canvas.toDataURL());
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      setCanvasData('');
    }
  };

  // Submit functions
  const handleVoiceSubmit = async () => {
    if (!recording.audioBlob) return;

    setIsProcessing(true);
    try {
      const result = await journalAPI.processVoice(recording.audioBlob);
      setGeneratedContent(result);
      
      // Detect crisis in transcription
      if (result.transcription) {
        detectCrisis(result.transcription);
      }
    } catch (error) {
      console.error('Voice processing failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTextSubmit = async () => {
    if (!textContent.trim()) return;

    setIsProcessing(true);
    try {
      const entry = await journalAPI.createEntry({
        type: 'text',
        content: textContent,
        mood: selectedMood
      });
      setGeneratedContent(entry);
      
      // Detect crisis in text
      detectCrisis(textContent);
    } catch (error) {
      console.error('Text processing failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDoodleSubmit = async () => {
    if (!canvasData) return;

    setIsProcessing(true);
    try {
      const result = await journalAPI.processDoodle(canvasData);
      setGeneratedContent(result);
      
      // Detect crisis in interpretation
      if (result.interpretation) {
        detectCrisis(result.interpretation);
      }
    } catch (error) {
      console.error('Doodle processing failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-calm-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Express Yourself
          </h1>
          <p className="text-gray-600">
            Share your thoughts, feelings, and experiences in a safe space
          </p>
        </div>

        {/* Mood Selection */}
        <div className="card mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            How are you feeling right now?
          </h3>
          <div className="grid grid-cols-4 gap-3">
            {moods.map((mood) => (
              <button
                key={mood.type}
                onClick={() => setSelectedMood(mood.type)}
                className={`mood-emoji ${
                  selectedMood === mood.type ? 'active' : 'hover:bg-gray-50'
                }`}
                title={mood.label}
              >
                {mood.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="card mb-6">
          <div className="flex space-x-1 mb-6">
            {[
              { id: 'voice', label: 'Voice', icon: MicrophoneIcon },
              { id: 'text', label: 'Text', icon: PencilIcon },
              { id: 'doodle', label: 'Doodle', icon: PhotoIcon },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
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
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'voice' && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="w-32 h-32 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                      {recording.isRecording ? (
                        <StopIcon className="w-16 h-16 text-white" />
                      ) : (
                        <MicrophoneIcon className="w-16 h-16 text-white" />
                      )}
                    </div>
                    
                    {recording.isRecording && (
                      <div className="mb-4">
                        <div className="text-2xl font-bold text-primary-600">
                          {formatDuration(recording.duration)}
                        </div>
                        <div className="flex justify-center space-x-1 mt-2">
                          {[...Array(5)].map((_, i) => (
                            <div
                              key={i}
                              className="waveform w-1"
                              style={{
                                height: `${Math.random() * 20 + 10}px`,
                                animationDelay: `${i * 0.1}s`
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="space-y-4">
                      {!recording.isRecording ? (
                        <button
                          onClick={startRecording}
                          className="btn-primary"
                        >
                          <MicrophoneIcon className="w-5 h-5 mr-2" />
                          Start Recording
                        </button>
                      ) : (
                        <button
                          onClick={stopRecording}
                          className="btn-secondary"
                        >
                          <StopIcon className="w-5 h-5 mr-2" />
                          Stop Recording
                        </button>
                      )}
                      
                      {recording.audioBlob && !recording.isRecording && (
                        <button
                          onClick={handleVoiceSubmit}
                          disabled={isProcessing}
                          className="btn-primary disabled:opacity-50"
                        >
                          {isProcessing ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                          ) : (
                            <PaperAirplaneIcon className="w-5 h-5 mr-2" />
                          )}
                          Process Recording
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'text' && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      What's on your mind?
                    </label>
                    <textarea
                      value={textContent}
                      onChange={(e) => setTextContent(e.target.value)}
                      placeholder="Share your thoughts, feelings, or experiences..."
                      className="input-field min-h-[200px] resize-none"
                      rows={8}
                    />
                  </div>
                  
                  <button
                    onClick={handleTextSubmit}
                    disabled={!textContent.trim() || isProcessing}
                    className="btn-primary disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    ) : (
                      <PaperAirplaneIcon className="w-5 h-5 mr-2" />
                    )}
                    Share Your Thoughts
                  </button>
                </div>
              )}

              {activeTab === 'doodle' && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Draw how you're feeling
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-4">
                      <canvas
                        ref={canvasRef}
                        width={400}
                        height={300}
                        className="border border-gray-200 rounded-lg cursor-crosshair"
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                      />
                    </div>
                    
                    <div className="flex justify-between items-center mt-4">
                      <button
                        onClick={clearCanvas}
                        className="text-sm text-gray-600 hover:text-gray-800"
                      >
                        Clear Canvas
                      </button>
                      
                      <button
                        onClick={handleDoodleSubmit}
                        disabled={!canvasData || isProcessing}
                        className="btn-primary disabled:opacity-50"
                      >
                        {isProcessing ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        ) : (
                          <PaperAirplaneIcon className="w-5 h-5 mr-2" />
                        )}
                        Process Drawing
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Generated Content */}
        {generatedContent && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-center space-x-2 mb-4">
              <SparklesIcon className="w-6 h-6 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">
                Your Reflection
              </h3>
            </div>
            
            {generatedContent.generated_narrative && (
              <div className="bg-gradient-warm bg-opacity-20 p-4 rounded-xl mb-4">
                <p className="text-gray-700 italic">
                  "{generatedContent.generated_narrative}"
                </p>
              </div>
            )}
            
            {generatedContent.generated_art && (
              <div className="mb-4">
                <img
                  src={generatedContent.generated_art}
                  alt="Generated art"
                  className="w-full max-w-md mx-auto rounded-lg shadow-lg"
                />
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Feeling: {moods.find(m => m.type === selectedMood)?.emoji} {moods.find(m => m.type === selectedMood)?.label}
              </div>
              <button
                onClick={() => setGeneratedContent(null)}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                Create Another
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Journal;
