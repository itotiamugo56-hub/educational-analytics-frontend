import { motion } from 'framer-motion';

interface Tab {
  id: string;
  label: string;
  icon: string;
  description: string;
}

interface SettingsSidebarProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export const SettingsSidebar = ({ tabs, activeTab, onTabChange }: SettingsSidebarProps) => {
  return (
    <div className="sticky top-8 space-y-1">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              w-full text-left p-3 rounded-xl transition-all duration-200
              ${isActive 
                ? 'bg-primary text-white shadow-lg' 
                : 'hover:bg-surface-1 text-text-secondary hover:text-text-primary'
              }
            `}
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">{tab.icon}</span>
              <div>
                <div className="font-medium">{tab.label}</div>
                <div className={`text-xs ${isActive ? 'text-white/80' : 'text-text-secondary'}`}>
                  {tab.description}
                </div>
              </div>
            </div>
            {isActive && (
              <motion.div
                layoutId="activeSettingsTab"
                className="absolute left-0 w-1 h-full bg-primary"
                transition={{ type: 'spring', duration: 0.3 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
};