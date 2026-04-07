import { useState, useEffect } from 'react';
import { useToast } from '../../../components/ui/overlays/ToastProvider';

interface UserProfile {
  name: string;
  email: string;
  role: string;
  school: string;
  notifications: {
    email: boolean;
    push: boolean;
    inApp: boolean;
    highSeverityOnly: boolean;
  };
  dashboardLayout: {
    showQuickStats: boolean;
    showRecentAlerts: boolean;
    showClassGrid: boolean;
    defaultView: string;
  };
  emailDigest: string;
  themeTransition: string;
}

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  email: '',
  role: 'Headteacher',
  school: '',
  notifications: {
    email: true,
    push: true,
    inApp: true,
    highSeverityOnly: false,
  },
  dashboardLayout: {
    showQuickStats: true,
    showRecentAlerts: true,
    showClassGrid: true,
    defaultView: 'grid',
  },
  emailDigest: 'daily',
  themeTransition: 'smooth',
};

export const useUserProfile = () => {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { showToast } = useToast();

  // Load profile from localStorage
  useEffect(() => {
    const loadProfile = () => {
      setIsLoading(true);
      try {
        const savedProfile = localStorage.getItem('user_profile');
        if (savedProfile) {
          setProfile(JSON.parse(savedProfile));
        } else {
          // Try to get tenant info
          const tenantId = localStorage.getItem('tenant_id');
          const userName = localStorage.getItem('user_name');
          
          setProfile({
            ...DEFAULT_PROFILE,
            name: userName || 'School Administrator',
            school: tenantId ? `School ${tenantId}` : '',
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load profile'));
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  const updateProfile = async (updatedProfile: UserProfile) => {
    try {
      // Save to localStorage
      localStorage.setItem('user_profile', JSON.stringify(updatedProfile));
      setProfile(updatedProfile);
      
      // Also save individual fields
      if (updatedProfile.name) {
        localStorage.setItem('user_name', updatedProfile.name);
      }
      
      showToast({ message: 'Profile updated successfully!', variant: 'success' });
      return true;
    } catch (err) {
      showToast({ message: 'Failed to update profile', variant: 'error' });
      throw err;
    }
  };

  return {
    profile,
    updateProfile,
    isLoading,
    error,
  };
};