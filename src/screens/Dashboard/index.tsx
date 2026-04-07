import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboardData } from './hooks/useDashboardData';
import { useAttentionScoring } from './hooks/useAttentionScoring';
import { AttentionHeader } from './components/AttentionHeader';
import { QuickInsightsGrid } from './components/QuickInsightsGrid';
import { AlertTicker } from './components/AlertTicker';
import { ClassPerformanceGrid } from './components/ClassPerformanceGrid';
import { PerformanceHeatmap } from './components/PerformanceHeatmap';
import { EmptyState } from './components/EmptyState';
import { Skeleton } from '../../components/ui/primitives/Skeleton';
import { useToast } from '../../components/ui/overlays/ToastProvider';

export const Dashboard = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'grid' | 'heatmap'>(
    () => (searchParams.get('view') as any) || 'grid'
  );
  
  const { data, isLoading, error, refetch } = useDashboardData();
  const attentionItems = useAttentionScoring(data);
  const { showToast } = useToast();
  
  // ✅ Track if initial toasts have been shown
  const hasShownInitialToasts = useRef(false);

  // Transform recentAlerts to match AlertTicker expected format
  const transformedAlerts = data?.recentAlerts?.map((alert: any) => ({
    alert_id: alert.id,
    alert_type: alert.type || 'risk',
    severity: alert.severity || 'medium',
    metric_used: alert.metric_used || 'z_score',
    metric_value: alert.metric_value || 0,
    recommendation: alert.message,
    subject_id: alert.subject_id || 'overall',
    timestamp: alert.timestamp || Date.now(),
    resolved: alert.resolved || false,
    created_at: alert.created_at || new Date().toISOString(),
  })) || [];

  // Auto-refresh every 2 minutes
  useEffect(() => {
    const interval = setInterval(() => refetch(), 120000);
    return () => clearInterval(interval);
  }, [refetch]);

  // ✅ Show toast for critical alerts only once when dashboard loads
  useEffect(() => {
    // Only show toasts once when component mounts and data is loaded
    if (!isLoading && data && !hasShownInitialToasts.current) {
      const criticalAlerts = attentionItems.filter(
        item => item.severity === 'critical' && item.isNew
      );
      
      // Show all critical alerts at once when screen opens
      criticalAlerts.forEach(alert => {
        showToast({
          message: alert.message,
          variant: 'error',
          duration: 10000,
        });
      });
      
      // Mark as shown so it won't show again on this visit
      hasShownInitialToasts.current = true;
    }
  }, [isLoading, data, attentionItems, showToast]); // Only runs when loading completes

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={refetch} />;
  if (!data || data.classes.length === 0) {
    return <EmptyState onIngest={() => window.location.href = '/settings'} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-350 mx-auto px-6 py-8">
        {/* Header with attention score */}
        <AttentionHeader 
          attentionCount={attentionItems.length}
          lastUpdated={data.lastUpdated}
          onRefresh={refetch}
        />

        {/* Quick insights - always visible */}
        <div className="mt-6">
          <QuickInsightsGrid 
            riskCount={data.riskSummary.total}
            excellenceCount={data.excellenceCount}
            classHealth={data.classHealth}
          />
        </div>

        {/* Alert ticker - auto-scrolling if >3 */}
        {transformedAlerts.length > 0 && (
          <div className="mt-6">
            <AlertTicker alerts={transformedAlerts} />
          </div>
        )}

        {/* View toggle */}
        <div className="mt-8 flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-4 py-2 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'bg-primary text-white'
                  : 'bg-surface-1 hover:bg-surface-2'
              }`}
            >
              Class Overview
            </button>
            <button
              onClick={() => setViewMode('heatmap')}
              className={`px-4 py-2 rounded-lg transition-all ${
                viewMode === 'heatmap'
                  ? 'bg-primary text-white'
                  : 'bg-surface-1 hover:bg-surface-2'
              }`}
            >
              Performance Heatmap
            </button>
          </div>
          <span className="text-sm text-text-secondary">
            {data.classes.length} classes • {data.totalStudents} students
          </span>
        </div>

        {/* Main content with animation on view change */}
        <AnimatePresence mode="wait">
          <motion.div
            key={viewMode}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="mt-6"
          >
            {viewMode === 'grid' ? (
              <ClassPerformanceGrid 
                classes={data.classes as Array<{
                  id: string;
                  name: string;
                  teacher: string;
                  studentCount: number;
                  averageScore: number;
                  trend: number[];
                  riskCount: number;
                  healthStatus: 'healthy' | 'at-risk' | 'critical';
                }>}
                onClassClick={(classId) => navigate(`/classes/${classId}`)}
              />
            ) : (
              <PerformanceHeatmap 
                data={{
                  students: data.heatmapData.students,
                  subjects: data.heatmapData.subjects,
                  scores: data.heatmapData.scores
                }}
                onCellClick={(studentId, subjectId) => 
                  navigate(`/students/${studentId}?subject=${subjectId}`)
                }
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// Skeleton for initial load
const DashboardSkeleton = () => (
  <div className="max-w-350 mx-auto px-6 py-8">
    <div className="flex justify-between items-center">
      <Skeleton width="300px" height="48px" />
      <Skeleton width="120px" height="36px" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
      <Skeleton height="120px" />
      <Skeleton height="120px" />
      <Skeleton height="120px" />
    </div>
    <div className="mt-8">
      <Skeleton height="400px" />
    </div>
  </div>
);

// Error state component
const DashboardError = ({ error, onRetry }: { error: Error; onRetry: () => void }) => (
  <div className="max-w-350 mx-auto px-6 py-8 text-center">
    <div className="bg-danger/10 border border-danger/20 rounded-lg p-8">
      <h3 className="text-lg font-semibold text-danger mb-2">Something went wrong</h3>
      <p className="text-text-secondary mb-4">{error.message}</p>
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
      >
        Try Again
      </button>
    </div>
  </div>
);