import { useState, useEffect } from 'react';

interface Personalization {
  role: string;
  frequentActions: string[];
  preferredView: 'grid' | 'list';
}

export const usePersonalization = () => {
  const [personalization, setPersonalization] = useState<Personalization>({
    role: 'headteacher',
    frequentActions: [],
    preferredView: 'grid',
  });

  useEffect(() => {
    const role = localStorage.getItem('user_role') || 'headteacher';
    const storedActions = localStorage.getItem('frequent_actions');
    const storedView = localStorage.getItem('preferred_view') as 'grid' | 'list' | null;
    
    setPersonalization({
      role,
      frequentActions: storedActions ? JSON.parse(storedActions) : [],
      preferredView: storedView || 'grid',
    });
  }, []);

  const updatePreference = (key: keyof Personalization, value: any) => {
    setPersonalization(prev => ({ ...prev, [key]: value }));
    if (key === 'frequentActions') {
      localStorage.setItem('frequent_actions', JSON.stringify(value));
    }
    if (key === 'preferredView') {
      localStorage.setItem('preferred_view', value);
    }
  };

  return { personalization, updatePreference };
};