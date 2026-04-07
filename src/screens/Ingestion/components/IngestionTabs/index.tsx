import { motion } from 'framer-motion';

interface Tab {
  id: string;
  label: string;
  icon: React.ForwardRefExoticComponent<any>;
  description: string;
}

interface IngestionTabsProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export const IngestionTabs = ({ tabs, activeTab, onTabChange }: IngestionTabsProps) => {
  return (
    <div className="relative">
      <div className="flex flex-wrap gap-1 p-1 bg-surface-1 rounded-2xl">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative px-5 py-3 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                isActive ? 'text-white' : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeIngestionTab"
                  className="absolute inset-0 bg-primary rounded-xl"
                  transition={{ type: 'spring', duration: 0.5 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <Icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};