import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSchoolData } from './hooks/useSchoolData';
import { useSubjectLens } from './hooks/useSubjectLens';
import { useTeacherLens } from './hooks/useTeacherLens';
import { LensSelector } from './components/LensSelector';
import { OverviewLens } from './components/OverviewLens';
import { SubjectLens } from './components/SubjectLens';
import { TeacherLens } from './components/TeacherLens';
import { SegmentLens } from './components/SegmentLens';
import { TimelineLens } from './components/TimelineLens';
import { ExportHub } from './components/ExportHub';
import { Skeleton } from '../../components/ui/primitives/Skeleton';
import { useToast } from '../../components/ui/overlays/ToastProvider';
import { CommandPalette } from '../../components/navigation/CommandPalette';

type LensId = 'overview' | 'subjects' | 'teachers' | 'segments' | 'timeline';

interface TimelinePoint {
  date: string;
  score: number;
}

interface PredictionPoint {
  date: string;
  score: number;
}

export const SchoolIntelligence = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeLens, setActiveLens] = useState<LensId>(
    () => (searchParams.get('lens') as LensId) || 'overview'
  );
  const [showExport, setShowExport] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  
  const { data, isLoading, error, refetch } = useSchoolData();
  const subjectData = useSubjectLens(data);
  const teacherData = useTeacherLens(data);
  const { showToast } = useToast();

  // Sync URL with state
  useEffect(() => {
    setSearchParams({ lens: activeLens });
  }, [activeLens, setSearchParams]);

  // Keyboard shortcut for command palette (⌘K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const lenses = [
    { id: 'overview', label: '🏫 School Overview', icon: '🏫', description: 'The big picture' },
    { id: 'subjects', label: '📚 Subject Intelligence', icon: '📚', description: 'How each subject performs' },
    { id: 'teachers', label: '👩‍🏫 Teacher Impact', icon: '👩‍🏫', description: 'Educator effectiveness' },
    { id: 'segments', label: '👥 Student Groups', icon: '👥', description: 'At-risk, stars, improvers' },
    { id: 'timeline', label: '📈 School Journey', icon: '📈', description: 'Our story over time' },
  ];

  if (isLoading) return <SchoolIntelligenceSkeleton />;
  if (error) return <SchoolIntelligenceError error={error} onRetry={refetch} />;
  if (!data) return <SchoolIntelligenceEmpty />;

  const handleLensChange = (lensId: string) => {
    setActiveLens(lensId as LensId);
  };

  // Type-safe timeline data extraction
  const timelinePoints: TimelinePoint[] = Array.isArray(data.timeline) ? data.timeline : [];
  const predictionPoints: PredictionPoint[] = Array.isArray(data.predictions) ? data.predictions : [];
  const eventItems: any[] = Array.isArray(data.events) ? data.events : [];

  // Calculate summary data for timeline
  const timelineData = {
    timeline: timelinePoints,
    predictions: predictionPoints,
    events: eventItems,
    summary: {
      overallChange: timelinePoints.length > 0 
        ? Math.round((timelinePoints[timelinePoints.length - 1]?.score || 0) - (timelinePoints[0]?.score || 0))
        : 0,
      bestScore: timelinePoints.length > 0 ? Math.max(...timelinePoints.map((t: TimelinePoint) => t.score || 0)) : 0,
      worstScore: timelinePoints.length > 0 ? Math.min(...timelinePoints.map((t: TimelinePoint) => t.score || 0)) : 0,
      currentScore: timelinePoints.length > 0 ? timelinePoints[timelinePoints.length - 1]?.score || 0 : 0,
      predictedNext: predictionPoints.length > 0 ? predictionPoints[0]?.score || 0 : 0,
    },
  };

  // Prepare subject data with default structure if needed
  const subjectLensData = {
    subjects: subjectData?.subjects || [],
    schoolAverage: Math.round(subjectData?.schoolAverage || data?.averageScore || 0),
    bestSubject: subjectData?.bestSubject || '',
    worstSubject: subjectData?.worstSubject || '',
  };

  // Prepare teacher data with default structure if needed
  const teacherLensData = {
    teachers: teacherData?.teachers || [],
    bestTeacher: teacherData?.bestTeacher || '',
    mostImprovedTeacher: teacherData?.mostImprovedTeacher || '',
  };

  // Prepare segment data from schoolData (now includes segmentData from useSchoolData)
  const segmentLensData = {
    risk: data?.segmentData?.risk || [],
    excellence: data?.segmentData?.excellence || [],
    improving: data?.segmentData?.improving || [],
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Command Palette */}
      <CommandPalette
        open={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        commands={[
          {
            id: 'overview',
            label: 'Go to School Overview',
            shortcut: ['O'],
            action: () => {
              setActiveLens('overview');
              setIsCommandPaletteOpen(false);
              showToast({ message: 'Switched to School Overview', variant: 'info' });
            },
          },
          {
            id: 'subjects',
            label: 'Go to Subject Intelligence',
            shortcut: ['S'],
            action: () => {
              setActiveLens('subjects');
              setIsCommandPaletteOpen(false);
              showToast({ message: 'Switched to Subject Intelligence', variant: 'info' });
            },
          },
          {
            id: 'teachers',
            label: 'Go to Teacher Impact',
            shortcut: ['T'],
            action: () => {
              setActiveLens('teachers');
              setIsCommandPaletteOpen(false);
              showToast({ message: 'Switched to Teacher Impact', variant: 'info' });
            },
          },
          {
            id: 'segments',
            label: 'Go to Student Groups',
            shortcut: ['G'],
            action: () => {
              setActiveLens('segments');
              setIsCommandPaletteOpen(false);
              showToast({ message: 'Switched to Student Groups', variant: 'info' });
            },
          },
          {
            id: 'timeline',
            label: 'Go to School Journey',
            shortcut: ['J'],
            action: () => {
              setActiveLens('timeline');
              setIsCommandPaletteOpen(false);
              showToast({ message: 'Switched to School Journey', variant: 'info' });
            },
          },
          {
            id: 'export',
            label: 'Export Report',
            shortcut: ['E'],
            action: () => {
              setShowExport(true);
              setIsCommandPaletteOpen(false);
            },
          },
          {
            id: 'refresh',
            label: 'Refresh Data',
            shortcut: ['R'],
            action: () => {
              refetch();
              setIsCommandPaletteOpen(false);
              showToast({ message: 'Refreshing school data...', variant: 'info' });
            },
          },
        ]}
      />

      <div className="max-w-350 mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                School Intelligence
              </h1>
              <p className="text-text-secondary mt-2">
                Your complete view of school performance. Switch lenses to see different perspectives.
              </p>
              <p className="text-xs text-text-secondary mt-1">
                ⌘K or Ctrl+K to open command palette
              </p>
            </div>
            <button
              onClick={() => setShowExport(true)}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2"
            >
              <span>📊</span> Export Report
            </button>
          </div>
          
          {/* Quick Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-surface-1 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-primary">{data.totalStudents}</div>
              <div className="text-xs text-text-secondary">Students</div>
            </div>
            <div className="bg-surface-1 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-primary">{data.totalClasses}</div>
              <div className="text-xs text-text-secondary">Classes</div>
            </div>
            <div className="bg-surface-1 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-primary">{data.totalTeachers}</div>
              <div className="text-xs text-text-secondary">Teachers</div>
            </div>
            <div className="bg-surface-1 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-success">{Math.round(data.schoolHealth)}%</div>
              <div className="text-xs text-text-secondary">Overall Health</div>
            </div>
          </div>
        </div>

        {/* Lens Selector */}
        <LensSelector
          lenses={lenses}
          activeLens={activeLens}
          onLensChange={handleLensChange}
        />

        {/* Lens Content with Animation */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLens}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="mt-8"
          >
            {activeLens === 'overview' && (
              <OverviewLens 
                data={data}
                subjectData={subjectLensData}
                teacherData={teacherLensData}
                segmentData={segmentLensData}
              />
            )}
            {activeLens === 'subjects' && (
              <SubjectLens 
                data={subjectLensData}
                onSubjectClick={(subjectId) => {
                  showToast({ message: `Viewing details for ${subjectId}`, variant: 'info' });
                }}
              />
            )}
            {activeLens === 'teachers' && (
              <TeacherLens 
                data={teacherLensData}
                onTeacherClick={(teacherId) => {
                  showToast({ message: `Viewing profile for ${teacherId}`, variant: 'info' });
                }}
              />
            )}
            {activeLens === 'segments' && (
              <SegmentLens 
                data={segmentLensData}
                onStudentClick={(studentId) => {
                  window.location.href = `/student/${studentId}`;
                }}
              />
            )}
            {activeLens === 'timeline' && (
              <TimelineLens 
                data={timelineData}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Export Modal */}
        <ExportHub
          isOpen={showExport}
          onClose={() => setShowExport(false)}
          data={{ overview: data, subjects: subjectLensData, teachers: teacherLensData, segments: segmentLensData }}
        />
      </div>
    </div>
  );
};

// Skeleton Component
const SchoolIntelligenceSkeleton = () => (
  <div className="max-w-350 mx-auto px-6 py-8">
    <Skeleton height="60px" className="mb-4" />
    <div className="grid grid-cols-4 gap-4 mb-8">
      <Skeleton height="80px" />
      <Skeleton height="80px" />
      <Skeleton height="80px" />
      <Skeleton height="80px" />
    </div>
    <Skeleton height="50px" className="mb-8" />
    <Skeleton height="400px" />
  </div>
);

// Error Component
const SchoolIntelligenceError = ({ error, onRetry }: { error: any; onRetry: () => void }) => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="text-center">
      <div className="text-4xl mb-4">⚠️</div>
      <h2 className="text-xl font-semibold mb-2">Unable to load school data</h2>
      <p className="text-text-secondary mb-4">{error?.message || 'Please check your connection'}</p>
      <button onClick={onRetry} className="px-4 py-2 bg-primary text-white rounded-lg">
        Try Again
      </button>
    </div>
  </div>
);

// Empty State Component
const SchoolIntelligenceEmpty = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="text-center">
      <div className="text-4xl mb-4">🏫</div>
      <h2 className="text-xl font-semibold mb-2">No school data available</h2>
      <p className="text-text-secondary mb-4">
        Start by ingesting student assessment data to see your school's intelligence dashboard.
      </p>
      <button onClick={() => window.location.href = '/seed-data'} className="px-4 py-2 bg-primary text-white rounded-lg">
        Seed Test Data
      </button>
    </div>
  </div>
);