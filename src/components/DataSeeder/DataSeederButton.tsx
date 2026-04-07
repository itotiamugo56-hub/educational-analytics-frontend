import { useState } from 'react';
import { Button } from '../ui/primitives/Button';
import { useToast } from '../ui/overlays/ToastProvider';
import { seedSchoolData } from '../../lib/seeders/SchoolSeeder';

export const DataSeederButton = () => {
  const [isSeeding, setIsSeeding] = useState(false);
  const { showToast } = useToast();

  const handleSeed = async () => {
    setIsSeeding(true);
    
    const result = await seedSchoolData({
      tenantId: localStorage.getItem('tenant_id') || 't_001',
      dryRun: false,
    });

    if (result.success) {
      showToast({
        message: `✅ Added ${result.recordsAdded.toLocaleString()} records. Refresh to see data.`,
        variant: 'success',
        duration: 5000,
      });
      // Reload after 2 seconds
      setTimeout(() => window.location.reload(), 2000);
    } else {
      showToast({
        message: `⚠️ Seeded with ${result.recordsAdded.toLocaleString()} records, but ${result.errors.length} errors occurred.`,
        variant: 'warning',
        duration: 8000,
      });
    }
    
    setIsSeeding(false);
  };

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={handleSeed}
      loading={isSeeding}
      disabled={isSeeding}
    >
      {isSeeding ? 'Seeding...' : '🌱 Seed Sample Data'}
    </Button>
  );
};