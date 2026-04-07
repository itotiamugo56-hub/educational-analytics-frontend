import { useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { HeroSection } from './components/HeroSection';
import { RoleSelector } from './components/RoleSelector';
import { FeaturesSection } from './components/FeaturesSection';
import { OnboardingFlow } from './components/OnboardingFlow';
import { GlobalFooter } from './components/GlobalFooter';
import { Navigation } from './components/Navigation';
import { useAuth } from './hooks/useAuth';
import { useOnboarding } from './hooks/useOnboarding';
import { SparklesIcon, XMarkIcon } from '@heroicons/react/24/outline';

export const Landing = () => {
  const [showRoleSelector, setShowRoleSelector] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'parent' | 'teacher' | 'headteacher' | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showTeaserModal, setShowTeaserModal] = useState(false);
  const [hasScrolledToFeatures, setHasScrolledToFeatures] = useState(false);
  const [timeOnPage, setTimeOnPage] = useState(0);
  const { isAuthenticated, user } = useAuth();
  const { needsOnboarding, startOnboarding, completeOnboarding } = useOnboarding();
  const { scrollY } = useScroll();
  
  const headerOpacity = useTransform(scrollY, [0, 100], [1, 0.95]);
  const headerBlur = useTransform(scrollY, [0, 100], [0, 8]);

  // If authenticated, redirect to role-specific dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'parent') window.location.href = '/parent-portal';
      if (user.role === 'teacher') window.location.href = '/dashboard';
      if (user.role === 'headteacher') window.location.href = '/school-intelligence';
    }
  }, [isAuthenticated, user]);

  // Track time on page for teaser modal
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeOnPage(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Smart teaser modal triggers
  useEffect(() => {
    // Don't show if already authenticated or onboarding
    if (isAuthenticated || showOnboarding) return;

    // Trigger 1: User scrolls past features section
    const handleScroll = () => {
      const featuresSection = document.getElementById('features-section');
      if (featuresSection) {
        const rect = featuresSection.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.5 && !hasScrolledToFeatures && !showTeaserModal) {
          setHasScrolledToFeatures(true);
          setTimeout(() => setShowTeaserModal(true), 1000);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasScrolledToFeatures, showTeaserModal, isAuthenticated, showOnboarding]);

  // Trigger 2: Time-based (45 seconds of engagement)
  useEffect(() => {
    if (timeOnPage === 45 && !showTeaserModal && !hasScrolledToFeatures && !isAuthenticated && !showOnboarding) {
      setShowTeaserModal(true);
    }
  }, [timeOnPage, showTeaserModal, hasScrolledToFeatures, isAuthenticated, showOnboarding]);

  // Trigger 3: Exit intent (mouse leaves window)
  useEffect(() => {
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !showTeaserModal && !isAuthenticated && !showOnboarding) {
        setShowTeaserModal(true);
      }
    };
    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, [showTeaserModal, isAuthenticated, showOnboarding]);

  // Show onboarding for new schools
  useEffect(() => {
    if (needsOnboarding && !isAuthenticated) {
      setShowOnboarding(true);
    }
  }, [needsOnboarding, isAuthenticated]);

  const handleRoleSelect = (role: 'parent' | 'teacher' | 'headteacher') => {
    setSelectedRole(role);
    setShowRoleSelector(false);
    setShowTeaserModal(false);
    
    // Set role in localStorage for dashboard to pick up
    localStorage.setItem('user_role', role);
    
    // For testing: Direct redirect to dashboard without authentication
    if (role === 'headteacher') {
      window.location.href = '/dashboard';
    } else if (role === 'teacher') {
      window.location.href = '/dashboard';
    } else {
      window.location.href = `/login?role=${role}`;
    }
  };

  const handleTeaserAction = () => {
    setShowTeaserModal(false);
    setShowOnboarding(true);
  };

  const dismissTeaser = () => {
    setShowTeaserModal(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Animated Background Gradient */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-1/4 -right-1/4 w-96 h-96 rounded-full bg-primary/10 blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [0, -90, 0],
          }}
          transition={{ duration: 25, repeat: Infinity }}
          className="absolute bottom-1/4 -left-1/4 w-96 h-96 rounded-full bg-secondary/10 blur-3xl"
        />
      </div>

      {/* Sticky Navigation */}
      <motion.nav
        style={{
          opacity: headerOpacity,
          backdropFilter: `blur(${headerBlur}px)`,
        }}
        className="sticky top-0 z-50 bg-background/80 border-b border-border"
      >
        <Navigation 
          onRoleSelect={() => setShowRoleSelector(true)}
          isAuthenticated={isAuthenticated}
          user={user}
        />
      </motion.nav>

      {/* Hero Section */}
      <HeroSection onGetStarted={() => setShowRoleSelector(true)} />

      {/* Role Selector Modal */}
      {showRoleSelector && (
        <RoleSelector
          onClose={() => setShowRoleSelector(false)}
          onRoleSelect={handleRoleSelect}
        />
      )}

      {/* Onboarding Flow */}
      {showOnboarding && (
        <OnboardingFlow onComplete={completeOnboarding} />
      )}

      {/* Smart Teaser Modal - Triggers based on behavior */}
      <AnimatePresence>
        {showTeaserModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
            onClick={dismissTeaser}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative max-w-md w-full bg-surface-1 rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={dismissTeaser}
                className="absolute top-4 right-4 p-1 hover:bg-surface-2 rounded-lg transition-colors z-10"
              >
                <XMarkIcon className="w-5 h-5 text-text-secondary" />
              </button>

              {/* Animated gradient header */}
              <div className="relative h-32 bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center"
                >
                  <SparklesIcon className="w-8 h-8 text-white" />
                </motion.div>
              </div>

              {/* Content */}
              <div className="p-6 text-center">
                <h3 className="text-2xl font-bold mb-2">
                  Ready to transform your school?
                </h3>
                <p className="text-text-secondary mb-6">
                  Join hundreds of schools already using Atlas Analytics to predict student outcomes and improve performance.
                </p>

                {/* Value props */}
                <div className="space-y-3 mb-6 text-left">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center">
                      <span className="text-success">✓</span>
                    </div>
                    <span className="text-sm">14-day free trial, no credit card required</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center">
                      <span className="text-success">✓</span>
                    </div>
                    <span className="text-sm">Set up in under 10 minutes</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center">
                      <span className="text-success">✓</span>
                    </div>
                    <span className="text-sm">Dedicated onboarding support</span>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleTeaserAction}
                    className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark transition-colors"
                  >
                    Start Free Trial
                  </button>
                  <button
                    onClick={() => {
                      setShowTeaserModal(false);
                      setShowRoleSelector(true);
                    }}
                    className="w-full py-3 border border-border rounded-xl font-medium hover:bg-surface-1 transition-colors"
                  >
                    I'm already a customer → Sign in
                  </button>
                </div>

                <p className="text-xs text-text-secondary mt-4">
                  No commitment. Cancel anytime.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Features Section with ID for scroll detection */}
      <div id="features-section">
        <FeaturesSection />
      </div>

      {/* Live Demo Section - No Login Required */}
      <section className="py-24 px-6">
        <div className="max-w-350 mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              See it in action
            </h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Explore an interactive demo with sample data. No account needed.
            </p>
          </div>
          
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border">
            <div className="absolute top-0 left-0 right-0 h-12 bg-surface-1 border-b border-border flex items-center px-4 gap-2">
              <div className="w-3 h-3 rounded-full bg-danger" />
              <div className="w-3 h-3 rounded-full bg-warning" />
              <div className="w-3 h-3 rounded-full bg-success" />
              <div className="flex-1 text-center text-sm text-text-secondary">
                Live Preview • School Intelligence Demo
              </div>
            </div>
            <iframe 
              src="/school-intelligence?demo=true"
              className="w-full h-[600px]"
              title="Live Demo"
            />
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-24 px-6 bg-surface-1">
        <div className="max-w-350 mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Trusted by schools across Kenya
          </h2>
          <p className="text-text-secondary mb-12">
            Join hundreds of educators transforming how they understand student success
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl mb-2">🏫</div>
              <div className="font-medium">Nairobi Academy</div>
              <div className="text-sm text-text-secondary">+45% improvement</div>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">🏫</div>
              <div className="font-medium">Mombasa School</div>
              <div className="text-sm text-text-secondary">+38% improvement</div>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">🏫</div>
              <div className="font-medium">Kisumu Academy</div>
              <div className="text-sm text-text-secondary">+52% improvement</div>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">🏫</div>
              <div className="font-medium">Eldoret School</div>
              <div className="text-sm text-text-secondary">+41% improvement</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-350 mx-auto text-center">
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-3xl p-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to transform your school?
            </h2>
            <p className="text-text-secondary mb-8 max-w-2xl mx-auto">
              Join the future of educational analytics. Start for free, scale as you grow.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => setShowRoleSelector(true)}
                className="px-8 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark transition-colors"
              >
                Start Free Trial
              </button>
              <button className="px-8 py-3 border border-border rounded-xl font-medium hover:bg-surface-1 transition-colors">
                Schedule Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <GlobalFooter />
    </div>
  );
};