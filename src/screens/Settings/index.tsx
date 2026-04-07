import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAlertThresholds } from './hooks/useAlertThresholds';
import { useUserProfile } from './hooks/useUserProfile';
import { useSystemStatus } from './hooks/useSystemStatus';
import { SettingsSidebar } from './components/SettingsSidebar';
import { AlertThresholds } from './components/AlertThresholds';
import { UserPreferences } from './components/UserPreferences';
import { DataManagement } from './components/DataManagement';
import { SystemHealth } from './components/SystemHealth';
import { ExportHub } from './components/ExportHub';
import { Profile } from './components/Profile';
import { Skeleton } from '../../components/ui/primitives/Skeleton';
import { useToast } from '../../components/ui/overlays/ToastProvider';
import { Cog6ToothIcon, ShieldCheckIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

type SettingsTab = 'alerts' | 'preferences' | 'data' | 'health' | 'export' | 'profile';

export const Settings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<SettingsTab>(
    () => (searchParams.get('tab') as SettingsTab) || 'alerts'
  );
  const [isSaving, setIsSaving] = useState(false);
  
  const { thresholds, updateThresholds, isLoading: thresholdsLoading } = useAlertThresholds();
  const { profile, updateProfile, isLoading: profileLoading } = useUserProfile();
  const { status, refreshStatus, isLoading: statusLoading } = useSystemStatus();
  const { showToast } = useToast();

  // Sync URL with state
  useEffect(() => {
    setSearchParams({ tab: activeTab });
  }, [activeTab, setSearchParams]);

  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      // Save all settings
      await updateThresholds(thresholds);
      await updateProfile(profile);
      showToast({ message: 'All settings saved successfully!', variant: 'success' });
    } catch (error) {
      showToast({ message: 'Failed to save settings', variant: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId as SettingsTab);
  };

  const handleUpdateProfile = async (updatedProfile: any) => {
    await updateProfile(updatedProfile);
  };

  const tabs = [
    { id: 'alerts', label: '⚠️ Alert Rules', icon: '⚠️', description: 'When to notify' },
    { id: 'preferences', label: '🎨 My Preferences', icon: '🎨', description: 'Look and feel' },
    { id: 'data', label: '📦 Data Management', icon: '📦', description: 'Import, export, sync' },
    { id: 'health', label: '🏥 System Health', icon: '🏥', description: 'Everything working' },
    { id: 'export', label: '📊 Reports & Export', icon: '📊', description: 'Share insights' },
    { id: 'profile', label: '👤 My Profile', icon: '👤', description: 'Account settings' },
  ];

  const isLoading = thresholdsLoading || profileLoading || statusLoading;

  if (isLoading) return <SettingsSkeleton />;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-350 mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent flex items-center gap-2">
                <Cog6ToothIcon className="w-8 h-8" />
                Settings & Configuration
              </h1>
              <p className="text-text-secondary mt-2">
                Control how your school intelligence works. Adjust alerts, manage data, and configure your experience.
              </p>
            </div>
            <button
              onClick={handleSaveAll}
              disabled={isSaving}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2"
            >
              {isSaving ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : <ShieldCheckIcon className="w-4 h-4" />}
              {isSaving ? 'Saving...' : 'Save All Changes'}
            </button>
          </div>
        </div>

        {/* Settings Layout */}
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar Navigation */}
          <div className="md:w-64 shrink-0">
            <SettingsSidebar
              tabs={tabs}
              activeTab={activeTab}
              onTabChange={handleTabChange}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'alerts' && (
                  <AlertThresholds 
                    thresholds={thresholds}
                    onUpdate={updateThresholds}
                  />
                )}
                {activeTab === 'preferences' && (
                  <UserPreferences 
                    profile={profile}
                    onUpdate={handleUpdateProfile}
                  />
                )}
                {activeTab === 'data' && (
                  <DataManagement />
                )}
                {activeTab === 'health' && (
                  <SystemHealth 
                    status={status}
                    onRefresh={refreshStatus}
                  />
                )}
                {activeTab === 'export' && (
                  <ExportHub />
                )}
                {activeTab === 'profile' && (
                  <Profile 
                    profile={profile}
                    onUpdate={handleUpdateProfile}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

// Skeleton Component
const SettingsSkeleton = () => (
  <div className="max-w-350 mx-auto px-6 py-8">
    <Skeleton height="60px" className="mb-8" />
    <div className="flex gap-6">
      <div className="w-64">
        <Skeleton height="300px" />
      </div>
      <div className="flex-1">
        <Skeleton height="500px" />
      </div>
    </div>
  </div>
);