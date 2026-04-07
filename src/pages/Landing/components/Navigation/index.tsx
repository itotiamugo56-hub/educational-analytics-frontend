// src/pages/Landing/components/Navigation/index.tsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Bars3Icon, 
  XMarkIcon,
  UserCircleIcon,
  ChevronDownIcon 
} from '@heroicons/react/24/outline';

interface NavigationProps {
  onRoleSelect: () => void;
  isAuthenticated: boolean;
  user: any;
}

export const Navigation = ({ onRoleSelect, isAuthenticated, user }: NavigationProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);

  const navItems = [
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Resources', href: '#resources' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <nav className="px-6 py-4">
      <div className="max-w-350 mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary" />
          <span className="font-bold text-xl">Atlas Analytics</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              {item.label}
            </a>
          ))}
          
          {/* Solutions Dropdown */}
          <div className="relative">
            <button
              onClick={() => setSolutionsOpen(!solutionsOpen)}
              className="flex items-center gap-1 text-text-secondary hover:text-text-primary transition-colors"
            >
              Solutions
              <ChevronDownIcon className={`w-4 h-4 transition-transform ${solutionsOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {solutionsOpen && (
              <div className="absolute top-full left-0 mt-2 w-64 bg-surface-1 rounded-xl shadow-lg border border-border overflow-hidden">
                <Link to="/for-parents" className="block p-3 hover:bg-surface-2 transition-colors">
                  <div className="font-medium">For Parents</div>
                  <div className="text-xs text-text-secondary">Track your child's progress</div>
                </Link>
                <Link to="/for-teachers" className="block p-3 hover:bg-surface-2 transition-colors">
                  <div className="font-medium">For Teachers</div>
                  <div className="text-xs text-text-secondary">Manage your classroom</div>
                </Link>
                <Link to="/for-schools" className="block p-3 hover:bg-surface-2 transition-colors">
                  <div className="font-medium">For Schools</div>
                  <div className="text-xs text-text-secondary">Complete school intelligence</div>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Auth Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to={user?.role === 'parent' ? '/parent-portal' : user?.role === 'teacher' ? '/dashboard' : '/school-intelligence'}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
            >
              <UserCircleIcon className="w-5 h-5" />
              Dashboard
            </Link>
          ) : (
            <>
              <button
                onClick={onRoleSelect}
                className="px-4 py-2 text-primary hover:bg-primary/5 rounded-lg transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={onRoleSelect}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
              >
                Get Started
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 hover:bg-surface-1 rounded-lg transition-colors"
        >
          {mobileMenuOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden mt-4 pt-4 border-t border-border"
        >
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="block py-3 text-text-secondary hover:text-text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <div className="pt-3 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onRoleSelect();
              }}
              className="w-full py-2 text-primary border border-primary rounded-lg hover:bg-primary/5 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onRoleSelect();
              }}
              className="w-full py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
            >
              Get Started
            </button>
          </div>
        </motion.div>
      )}
    </nav>
  );
};