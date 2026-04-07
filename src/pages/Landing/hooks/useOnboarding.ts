import { useState, useEffect } from 'react';

interface UseOnboardingReturn {
  needsOnboarding: boolean;
  startOnboarding: () => void;
  completeOnboarding: () => void;
  skipOnboarding: () => void;
  onboardingStep: number;
  setOnboardingStep: (step: number) => void;
}

export const useOnboarding = (): UseOnboardingReturn => {
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);

  useEffect(() => {
    // Check if onboarding has been completed
    const onboardingCompleted = localStorage.getItem('onboarding_completed');
    const schoolRegistered = localStorage.getItem('school_registered');
    
    if (!onboardingCompleted && !schoolRegistered) {
      setNeedsOnboarding(true);
    }
  }, []);

  const startOnboarding = () => {
    setNeedsOnboarding(true);
    setOnboardingStep(1);
  };

  const completeOnboarding = () => {
    localStorage.setItem('onboarding_completed', 'true');
    setNeedsOnboarding(false);
  };

  const skipOnboarding = () => {
    localStorage.setItem('onboarding_completed', 'skipped');
    setNeedsOnboarding(false);
  };

  return {
    needsOnboarding,
    startOnboarding,
    completeOnboarding,
    skipOnboarding,
    onboardingStep,
    setOnboardingStep
  };
};