import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface HoverWrapperProps {
  children: ReactNode;
  scale?: number;
  translateY?: number;
  className?: string;
}

export const HoverWrapper = ({ 
  children, 
  scale = 1.02, 
  translateY = -2,
  className = '' 
}: HoverWrapperProps) => {
  return (
    <motion.div
      className={className}
      whileHover={{ 
        scale: scale,
        y: translateY,
        transition: { duration: 0.2, ease: "easeOut" }
      }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.1 }}
    >
      {children}
    </motion.div>
  );
};