import { motion } from 'framer-motion';

interface Lens {
  id: string;
  label: string;
  icon: string;
  description: string;
}

interface LensSelectorProps {
  lenses: Lens[];
  activeLens: string;
  onLensChange: (lensId: string) => void;
}

export const LensSelector = ({ lenses, activeLens, onLensChange }: LensSelectorProps) => {
  return (
    <div className="relative">
      <div className="flex flex-wrap gap-2 p-1 bg-surface-1 rounded-2xl">
        {lenses.map((lens) => {
          const isActive = activeLens === lens.id;
          
          return (
            <button
              key={lens.id}
              onClick={() => onLensChange(lens.id)}
              className={`relative px-5 py-3 rounded-xl transition-all duration-200 ${
                isActive ? 'text-white' : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeLens"
                  className="absolute inset-0 bg-primary rounded-xl"
                  transition={{ type: 'spring', duration: 0.5 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <span className="text-lg">{lens.icon}</span>
                <div className="text-left">
                  <div className="font-medium text-sm">{lens.label}</div>
                  <div className="text-xs opacity-80 hidden md:block">{lens.description}</div>
                </div>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};