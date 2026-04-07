import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Input } from '../../../../components/ui/primitives/Input';
import { useToast } from '../../../../components/ui/overlays/ToastProvider';

interface OnboardingFlowProps {
  onComplete: () => void;
}

export const OnboardingFlow = ({ onComplete }: OnboardingFlowProps) => {
  const [step, setStep] = useState(1);
  const [schoolData, setSchoolData] = useState({
    name: '',
    email: '',
    phone: '',
    students: '',
    teachers: ''
  });
  const { showToast } = useToast();

  const handleNext = () => {
    if (step === 1 && !schoolData.name) {
      showToast({ message: 'Please enter your school name', variant: 'error' });
      return;
    }
    if (step === 2 && !schoolData.email) {
      showToast({ message: 'Please enter your email', variant: 'error' });
      return;
    }
    setStep(step + 1);
  };

  const handleComplete = () => {
    showToast({ message: 'School registered successfully!', variant: 'success' });
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <Card variant="elevated" className="max-w-md w-full p-6">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">🏫</span>
          </div>
          <h2 className="text-xl font-bold">Welcome to Atlas Analytics</h2>
          <p className="text-text-secondary text-sm">Let's get your school set up</p>
        </div>

        <div className="flex justify-center gap-2 mb-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-1 w-12 rounded-full transition-all ${
                i === step ? 'bg-primary' : i < step ? 'bg-success' : 'bg-surface-2'
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            {step === 1 && (
              <>
                <Input
                  label="School Name"
                  placeholder="e.g., Nairobi Academy"
                  value={schoolData.name}
                  onChange={(e) => setSchoolData({ ...schoolData, name: e.target.value })}
                  required
                />
                <Input
                  label="Number of Students"
                  type="number"
                  placeholder="e.g., 500"
                  value={schoolData.students}
                  onChange={(e) => setSchoolData({ ...schoolData, students: e.target.value })}
                />
              </>
            )}

            {step === 2 && (
              <>
                <Input
                  label="Admin Email"
                  type="email"
                  placeholder="admin@school.com"
                  value={schoolData.email}
                  onChange={(e) => setSchoolData({ ...schoolData, email: e.target.value })}
                  required
                />
                <Input
                  label="Phone Number"
                  placeholder="+254 700 000 000"
                  value={schoolData.phone}
                  onChange={(e) => setSchoolData({ ...schoolData, phone: e.target.value })}
                />
                <Input
                  label="Number of Teachers"
                  type="number"
                  placeholder="e.g., 30"
                  value={schoolData.teachers}
                  onChange={(e) => setSchoolData({ ...schoolData, teachers: e.target.value })}
                />
              </>
            )}

            {step === 3 && (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto">
                  <span className="text-3xl">🎉</span>
                </div>
                <h3 className="text-lg font-semibold">Ready to start!</h3>
                <p className="text-text-secondary text-sm">
                  We'll guide you through importing your first data set.
                </p>
                <div className="bg-primary/5 rounded-lg p-3 text-sm">
                  <strong>Next steps:</strong>
                  <ul className="text-left mt-2 space-y-1">
                    <li>✓ Upload your student list</li>
                    <li>✓ Import exam results</li>
                    <li>✓ Set up alert thresholds</li>
                    <li>✓ Invite teachers and parents</li>
                  </ul>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between gap-3 mt-6">
          {step > 1 && (
            <Button variant="ghost" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          <div className="flex-1" />
          {step < 3 ? (
            <Button variant="primary" onClick={handleNext}>
              Continue
            </Button>
          ) : (
            <Button variant="primary" onClick={handleComplete}>
              Get Started
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};