import { useState } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Switch } from '../../../../components/ui/primitives/Switch';
import { Button } from '../../../../components/ui/primitives/Button';
import Select from '../../../../components/ui/forms/Select';
import { useTheme, useColorScheme } from '../../../../design-tokens/ThemeProvider';
import { 
  SunIcon, 
  MoonIcon, 
  BellIcon,
  EnvelopeIcon,
  ComputerDesktopIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

interface UserPreferencesProps {
  profile: any;
  onUpdate: (profile: any) => Promise<void>;
}

export const UserPreferences = ({ profile, onUpdate }: UserPreferencesProps) => {
  const { theme, toggleTheme, setTransition, transition } = useTheme();
  const { systemPreference, isUsingSystemTheme } = useColorScheme();
  const [localPrefs, setLocalPrefs] = useState({
    notifications: profile?.notifications || {
      email: true,
      push: true,
      inApp: true,
      highSeverityOnly: false,
    },
    dashboardLayout: profile?.dashboardLayout || {
      showQuickStats: true,
      showRecentAlerts: true,
      showClassGrid: true,
      defaultView: 'grid',
    },
    emailDigest: profile?.emailDigest || 'daily',
    themeTransition: profile?.themeTransition || 'smooth',
  });

  const handleSave = async () => {
    await onUpdate({ ...profile, ...localPrefs });
  };

  const handleThemeTransition = (newTransition: 'instant' | 'smooth' | 'none') => {
    setTransition(newTransition);
    setLocalPrefs({ ...localPrefs, themeTransition: newTransition });
  };

  return (
    <div className="space-y-6">
      {/* Appearance - Theme Control */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <ComputerDesktopIcon className="w-6 h-6 text-primary" />
            Appearance
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-3">Theme</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => {
                    if (theme !== 'light') toggleTheme();
                  }}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    theme === 'light' 
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20' 
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <SunIcon className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                  <div className="font-medium">Light</div>
                  <div className="text-xs text-text-secondary">Bright and clean</div>
                </button>
                
                <button
                  onClick={() => {
                    if (theme !== 'dark') toggleTheme();
                  }}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    theme === 'dark' 
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20' 
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <MoonIcon className="w-8 h-8 mx-auto mb-2 text-indigo-400" />
                  <div className="font-medium">Dark</div>
                  <div className="text-xs text-text-secondary">Easy on the eyes</div>
                </button>
                
                <div className={`p-4 rounded-xl border-2 ${isUsingSystemTheme ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  <ComputerDesktopIcon className="w-8 h-8 mx-auto mb-2 text-text-secondary" />
                  <div className="font-medium">System</div>
                  <div className="text-xs text-text-secondary">
                    {systemPreference === 'dark' ? '🌙 Dark mode' : '☀️ Light mode'} detected
                  </div>
                  {!isUsingSystemTheme && (
                    <button 
                      onClick={() => {
                        localStorage.removeItem('theme');
                        window.location.reload();
                      }}
                      className="mt-2 text-xs text-primary hover:underline"
                    >
                      Use system default
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-sm font-medium mb-2">Theme Transition</label>
              <div className="flex gap-2">
                {(['smooth', 'instant', 'none'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => handleThemeTransition(t)}
                    className={`px-4 py-2 rounded-lg text-sm transition-all ${
                      localPrefs.themeTransition === t
                        ? 'bg-primary text-white'
                        : 'bg-surface-1 hover:bg-surface-2'
                    }`}
                  >
                    {t === 'smooth' ? '✨ Smooth' : t === 'instant' ? '⚡ Instant' : '🚫 None'}
                  </button>
                ))}
              </div>
              <p className="text-xs text-text-secondary mt-1">
                {localPrefs.themeTransition === 'smooth' 
                  ? 'Colors and elements fade smoothly when switching themes'
                  : localPrefs.themeTransition === 'instant'
                  ? 'Theme changes immediately with no animation'
                  : 'No transition effects applied'}
              </p>
            </div>

            {/* Current Theme Preview */}
            <div className="mt-4 p-4 rounded-lg bg-surface-1">
              <div className="flex items-center gap-2 mb-2">
                <SparklesIcon className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Current Theme Preview</span>
              </div>
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary" />
                <div className="w-10 h-10 rounded-lg bg-secondary" />
                <div className="w-10 h-10 rounded-lg bg-success" />
                <div className="w-10 h-10 rounded-lg bg-warning" />
                <div className="w-10 h-10 rounded-lg bg-danger" />
                <div className="w-10 h-10 rounded-lg bg-surface-2" />
              </div>
              <p className="text-xs text-text-secondary mt-2">
                {theme === 'dark' 
                  ? 'Dark mode active - colors are optimized for low-light environments'
                  : 'Light mode active - high contrast for readability'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Notifications */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <BellIcon className="w-6 h-6 text-primary" />
            Notifications
          </h2>
          
          <div className="space-y-4">
            <Switch
              checked={localPrefs.notifications.email}
              onChange={(checked) => setLocalPrefs({
                ...localPrefs,
                notifications: { ...localPrefs.notifications, email: checked }
              })}
              label="Email notifications"
              description="Receive alerts via email"
              labelPosition="right"
            />
            
            <Switch
              checked={localPrefs.notifications.push}
              onChange={(checked) => setLocalPrefs({
                ...localPrefs,
                notifications: { ...localPrefs.notifications, push: checked }
              })}
              label="Push notifications"
              description="Browser notifications for urgent alerts"
              labelPosition="right"
            />
            
            <Switch
              checked={localPrefs.notifications.inApp}
              onChange={(checked) => setLocalPrefs({
                ...localPrefs,
                notifications: { ...localPrefs.notifications, inApp: checked }
              })}
              label="In-app notifications"
              description="Show alerts inside the dashboard"
              labelPosition="right"
            />
            
            <Switch
              checked={localPrefs.notifications.highSeverityOnly}
              onChange={(checked) => setLocalPrefs({
                ...localPrefs,
                notifications: { ...localPrefs.notifications, highSeverityOnly: checked }
              })}
              label="High severity only"
              description="Only get notified for critical alerts"
              labelPosition="right"
            />
            
            <div className="pt-2">
              <label className="block text-sm font-medium mb-2">Email Digest</label>
              <Select
                value={localPrefs.emailDigest}
                onChange={(e) => setLocalPrefs({ ...localPrefs, emailDigest: e.target.value })}
                options={[
                  { value: 'never', label: 'Never' },
                  { value: 'daily', label: 'Daily Summary' },
                  { value: 'weekly', label: 'Weekly Summary' },
                ]}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Dashboard Layout */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <EnvelopeIcon className="w-6 h-6 text-primary" />
            Dashboard Layout
          </h2>
          
          <div className="space-y-4">
            <Switch
              checked={localPrefs.dashboardLayout.showQuickStats}
              onChange={(checked) => setLocalPrefs({
                ...localPrefs,
                dashboardLayout: { ...localPrefs.dashboardLayout, showQuickStats: checked }
              })}
              label="Show Quick Stats"
              description="Display key metrics at the top"
              labelPosition="right"
            />
            
            <Switch
              checked={localPrefs.dashboardLayout.showRecentAlerts}
              onChange={(checked) => setLocalPrefs({
                ...localPrefs,
                dashboardLayout: { ...localPrefs.dashboardLayout, showRecentAlerts: checked }
              })}
              label="Show Recent Alerts"
              description="Display active alerts on dashboard"
              labelPosition="right"
            />
            
            <Switch
              checked={localPrefs.dashboardLayout.showClassGrid}
              onChange={(checked) => setLocalPrefs({
                ...localPrefs,
                dashboardLayout: { ...localPrefs.dashboardLayout, showClassGrid: checked }
              })}
              label="Show Class Grid"
              description="Display class cards on dashboard"
              labelPosition="right"
            />
            
            <div className="pt-2">
              <label className="block text-sm font-medium mb-2">Default View</label>
              <Select
                value={localPrefs.dashboardLayout.defaultView}
                onChange={(e) => setLocalPrefs({
                  ...localPrefs,
                  dashboardLayout: { ...localPrefs.dashboardLayout, defaultView: e.target.value }
                })}
                options={[
                  { value: 'grid', label: 'Grid View' },
                  { value: 'list', label: 'List View' },
                  { value: 'compact', label: 'Compact View' },
                ]}
              />
            </div>
          </div>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button variant="primary" onClick={handleSave}>
          Save Preferences
        </Button>
      </div>
    </div>
  );
};