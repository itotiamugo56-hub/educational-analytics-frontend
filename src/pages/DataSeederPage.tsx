import { useState } from 'react';
import { Card, CardHeader, CardContent } from '../components/ui/primitives/Card';
import { Button } from '../components/ui/primitives/Button';
import { Typography } from '../components/ui/primitives/Typography';
import { Alert } from '../components/ui/primitives/Alert';
import { seedSchoolData } from '../lib/seeders/SchoolSeeder';
import { useToast } from '../components/ui/overlays/ToastProvider';

export const DataSeederPage = () => {
  const [isSeeding, setIsSeeding] = useState(false);
  const [dryRun, setDryRun] = useState(false);
  const [seedType, setSeedType] = useState<'basic' | 'comprehensive'>('comprehensive');
  const [scenario, setScenario] = useState<'normal' | 'at-risk' | 'excellent' | 'mixed' | 'bell-curve'>('mixed');
  const [result, setResult] = useState<any>(null);
  const { showToast } = useToast();

  const handleSeed = async () => {
    setIsSeeding(true);
    
    let seedResult;
    
    if (seedType === 'comprehensive') {
      seedResult = await seedSchoolData({
        tenantId: localStorage.getItem('tenant_id') || 't_001',
        dryRun,
        scenario: 'comprehensive',
        clearExisting: true,
      });
    } else {
      seedResult = await seedSchoolData({
        tenantId: localStorage.getItem('tenant_id') || 't_001',
        dryRun,
        scenario,
        classes: ['c_002', 'c_003', 'c_004', 'c_005', 'c_006'],
        students: ['s_101', 's_102', 's_103', 's_104', 's_105'],
        subjects: ['sub_01', 'sub_02', 'sub_03', 'sub_04'],
        clearExisting: false,
      });
    }
    
    setResult(seedResult);
    
    if (!dryRun && seedResult.success && seedResult.recordsAdded > 0) {
      if (seedType === 'comprehensive') {
        showToast({
          message: `✅ Added ${seedResult.recordsAdded.toLocaleString()} records. Full school data ready!`,
          variant: 'success',
        });
      } else {
        showToast({
          message: `✅ Added ${seedResult.recordsAdded} records. Dashboard will update.`,
          variant: 'success',
        });
      }
    } else if (dryRun) {
      showToast({
        message: `🔍 Dry run: Would add ${seedResult.recordsAdded.toLocaleString()} records`,
        variant: 'info',
      });
    }
    
    setIsSeeding(false);
  };

  const getScenarioDescription = () => {
    switch (scenario) {
      case 'excellent':
        return '🌟 All students perform well (80-98 range) - Shows high achievement patterns';
      case 'at-risk':
        return '⚠️ All students struggle (40-70 range) - Tests intervention features';
      case 'normal':
        return '📊 Normal distribution - Most students around 70-80%';
      case 'bell-curve':
        return '🔔 Bell curve distribution - Few low, many medium, few high performers';
      case 'mixed':
      default:
        return '🎲 Mixed scenario - One struggling, one star, three average students';
    }
  };

  const getComprehensiveDescription = () => {
    return (
      <div className="space-y-2">
        <p className="font-medium">🏫 Creates a complete school with:</p>
        <ul className="list-disc list-inside space-y-1 text-sm">
          <li>Grades 1 through 5 (2 classes per grade = 10 total classes)</li>
          <li>15 students per class (total ~150 students)</li>
          <li>6 subjects per student (Math, Science, Literature, History, Geography, Art)</li>
          <li>4 months of historical data (showing trends)</li>
          <li><strong className="text-primary">Student distribution per class:</strong> 2 stars, 2 at-risk, 2 inconsistent, 2 borderline, 2 improvers, 2 decliners, 3 average</li>
          <li><strong className="text-primary">Subject teachers:</strong> Each subject has 5 rotating teachers for variety</li>
          <li>Total records: ~150 students × 6 subjects × 4 months = ~3,600 records</li>
        </ul>
        <p className="text-xs text-primary mt-2">⚠️ This will take 30-60 seconds to complete</p>
      </div>
    );
  };

  const getBasicDescription = () => {
    return (
      <div className="space-y-2">
        <p className="font-medium">📊 Seeds missing classes (c_002-c_006):</p>
        <ul className="list-disc list-inside space-y-1 text-sm">
          <li>5 students × 4 subjects × 4 months = 80 records per class</li>
          <li>Creates historical trends to show improvement/decline patterns</li>
          <li>Runs analytics processing automatically</li>
          <li>Total records: ~400 across 5 classes</li>
        </ul>
        <p className="text-xs text-text-secondary mt-1">Quick seeding for testing basic dashboard features</p>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <Typography variant="h1" className="mb-2">Data Seeder</Typography>
      <Typography variant="caption" className="text-text-secondary block mb-6">
        Populate your educational analytics platform with realistic test data
      </Typography>
      
      {/* Seed Type Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card 
          variant={seedType === 'basic' ? 'elevated' : 'outlined'} 
          hoverable
          className={`cursor-pointer transition-all ${seedType === 'basic' ? 'ring-2 ring-primary' : ''}`}
          onClick={() => setSeedType('basic')}
        >
          <div className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xl">📊</div>
              <Typography variant="h3" className="font-semibold">Basic Seeder</Typography>
            </div>
            {getBasicDescription()}
          </div>
        </Card>

        <Card 
          variant={seedType === 'comprehensive' ? 'elevated' : 'outlined'} 
          hoverable
          className={`cursor-pointer transition-all ${seedType === 'comprehensive' ? 'ring-2 ring-primary' : ''}`}
          onClick={() => setSeedType('comprehensive')}
        >
          <div className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xl">🏫</div>
              <Typography variant="h3" className="font-semibold">Comprehensive School</Typography>
            </div>
            {getComprehensiveDescription()}
          </div>
        </Card>
      </div>

      <Card variant="elevated">
        <CardHeader>
          <Typography variant="h3">
            {seedType === 'basic' ? 'Seed Dashboard Data' : 'Seed Full School Data'}
          </Typography>
          <Typography variant="caption">
            {seedType === 'basic' 
              ? 'Populate missing classes (c_002-c_006) with sample data'
              : 'Create a complete school with 5 grades, 10 classes, and 150 students'}
          </Typography>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Alert variant="info">
              <strong>What this does:</strong>
              {seedType === 'basic' ? (
                <ul className="mt-2 list-disc list-inside">
                  <li>Checks which classes already have data</li>
                  <li>Only seeds missing classes (c_002-c_006)</li>
                  <li>Adds 5 students × 4 subjects × 4 months = 80 records per class</li>
                  <li>Generates realistic score distributions based on selected scenario</li>
                  <li>Creates historical trends to show improvement/decline patterns</li>
                  <li>Runs analytics processing automatically after seeding</li>
                </ul>
              ) : (
                <ul className="mt-2 list-disc list-inside">
                  <li>Creates 5 grades (Grade 1-5) with 2 classes each (10 total classes)</li>
                  <li>Adds 15 students per class (150 total students)</li>
                  <li>Seeds 6 subjects per student (Math, Science, Literature, History, Geography, Art)</li>
                  <li>Includes 4 months of historical data showing trends</li>
                  <li><strong>Student distribution:</strong> Stars, at-risk, inconsistent, borderline, improvers, decliners, average</li>
                  <li><strong>Teacher variety:</strong> Each subject has rotating teachers</li>
                  <li>Automatically clears old data and runs analytics processing</li>
                </ul>
              )}
            </Alert>

            {seedType === 'basic' && (
              <div className="space-y-3">
                <label className="block text-sm font-medium">Student Performance Scenario</label>
                <select 
                  value={scenario} 
                  onChange={(e) => setScenario(e.target.value as any)}
                  className="w-full p-2 border rounded-lg bg-surface-1 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="mixed">🎲 Mixed (Some struggling, some stars) - Default</option>
                  <option value="normal">📊 Normal Distribution</option>
                  <option value="bell-curve">🔔 Bell Curve</option>
                  <option value="excellent">🌟 All High Performers</option>
                  <option value="at-risk">⚠️ All At-Risk Students</option>
                </select>
                <p className="text-xs text-text-secondary">{getScenarioDescription()}</p>
              </div>
            )}

            {seedType === 'comprehensive' && (
              <div className="p-3 bg-primary/5 rounded-lg">
                <div className="font-medium mb-2">🎯 Student Distribution (per class of 15):</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                  <div className="flex items-center gap-1">⭐ Students 1-2: Star performers (90-98%)</div>
                  <div className="flex items-center gap-1">⚠️ Students 3-4: At-risk (40-55%)</div>
                  <div className="flex items-center gap-1">📊 Students 5-6: Inconsistent performers</div>
                  <div className="flex items-center gap-1">🎯 Students 7-8: Borderline (55-65%)</div>
                  <div className="flex items-center gap-1">📈 Students 9-10: Rapid improvers</div>
                  <div className="flex items-center gap-1">📉 Students 11-12: Declining performers</div>
                  <div className="flex items-center gap-1">📚 Students 13-15: Average steady</div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={dryRun}
                  onChange={(e) => setDryRun(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm">Dry run (preview only)</span>
              </label>
            </div>

            <Button
              variant="primary"
              onClick={handleSeed}
              loading={isSeeding}
              disabled={isSeeding}
              fullWidth
            >
              {isSeeding 
                ? 'Seeding...' 
                : dryRun 
                  ? '🔍 Preview Seeding' 
                  : seedType === 'comprehensive' 
                    ? '🏫 Seed Full School' 
                    : '🌱 Start Seeding'}
            </Button>

            {result && (
              <div className="mt-4 p-4 bg-surface-1 rounded-lg">
                <Typography variant="h4" className="mb-2">Result</Typography>
                <div className="space-y-1 text-sm">
                  <p>✅ Success: {result.success ? 'Yes' : 'No'}</p>
                  <p>📝 Records added: {result.recordsAdded.toLocaleString()}</p>
                  <p>❌ Errors: {result.errors.length}</p>
                  <p>⏱️ Duration: {(result.duration / 1000).toFixed(2)}s</p>
                  {result.summary && (
                    <div className="mt-2 pt-2 border-t border-border">
                      <p className="font-medium">Summary:</p>
                      <p>👥 Students: {result.summary.totalStudents}</p>
                      <p>📚 Classes: {result.summary.totalClasses}</p>
                      <p>📖 Grades: {result.summary.gradesSeeded?.join(', ')}</p>
                    </div>
                  )}
                  {result.errors.length > 0 && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-warning">View errors</summary>
                      <pre className="mt-2 text-xs overflow-auto max-h-40">
                        {JSON.stringify(result.errors, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};