import { motion } from 'framer-motion';
import { SparklesIcon, AcademicCapIcon, ChartBarIcon } from '@heroicons/react/24/outline';

interface HeroSectionProps {
  onGetStarted: () => void;
}

export const HeroSection = ({ onGetStarted }: HeroSectionProps) => {
  return (
    <section className="relative overflow-hidden px-6 py-24 md:py-32">
      <div className="max-w-350 mx-auto text-center">
        {/* Animated Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 mb-6"
        >
          <SparklesIcon className="w-4 h-4 text-primary" />
          <span className="text-sm text-primary">AI-Powered Educational Analytics</span>
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6"
        >
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Know Your Students
          </span>
          <br />
          Before They Struggle
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto mb-8"
        >
          The only platform that predicts student outcomes, identifies at-risk learners, 
          and gives teachers actionable insights—all in real-time.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
        >
          <button
            onClick={onGetStarted}
            className="px-8 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark transition-all transform hover:scale-105"
          >
            Start Free Trial
          </button>
          <button className="px-8 py-3 border border-border rounded-xl font-medium hover:bg-surface-1 transition-all">
            Watch Demo
          </button>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto"
        >
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">500+</div>
            <div className="text-sm text-text-secondary">Schools Trust Us</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">98%</div>
            <div className="text-sm text-text-secondary">Parent Satisfaction</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">45%</div>
            <div className="text-sm text-text-secondary">Average Improvement</div>
          </div>
        </motion.div>
      </div>

      {/* Animated Background Elements */}
      <div className="absolute top-1/4 -left-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 -right-20 w-72 h-72 bg-secondary/20 rounded-full blur-3xl animate-pulse delay-1000" />
    </section>
  );
};