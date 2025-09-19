import React, { createContext, useContext, useState, useCallback } from 'react';
import { CrisisDetection, CrisisResources } from '../types';

interface CrisisContextType {
  crisisDetection: CrisisDetection | null;
  isCrisisModalOpen: boolean;
  crisisResources: CrisisResources;
  detectCrisis: (content: string) => void;
  openCrisisModal: () => void;
  closeCrisisModal: () => void;
  clearCrisisDetection: () => void;
}

const CrisisContext = createContext<CrisisContextType | undefined>(undefined);

const defaultCrisisResources: CrisisResources = {
  hotline: '988',
  textLine: '741741',
  website: 'https://suicidepreventionlifeline.org',
  localResources: [
    'National Suicide Prevention Lifeline: 988',
    'Crisis Text Line: Text HOME to 741741',
    'Emergency Services: 911',
  ],
};

export const CrisisProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [crisisDetection, setCrisisDetection] = useState<CrisisDetection | null>(null);
  const [isCrisisModalOpen, setIsCrisisModalOpen] = useState(false);
  const [crisisResources] = useState<CrisisResources>(defaultCrisisResources);

  const detectCrisis = useCallback((content: string) => {
    // Crisis detection keywords and patterns
    const crisisKeywords = [
      'suicide', 'kill myself', 'end it all', 'not worth living',
      'want to die', 'better off dead', 'self harm', 'hurt myself',
      'hopeless', 'no point', 'give up', 'can\'t go on',
    ];

    const severeKeywords = [
      'suicide', 'kill myself', 'end it all', 'self harm',
    ];

    const contentLower = content.toLowerCase();
    
    // Check for severe crisis indicators
    const hasSevereIndicators = severeKeywords.some(keyword => 
      contentLower.includes(keyword)
    );

    // Check for general crisis indicators
    const hasCrisisIndicators = crisisKeywords.some(keyword => 
      contentLower.includes(keyword)
    );

    if (hasSevereIndicators) {
      setCrisisDetection({
        isCrisis: true,
        severity: 'critical',
        triggers: severeKeywords.filter(keyword => contentLower.includes(keyword)),
        suggestedActions: [
          'Please reach out to a crisis helpline immediately',
          'You are not alone - help is available',
          'Consider speaking with a trusted adult or professional',
        ],
      });
      setIsCrisisModalOpen(true);
    } else if (hasCrisisIndicators) {
      setCrisisDetection({
        isCrisis: true,
        severity: 'high',
        triggers: crisisKeywords.filter(keyword => contentLower.includes(keyword)),
        suggestedActions: [
          'Consider speaking with a mental health professional',
          'Reach out to a trusted friend or family member',
          'Remember that these feelings are temporary',
        ],
      });
      setIsCrisisModalOpen(true);
    } else {
      setCrisisDetection(null);
    }
  }, []);

  const openCrisisModal = useCallback(() => {
    setIsCrisisModalOpen(true);
  }, []);

  const closeCrisisModal = useCallback(() => {
    setIsCrisisModalOpen(false);
  }, []);

  const clearCrisisDetection = useCallback(() => {
    setCrisisDetection(null);
    setIsCrisisModalOpen(false);
  }, []);

  const value: CrisisContextType = {
    crisisDetection,
    isCrisisModalOpen,
    crisisResources,
    detectCrisis,
    openCrisisModal,
    closeCrisisModal,
    clearCrisisDetection,
  };

  return <CrisisContext.Provider value={value}>{children}</CrisisContext.Provider>;
};

export const useCrisis = () => {
  const context = useContext(CrisisContext);
  if (context === undefined) {
    throw new Error('useCrisis must be used within a CrisisProvider');
  }
  return context;
};
