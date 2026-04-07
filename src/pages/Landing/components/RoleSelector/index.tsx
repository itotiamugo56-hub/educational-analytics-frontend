// src/pages/Landing/components/RoleSelector/index.tsx
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

interface RoleSelectorProps {
  onClose: () => void;
  onRoleSelect: (role: 'parent' | 'teacher' | 'headteacher') => void;
}

const roles = [
  {
    id: 'parent',
    title: '👨‍👩‍👧 Parent',
    description: 'Track your child\'s progress, receive alerts, and celebrate achievements.',
    features: ['Real-time grades', 'Attendance tracking', 'Teacher messages', 'Progress reports'],
    gradient: 'from-blue-500 to-cyan-500',
    action: 'View Child\'s Dashboard'
  },
  {
    id: 'teacher',
    title: '👩‍🏫 Teacher',
    description: 'Manage classes, track student performance, and identify at-risk students.',
    features: ['Class analytics', 'Student insights', 'Alert management', 'Bulk actions'],
    gradient: 'from-emerald-500 to-teal-500',
    action: 'Access Teacher Portal'
  },
  {
    id: 'headteacher',
    title: '🏫 Headteacher',
    description: 'School-wide intelligence, strategic insights, and administrative controls.',
    features: ['School overview', 'Teacher effectiveness', 'Budget planning', 'Regulatory reports'],
    gradient: 'from-purple-500 to-pink-500',
    action: 'Open Command Center'
  },
];

export const RoleSelector = ({ onClose, onRoleSelect }: RoleSelectorProps) => {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleContinue = () => {
    if (selectedRole) {
      onRoleSelect(selectedRole as any);
      // Redirect to login with role context
      window.location.href = `/login?role=${selectedRole}`;
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative max-w-5xl w-full bg-surface-1 rounded-2xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div>
              <h2 className="text-2xl font-bold">Welcome to Atlas Analytics</h2>
              <p className="text-text-secondary">Select your role to continue</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-surface-2 rounded-lg transition-colors"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Role Cards */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {roles.map((role) => (
                <motion.div
                  key={role.id}
                  whileHover={{ y: -4 }}
                  onClick={() => setSelectedRole(role.id)}
                  className={`
                    cursor-pointer rounded-xl p-5 transition-all border-2
                    ${selectedRole === role.id 
                      ? `border-primary bg-gradient-to-br ${role.gradient}/10` 
                      : 'border-border hover:border-primary/50'
                    }
                  `}
                >
                  <div className="text-4xl mb-3">{role.title.split(' ')[0]}</div>
                  <h3 className="text-lg font-semibold mb-2">{role.title}</h3>
                  <p className="text-sm text-text-secondary mb-4">{role.description}</p>
                  
                  <div className="space-y-2">
                    {role.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <span className="text-success">✓</span>
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Continue Button */}
            <div className="mt-6 flex justify-end">
              <button
                onClick={handleContinue}
                disabled={!selectedRole}
                className={`
                  px-6 py-2 rounded-lg font-medium transition-all
                  ${selectedRole 
                    ? 'bg-primary text-white hover:bg-primary-dark' 
                    : 'bg-surface-2 text-text-secondary cursor-not-allowed'
                  }
                `}
              >
                Continue as {selectedRole ? roles.find(r => r.id === selectedRole)?.title : 'Selected Role'}
              </button>
            </div>
          </div>

          {/* Footer Note */}
          <div className="p-4 bg-surface-2 text-center text-xs text-text-secondary border-t border-border">
            New school? <button className="text-primary hover:underline">Start onboarding →</button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};