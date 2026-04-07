import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { useStudentData } from './hooks/useStudentData';
import { useRecommendationEngine } from './utils/useRecommendationEngine';
import { StudentHero } from './components/StudentHero';
import { SubjectPerformanceGrid } from './components/SubjectPerformanceGrid';
import { LearningJourney } from './components/LearningJourney';
import { SubjectConnectionMap } from './components/SubjectConnectionMap';
import { AlertTimeline } from './components/AlertTimeline';
import { RecommendationEngine } from './components/RecommendationEngine';
import { TabsNav } from '../../components/navigation/TabsNav';
import { Skeleton } from '../../components/ui/primitives/Skeleton';
import { useToast } from '../../components/ui/overlays/ToastProvider';
import { BookmarkIcon, ArrowDownTrayIcon, ShareIcon } from '@heroicons/react/24/outline';
import { getApiClient } from '../../lib/api/client';
import { AlertsAPI } from '../../lib/api/alerts';

type TabId = 'overview' | 'journey' | 'connections' | 'alerts';

export const StudentAnalytics = () => {
  const { studentId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabId>(
    () => (searchParams.get('tab') as TabId) || 'overview'
  );
  const [selectedSubject, setSelectedSubject] = useState<string>(
    () => searchParams.get('subject') || ''
  );
  const [zoomRange, setZoomRange] = useState<'30days' | '90days' | 'all'>(
    () => (searchParams.get('zoom') as any) || '90days'
  );
  const [refreshKey, setRefreshKey] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useStudentData(studentId || '', selectedSubject);
  const client = getApiClient();

  const recommendations = useRecommendationEngine({
    subjects: data?.subjects || [],
    alerts: data?.alerts || [],
    overallAverage: data?.overallStats.averageScore || 0,
  });
  const { showToast } = useToast();

  // Check if student is bookmarked on load
  useEffect(() => {
    const bookmarks = JSON.parse(localStorage.getItem('bookmarked_students') || '[]');
    setIsBookmarked(bookmarks.includes(studentId));
  }, [studentId]);

  // Sync URL with state
  useEffect(() => {
    if (studentId) {
      setSearchParams({
        tab: activeTab,
        subject: selectedSubject,
        zoom: zoomRange,
      });
    }
  }, [activeTab, selectedSubject, zoomRange, setSearchParams, studentId]);

  const handleResolveAlert = async (alertId: string, note: string) => {
    console.log('[ALERT_RESOLVE] Starting resolve for alertId:', alertId);
    console.log('[ALERT_RESOLVE] Resolution note:', note);
    console.log('[ALERT_RESOLVE] Current studentId:', studentId);
    
    // Validate alertId before making the API call
    if (!alertId || alertId === 'undefined' || alertId === 'null' || alertId.trim() === '') {
      console.error('[ALERT_RESOLVE] Invalid alert ID:', alertId);
      showToast({ 
        message: 'Cannot resolve alert: Invalid alert ID', 
        variant: 'error' 
      });
      return;
    }
    
    // Basic UUID format validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(alertId)) {
      console.error('[ALERT_RESOLVE] Invalid UUID format:', alertId);
      showToast({ 
        message: 'Cannot resolve alert: Invalid alert ID format', 
        variant: 'error' 
      });
      return;
    }

    try {
      console.log('[ALERT_RESOLVE] Calling AlertsAPI.resolveAlert...');
      const resolveResult = await AlertsAPI.resolveAlert(alertId, note);
      console.log('[ALERT_RESOLVE] Resolve API response:', resolveResult);
      
      showToast({ message: 'Alert resolved successfully!', variant: 'success' });
      
      console.log('[ALERT_RESOLVE] Invalidating query cache for alerts...');
      // Invalidate all alert-related queries
      await queryClient.invalidateQueries({ queryKey: ['alerts', 'student', studentId] });
      await queryClient.invalidateQueries({ queryKey: ['student', studentId, 'alert-summary'] });
      console.log('[ALERT_RESOLVE] Query cache invalidated');
      
      console.log('[ALERT_RESOLVE] Calling refetch...');
      // Force a complete refresh by updating refreshKey and calling refetch
      setRefreshKey(prev => {
        console.log('[ALERT_RESOLVE] Updating refreshKey from', prev, 'to', prev + 1);
        return prev + 1;
      });
      await refetch();
      console.log('[ALERT_RESOLVE] Refetch completed');
      
      // Log current data state after refetch
      console.log('[ALERT_RESOLVE] Current alerts in data:', data?.alerts?.length || 0);
      console.log('[ALERT_RESOLVE] Resolved alerts count:', data?.alerts?.filter(a => a.resolved).length || 0);
      console.log('[ALERT_RESOLVE] Unresolved alerts count:', data?.alerts?.filter(a => !a.resolved).length || 0);
      
    } catch (error: any) {
      console.error('[ALERT_RESOLVE] Failed to resolve alert:', error);
      console.error('[ALERT_RESOLVE] Error details:', {
        message: error?.message,
        status: error?.response?.status,
        data: error?.response?.data
      });
      showToast({ 
        message: error?.message || 'Failed to resolve alert. Please try again.', 
        variant: 'error' 
      });
    }
  };

  // Handle Bookmark functionality
  const handleBookmark = () => {
    const bookmarks = JSON.parse(localStorage.getItem('bookmarked_students') || '[]');
    let newBookmarks;
    let message;
    
    if (isBookmarked) {
      newBookmarks = bookmarks.filter((id: string) => id !== studentId);
      message = 'Student removed from bookmarks';
    } else {
      newBookmarks = [...bookmarks, studentId];
      message = 'Student added to bookmarks';
    }
    
    localStorage.setItem('bookmarked_students', JSON.stringify(newBookmarks));
    setIsBookmarked(!isBookmarked);
    showToast({ message, variant: 'success' });
  };

  // Handle Download Report
  const handleDownloadReport = async () => {
    try {
      showToast({ message: 'Generating report...', variant: 'info' });
      
      // Fetch all necessary data for the report
      const analyticsData: any = await client.get(`/v1/students/${studentId}/analytics`);
      const trajectoryData: any = await client.get(`/v1/students/${studentId}/trajectory`);
      const correlationsData: any = await client.get(`/v1/students/${studentId}/correlations`);
      const alertsData: any = await AlertsAPI.getAllStudentAlerts(studentId || '');
      
      // Create report object
      const report = {
        generated_at: new Date().toISOString(),
        student: {
          id: studentId,
          name: data?.student?.name || `Student ${studentId?.slice(-4)}`,
          class: data?.student?.class || 'N/A'
        },
        overall_stats: data?.overallStats,
        risk_status: data?.riskStatus,
        subjects: data?.subjects,
        trajectory: trajectoryData?.data || trajectoryData,
        correlations: correlationsData?.data || correlationsData,
        alerts: alertsData?.alerts || []
      };
      
      // Convert to JSON string
      const reportJson = JSON.stringify(report, null, 2);
      
      // Create blob and download
      const blob = new Blob([reportJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `student_report_${studentId}_${new Date().toISOString().split('T')[0]}.json`;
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

  // Handle Export as CSV
  const handleExportCSV = () => {
    try {
      if (!data?.subjects || data.subjects.length === 0) {
        showToast({ message: 'No data to export', variant: 'error' });
        return;
      }
      
      // Prepare CSV data
      const csvRows = [
        ['Subject', 'Score', 'Trend', 'Prediction', 'Risk Level'],
        ...data.subjects.map(subject => [
          subject.name,
          subject.score,
          subject.trend,
          subject.prediction,
          subject.riskLevel
        ]),
        [],
        ['Overall Statistics', '', '', '', ''],
        ['Average Score', data.overallStats.averageScore, '', '', ''],
        ['Trend', data.overallStats.trend, '', '', ''],
        ['Best Subject', data.overallStats.bestSubject, '', '', ''],
        ['Improvement Rate', `${data.overallStats.improvementRate}%`, '', '', ''],
        [],
        ['Risk Status', data.riskStatus.level, data.riskStatus.message, '', '']
      ];
      
      // Convert to CSV string
      const csvContent = csvRows.map(row => row.join(',')).join('\n');
      
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `student_report_${studentId}_${new Date().toISOString().split('T')[0]}.csv`;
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

  // Log when data changes
  useEffect(() => {
    console.log('[StudentAnalytics] Data updated:', {
      studentId,
      alertsCount: data?.alerts?.length || 0,
      resolvedCount: data?.alerts?.filter(a => a.resolved).length || 0,
      unresolvedCount: data?.alerts?.filter(a => !a.resolved).length || 0,
      refreshKey
    });
  }, [data, studentId, refreshKey]);

  if (isLoading) return <StudentAnalyticsSkeleton />;
  if (error) return <StudentAnalyticsError error={error} onRetry={refetch} />;
  if (!data) return <StudentAnalyticsEmpty studentId={studentId || ''} />;

  const tabs = [
    { id: 'overview', label: '📊 Overview', variant: 'underline' },
    { id: 'journey', label: '📈 Learning Journey', variant: 'underline' },
    { id: 'connections', label: '🔗 Subject Connections', variant: 'underline' },
    { id: 'alerts', label: '⚠️ Alerts & Notes', variant: 'underline' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-350 mx-auto px-6 py-8">
        {/* Hero Section - Always visible */}
        <StudentHero 
          student={data.student}
          overallStats={data.overallStats}
          riskStatus={data.riskStatus}
          onShare={() => {
            navigator.clipboard.writeText(window.location.href);
            showToast({ message: 'Link copied! Share this student profile', variant: 'success' });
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

        {/* Subject Performance Grid - Always visible on overview */}
        {activeTab === 'overview' && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Subject Performance</h2>
              <span className="text-sm text-text-secondary">
                Click any subject for detailed insights
              </span>
            </div>
            <SubjectPerformanceGrid 
              subjects={data.subjects}
              onSubjectClick={(subjectId) => {
                setSelectedSubject(subjectId);
                setActiveTab('journey');
              }}
            />
          </div>
        )}

        {/* Tab Navigation */}
        <div className="mt-8">
          <TabsNav
            tabs={tabs}
            active={activeTab}
            onChange={(id) => setActiveTab(id as TabId)}
          />
        </div>

        {/* Tab Content with Animation */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + refreshKey}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="mt-6"
          >
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Learning Journey Preview */}
                <div className="lg:col-span-2">
                  <LearningJourney 
                    data={data.trajectory}
                    selectedSubject={selectedSubject}
                    zoomRange={zoomRange}
                    onZoomChange={setZoomRange}
                    onSubjectChange={setSelectedSubject}
                  />
                </div>
                
                {/* Subject Connections */}
                <SubjectConnectionMap 
                  correlations={data.correlations}
                  onSubjectClick={setSelectedSubject}
                />
                
                {/* Quick Recommendations */}
                <RecommendationEngine 
                  recommendations={recommendations.slice(0, 3)}
                  onActionClick={(action) => {
                    showToast({ message: `Action queued: ${action}`, variant: 'info' });
                  }}
                />
              </div>
            )}

            {activeTab === 'journey' && (
              <div className="space-y-6">
                <LearningJourney 
                  data={data.trajectory}
                  selectedSubject={selectedSubject}
                  zoomRange={zoomRange}
                  onZoomChange={setZoomRange}
                  onSubjectChange={setSelectedSubject}
                  fullView={true}
                />
              </div>
            )}

            {activeTab === 'connections' && (
              <SubjectConnectionMap 
                correlations={data.correlations}
                onSubjectClick={setSelectedSubject}
                fullView={true}
              />
            )}

            {activeTab === 'alerts' && (
              <AlertTimeline 
                key={`alerts-${refreshKey}`}
                alerts={data.alerts}
                onResolve={handleResolveAlert}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// Skeleton Component
const StudentAnalyticsSkeleton = () => (
  <div className="max-w-350 mx-auto px-6 py-8">
    <div className="flex gap-4">
      <Skeleton circle width="80px" height="80px" />
      <div className="flex-1">
        <Skeleton width="200px" height="32px" />
        <Skeleton width="150px" height="20px" className="mt-2" />
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
      <Skeleton height="100px" />
      <Skeleton height="100px" />
      <Skeleton height="100px" />
    </div>
    <div className="mt-8">
      <Skeleton height="300px" />
    </div>
  </div>
);

// Error Component
const StudentAnalyticsError = ({ error, onRetry }: { error: any; onRetry: () => void }) => (
  <div className="max-w-350 mx-auto px-6 py-8 text-center">
    <div className="text-danger text-xl mb-4">⚠️ Failed to load student data</div>
    <p className="text-text-secondary mb-4">{error?.message || 'Unknown error'}</p>
    <button
      onClick={onRetry}
      className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
    >
      Try Again
    </button>
  </div>
);

// Empty State Component
const StudentAnalyticsEmpty = ({ studentId }: { studentId: string }) => (
  <div className="max-w-350 mx-auto px-6 py-8 text-center">
    <div className="text-4xl mb-4">📚</div>
    <h3 className="text-xl font-semibold mb-2">No Data Available</h3>
    <p className="text-text-secondary">
      No analytics found for student {studentId}. 
      Start by ingesting some assessment data.
    </p>
  </div>
);