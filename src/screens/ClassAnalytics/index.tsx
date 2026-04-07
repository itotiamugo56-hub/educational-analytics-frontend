import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useClassData } from './hooks/useClassData';
import { useRiskAnalysis } from './hooks/useRiskAnalysis';
import { usePerformanceClusters } from './hooks/usePerformanceClusters';
import { ClassHeader } from './components/ClassHeader';
import { ClassHealthDashboard } from './components/ClassHealthDashboard';
import { StudentRiskMatrix } from './components/StudentRiskMatrix';
import { PerformanceClusters } from './components/PerformanceClusters';
import { SubjectCorrelationTable } from './components/SubjectCorrelationTable';
import { ClassTimeline } from './components/ClassTimeline';
import { StudentDetailDrawer } from './components/StudentDetailDrawer';
import { TabsNav } from '../../components/navigation/TabsNav';
import { Switch } from '../../components/ui/primitives/Switch';
import { Skeleton } from '../../components/ui/primitives/Skeleton';
import { Alert } from '../../components/ui/primitives/Alert';
import { Button } from '../../components/ui/primitives/Button';
import { useToast } from '../../components/ui/overlays/ToastProvider';
import { EyeIcon, ChartBarIcon, UsersIcon, LinkIcon, BookmarkIcon, ArrowDownTrayIcon, ShareIcon } from '@heroicons/react/24/outline';

type TabId = 'overview' | 'students' | 'patterns' | 'timeline';

// Error component for when data fetch fails
const ClassAnalyticsError = ({ error, onRetry }: { error: Error | null; onRetry: () => void }) => (
  <div className="min-h-screen bg-background flex items-center justify-center p-6">
    <div className="max-w-md w-full text-center">
      <Alert variant="danger" className="mb-4">
        <div className="font-semibold mb-2">Failed to load class data</div>
        <div className="text-sm">{error?.message || 'An unexpected error occurred'}</div>
      </Alert>
      <Button onClick={onRetry} variant="primary">
        Try Again
      </Button>
    </div>
  </div>
);

// Empty state component for when no data exists
const ClassAnalyticsEmpty = ({ classId }: { classId: string }) => (
  <div className="min-h-screen bg-background flex items-center justify-center p-6">
    <div className="max-w-md w-full text-center">
      <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-surface-1 flex items-center justify-center">
        <UsersIcon className="w-12 h-12 text-text-secondary" />
      </div>
      <h3 className="text-xl font-semibold mb-2">No data available</h3>
      <p className="text-text-secondary mb-6">
        We couldn't find any data for class {classId}. This might be because no students have been added or no assessments have been recorded yet.
      </p>
      <Button variant="primary" onClick={() => window.location.href = '/settings'}>
        Configure Class
      </Button>
    </div>
  </div>
);

export const ClassAnalytics = () => {
  const { classId } = useParams<{ classId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabId>(
    () => (searchParams.get('tab') as TabId) || 'overview'
  );
  const [showAdvanced, setShowAdvanced] = useState(
    () => searchParams.get('advanced') === 'true'
  );
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [riskThreshold, setRiskThreshold] = useState(
    () => parseFloat(searchParams.get('threshold') || '0.5')
  );
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [patternsFullView, setPatternsFullView] = useState(false);

  const result = useClassData(classId || '');
  const data = result.data;
  const isLoading = result.isLoading;
  const error = result.error;
  const refetch = result.refetch;
  const studentsList = (data as any)?.students || [];
  const riskAnalysis = useRiskAnalysis(studentsList, riskThreshold);
  const clustersResult = usePerformanceClusters(data);
  const { showToast } = useToast();

  // Check if class is bookmarked on load
  useEffect(() => {
    const bookmarks = JSON.parse(localStorage.getItem('bookmarked_classes') || '[]');
    setIsBookmarked(bookmarks.includes(classId));
  }, [classId]);

  // Sync URL with state
  useEffect(() => {
    const params: Record<string, string> = {
      tab: activeTab,
      advanced: showAdvanced.toString(),
      threshold: riskThreshold.toString(),
    };
    setSearchParams(params);
  }, [activeTab, showAdvanced, riskThreshold, setSearchParams]);

  // Reset patternsFullView when switching tabs or when showAdvanced changes
  useEffect(() => {
    setPatternsFullView(false);
  }, [activeTab, showAdvanced]);

  // Handle Bookmark functionality
  const handleBookmark = () => {
    const bookmarks = JSON.parse(localStorage.getItem('bookmarked_classes') || '[]');
    let newBookmarks;
    let message;
    
    if (isBookmarked) {
      newBookmarks = bookmarks.filter((id: string) => id !== classId);
      message = 'Class removed from bookmarks';
    } else {
      newBookmarks = [...bookmarks, classId];
      message = 'Class added to bookmarks';
    }
    
    localStorage.setItem('bookmarked_classes', JSON.stringify(newBookmarks));
    setIsBookmarked(!isBookmarked);
    showToast({ message, variant: 'success' });
  };

  // Handle Export as CSV
  const handleExportCSV = () => {
    try {
      if (!data) {
        showToast({ message: 'No data to export', variant: 'error' });
        return;
      }
      
      // Prepare CSV data
      const csvRows = [
        ['Metric', 'Value'],
        ['Class ID', data.class.id],
        ['Class Name', data.class.name],
        ['Teacher', data.class.teacher],
        ['Total Students', data.class.studentCount],
        ['Average Score', `${data.metrics.averageScore}%`],
        ['Pass Rate', `${data.metrics.passRate}%`],
        ['Excellence Rate', `${data.metrics.excellenceRate}%`],
        ['At Risk Count', data.metrics.atRiskCount],
        ['Improvement Trend', `${data.metrics.improvementTrend}%`],
        ['Consistency Score', `${data.metrics.consistencyScore}%`],
        ['vs School Average', `${data.schoolComparison.vsSchoolAverage}%`],
        ['vs Same Grade', `${data.schoolComparison.vsSameGrade}%`],
        ['Ranking', data.schoolComparison.ranking],
        ['Health Status', data.health.status],
      ];
      
      // Convert to CSV string
      const csvContent = csvRows.map(row => row.join(',')).join('\n');
      
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `class_report_${classId}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      showToast({ message: 'CSV exported successfully!', variant: 'success' });
    } catch (error) {
      console.error('Failed to export CSV:', error);
      showToast({ message: 'Failed to export CSV', variant: 'error' });
    }
  };

  // Handle Download Report
  const handleDownloadReport = () => {
    try {
      if (!data) {
        showToast({ message: 'No data to export', variant: 'error' });
        return;
      }
      
      // Create report object
      const report = {
        generated_at: new Date().toISOString(),
        class: {
          id: data.class.id,
          name: data.class.name,
          teacher: data.class.teacher,
          studentCount: data.class.studentCount,
        },
        health: data.health,
        metrics: data.metrics,
        schoolComparison: data.schoolComparison,
        correlations: data.correlations,
        timeline: data.timeline,
        predictions: data.predictions,
        events: data.events,
      };
      
      // Convert to JSON string
      const reportJson = JSON.stringify(report, null, 2);
      
      // Create blob and download
      const blob = new Blob([reportJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `class_report_${classId}_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      showToast({ message: 'Report downloaded successfully!', variant: 'success' });
    } catch (error) {
      console.error('Failed to generate report:', error);
      showToast({ message: 'Failed to generate report. Please try again.', variant: 'error' });
    }
  };

  if (isLoading) return <Skeleton />;
  if (error) return <ClassAnalyticsError error={error} onRetry={refetch} />;
  if (!data) return <ClassAnalyticsEmpty classId={classId || 'unknown'} />;

  const tabs = [
    { id: 'overview', label: '📊 Class Health', variant: 'underline' },
    { id: 'students', label: '👥 Students', variant: 'underline' },
    { id: 'patterns', label: '🔍 Learning Patterns', variant: 'underline' },
    { id: 'timeline', label: '📈 Journey', variant: 'underline' },
  ];

  // Ensure health status is properly typed
  const healthStatus = data.health.status === 'healthy' || data.health.status === 'at-risk' || data.health.status === 'critical' 
    ? data.health.status 
    : 'healthy';

  // Extract subjects for timeline from correlations data with deduplication
  const uniqueSubjectMap = new Map<string, string>();
  data.correlations?.forEach((c: any) => {
    if (c.subject1 && !uniqueSubjectMap.has(c.subject1)) {
      uniqueSubjectMap.set(c.subject1, c.subject1);
    }
    if (c.subject2 && !uniqueSubjectMap.has(c.subject2)) {
      uniqueSubjectMap.set(c.subject2, c.subject2);
    }
  });
  
  const timelineSubjects = Array.from(uniqueSubjectMap.keys()).map(name => ({ id: name, name: name }));

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-350 mx-auto px-6 py-8">
        {/* Header with metrics passed */}
        <ClassHeader 
          classData={data.class}
          overallHealth={{ status: healthStatus, message: data.health.message }}
          metrics={{
            averageScore: data.metrics.averageScore,
            passRate: data.metrics.passRate,
            improvementTrend: data.metrics.improvementTrend
          }}
          onExport={() => {
            showToast({ message: 'Class report generated!', variant: 'success' });
          }}
          onShare={() => {
            navigator.clipboard.writeText(window.location.href);
            showToast({ message: 'Link copied! Share this class profile', variant: 'success' });
          }}
        />

        {/* Quick Actions Bar */}
        <div className="mt-4 flex gap-2 justify-end">
          <button 
            onClick={handleBookmark}
            className={`p-2 rounded-lg transition-colors ${isBookmarked ? 'bg-primary/20 text-primary' : 'hover:bg-surface-1'}`}
          >
            <BookmarkIcon className={`w-5 h-5 ${isBookmarked ? 'fill-primary' : ''}`} />
          </button>
          <button 
            onClick={handleExportCSV}
            className="p-2 hover:bg-surface-1 rounded-lg transition-colors"
            title="Export as CSV"
          >
            <ArrowDownTrayIcon className="w-5 h-5" />
          </button>
          <button 
            onClick={handleDownloadReport}
            className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary-dark transition-colors"
          >
            Export Report
          </button>
        </div>

        {/* Advanced Mode Toggle */}
        <div className="mt-6 flex items-center justify-between p-4 bg-surface-1 rounded-lg">
          <div className="flex items-center gap-3">
            <EyeIcon className="w-5 h-5 text-primary" />
            <div>
              <div className="font-medium">Deep Insights Mode</div>
              <div className="text-sm text-text-secondary">
                Show advanced patterns, clusters, and predictions
              </div>
            </div>
          </div>
          <Switch
            checked={showAdvanced}
            onChange={setShowAdvanced}
            label="Enable"
            labelPosition="left"
          />
        </div>

        {/* Tab Navigation */}
        <div className="mt-8">
          <TabsNav
            tabs={tabs}
            active={activeTab}
            onChange={(id) => setActiveTab(id as TabId)}
          />
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="mt-6"
          >
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <ClassHealthDashboard 
                  metrics={data.metrics}
                  comparison={data.schoolComparison}
                  showAdvanced={showAdvanced}
                />
                
                {showAdvanced && (
                  <>
                    <PerformanceClusters 
                      clusters={clustersResult.clusters}
                      onStudentClick={setSelectedStudent}
                    />
                    <SubjectCorrelationTable 
                      correlations={data.correlations}
                      showAdvanced={true}
                      fullView={patternsFullView}
                      onViewAll={() => setPatternsFullView(true)}
                    />
                  </>
                )}
              </div>
            )}

            {activeTab === 'students' && (
              <div className="space-y-6">
                {/* Risk Threshold Control */}
                <div className="bg-surface-1 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Attention Level</div>
                      <div className="text-sm text-text-secondary">
                        Show students who need attention at or above this level
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm">Lower threshold</span>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={riskThreshold}
                        onChange={(e) => setRiskThreshold(parseFloat(e.target.value))}
                        className="w-48"
                      />
                      <span className="text-sm">Higher threshold</span>
                      <div className="w-16 px-2 py-1 bg-surface-2 rounded text-center">
                        {Math.round(riskThreshold * 100)}%
                      </div>
                    </div>
                  </div>
                </div>

                <StudentRiskMatrix 
                  students={riskAnalysis.students}
                  quadrants={riskAnalysis.quadrants}
                  onStudentClick={setSelectedStudent}
                  onIntervention={(studentId) => {
                    showToast({ 
                      message: `Intervention logged for student`, 
                      variant: 'success' 
                    });
                  }}
                />

                {showAdvanced && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <button 
                        onClick={() => {
                          showToast({ 
                            message: `📧 Would send message to ${riskAnalysis.needsInterventionCount} at-risk students`, 
                            variant: 'info',
                            duration: 3000
                          });
                        }}
                        className="p-4 bg-surface-1 rounded-lg text-left hover:bg-surface-2 transition-colors"
                      >
                        <div className="font-medium">📧 Message all at-risk students</div>
                        <div className="text-sm text-text-secondary mt-1">
                          Send encouragement and resources
                        </div>
                      </button>
                      <button 
                        onClick={() => {
                          showToast({ 
                            message: `📊 Would create study groups for ${riskAnalysis.needsInterventionCount} students`, 
                            variant: 'info',
                            duration: 3000
                          });
                        }}
                        className="p-4 bg-surface-1 rounded-lg text-left hover:bg-surface-2 transition-colors"
                      >
                        <div className="font-medium">📊 Create study groups</div>
                        <div className="text-sm text-text-secondary mt-1">
                          Group students by learning style
                        </div>
                      </button>
                      <button 
                        onClick={() => {
                          showToast({ 
                            message: `🎯 Would schedule extra help for ${riskAnalysis.needsInterventionCount} students`, 
                            variant: 'info',
                            duration: 3000
                          });
                        }}
                        className="p-4 bg-surface-1 rounded-lg text-left hover:bg-surface-2 transition-colors"
                      >
                        <div className="font-medium">🎯 Schedule extra help session</div>
                        <div className="text-sm text-text-secondary mt-1">
                          Focus on struggling topics
                        </div>
                      </button>
                    </div>
                    <p className="text-sm text-text-secondary mt-3 text-center">
                      {riskAnalysis.needsInterventionCount} students need immediate attention based on current threshold ({Math.round(riskThreshold * 100)}%)
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'patterns' && (
              <div className="space-y-6">
                <SubjectCorrelationTable 
                  correlations={data.correlations}
                  showAdvanced={showAdvanced}
                  fullView={patternsFullView}
                  onViewAll={() => setPatternsFullView(true)}
                />
                
                {showAdvanced && clustersResult.clusters.length > 0 && (
                  <PerformanceClusters 
                    clusters={clustersResult.clusters}
                    onStudentClick={setSelectedStudent}
                    fullView={patternsFullView}
                  />
                )}
              </div>
            )}

            {activeTab === 'timeline' && (
              <ClassTimeline 
                timeline={data.timeline}
                predictions={data.predictions}
                events={data.events}
                subjects={timelineSubjects}
                showAdvanced={showAdvanced}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Student Detail Drawer */}
        <StudentDetailDrawer
          studentId={selectedStudent}
          isOpen={!!selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      </div>
    </div>
  );
};