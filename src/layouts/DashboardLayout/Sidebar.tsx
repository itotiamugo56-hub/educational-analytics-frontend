import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  HomeIcon, 
  AcademicCapIcon, 
  ChartBarIcon, 
  BellIcon, 
  Cog6ToothIcon,
  CloudArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';

interface SidebarProps {
  personalization: any;
}

const navItems = [
  { path: '/dashboard', icon: HomeIcon, label: 'Dashboard', roles: ['parent', 'teacher', 'headteacher', 'admin'] },
  { path: '/students', icon: AcademicCapIcon, label: 'Students', roles: ['teacher', 'headteacher', 'admin'] },
  { path: '/classes', icon: ChartBarIcon, label: 'Classes', roles: ['teacher', 'headteacher', 'admin'] },
  { path: '/alerts', icon: BellIcon, label: 'Alerts', roles: ['parent', 'teacher', 'headteacher', 'admin'] },
  { path: '/ingestion', icon: CloudArrowUpIcon, label: 'Import Data', roles: ['teacher', 'headteacher', 'admin'] },
  { path: '/settings', icon: Cog6ToothIcon, label: 'Settings', roles: ['headteacher', 'admin'] },
];

export const Sidebar = ({ personalization }: SidebarProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const userRole = personalization.role || 'headteacher';

  const filteredNavItems = navItems.filter(item => 
    item.roles.includes(userRole)
  );

  return (
    <aside className={`${collapsed ? 'w-20' : 'w-64'} border-r border-border bg-surface-1 transition-all duration-300 flex flex-col`}>
      {/* Logo */}
      <div className={`h-16 flex items-center ${collapsed ? 'justify-center' : 'px-6'} border-b border-border`}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary" />
          {!collapsed && <span className="font-bold text-lg">Atlas</span>}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6">
        <div className="space-y-1 px-3">
          {filteredNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2 rounded-lg transition-all
                  ${isActive 
                    ? 'bg-primary text-white' 
                    : 'text-text-secondary hover:bg-surface-2 hover:text-text-primary'
                  }
                  ${collapsed ? 'justify-center' : ''}
                `}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span className="text-sm">{item.label}</span>}
                {isActive && !collapsed && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute left-0 w-1 h-8 bg-primary rounded-r"
                    transition={{ type: 'spring', duration: 0.3 }}
                  />
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Collapse Toggle */}
      <div className="p-3 border-t border-border">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg hover:bg-surface-2 transition-colors text-text-secondary"
        >
          {collapsed ? <ChevronRightIcon className="w-4 h-4" /> : <ChevronLeftIcon className="w-4 h-4" />}
          {!collapsed && <span className="text-sm">Collapse</span>}
        </button>
      </div>
    </aside>
  );
};