import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Drawer } from '../../../../components/ui/overlays/Drawer';
import { Avatar } from '../../../../components/ui/primitives/Avatar';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Button } from '../../../../components/ui/primitives/Button';
import { ProgressBar } from '../../../../components/ui/primitives/ProgressBar';
import { Typography } from '../../../../components/ui/primitives/Typography';
import { TabsNav } from '../../../../components/navigation/TabsNav';
import { Sparkline } from '../../../../components/charts/Sparkline';
import { useStudentAnalytics, useStudentTrajectory, useStudentAlerts } from '../../../../hooks/useStudent';
import { 
  XMarkIcon,
  AcademicCapIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  ChatBubbleLeftIcon,
  BellIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

interface StudentDetailDrawerProps {
  studentId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

type TabId = 'overview' | 'performance' | 'alerts' | 'actions';

export const StudentDetailDrawer = ({ studentId, isOpen, onClose }: StudentDetailDrawerProps) => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  
  const analytics = useStudentAnalytics(studentId || '');
  const trajectory = useStudentTrajectory(studentId || '');
  const alerts = useStudentAlerts(studentId || '');

  // Reset tab when drawer closes
  useEffect(() => {
    if (!isOpen) {
      setActiveTab('overview');
    }
  }, [isOpen]);

  if (!studentId) return null;

  const isLoading = analytics.isLoading || trajectory.isLoading || alerts.isLoading;
  const studentData = analytics.data;
  const studentName = studentData?.student_id ? `Student ${studentData.student_id.slice(-3)}` : 'Loading...';

  const tabs = [
    { id: 'overview', label: 'Overview', variant: 'underline' },
    { id: 'performance', label: 'Performance', variant: 'underline' },
    { id: 'alerts', label: 'Alerts', variant: 'underline' },
    { id: 'actions', label: 'Actions', variant: 'underline' },
  ];

  const getRiskColor = (riskProb?: number) => {
    if (!riskProb) return 'neutral';
    if (riskProb > 0.7) return 'danger';
    if (riskProb > 0.4) return 'warning';
    return 'success';
  };

  const getRiskLabel = (riskProb?: number) => {
    if (!riskProb) return 'Unknown';
    if (riskProb > 0.7) return 'High Risk';
    if (riskProb > 0.4) return 'Medium Risk';
    return 'Low Risk';
  };

  // Get timeline data correctly from trajectory
  const timelinePoints = trajectory.data?.timeline || [];
  const predictions = trajectory.data?.predictions || [];

  // Get alerts data correctly
  const alertList = alerts.data?.alerts || [];

  return (
    <Drawer
      open={isOpen}
      onClose={onClose}
      position="right"
      size="lg"
      className="w-full max-w-2xl"
    >
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-surface-1">
          <div className="flex items-center gap-3">
            <Avatar 
              fallback={studentName.charAt(0)} 
              size="lg"
              className="ring-2 ring-primary/20"
            />
            <div>
              <Typography variant="h4" className="font-semibold">
                {studentName}
              </Typography>
              <Typography variant="caption" className="text-text-secondary">
                ID: {studentId}
              </Typography>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-surface-2 rounded-lg transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <ArrowPathIcon className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
              <Typography variant="body">Loading student data...</Typography>
            </div>
          </div>
        )}

        {/* Content */}
        {!isLoading && studentData && (
          <>
            {/* Quick Stats Row */}
            <div className="p-4 bg-surface-1/50 border-b border-border">
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {Math.round(studentData.subjects?.[0]?.metrics?.mean || 0)}%
                  </div>
                  <div className="text-xs text-text-secondary">Overall Score</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold" style={{ 
                    color: getRiskColor(studentData.subjects?.[0]?.metrics?.risk_probability) === 'danger' ? '#ef4444' :
                           getRiskColor(studentData.subjects?.[0]?.metrics?.risk_probability) === 'warning' ? '#f59e0b' : '#10b981'
                  }}>
                    {getRiskLabel(studentData.subjects?.[0]?.metrics?.risk_probability)}
                  </div>
                  <div className="text-xs text-text-secondary">Risk Level</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {studentData.subjects?.length || 0}
                  </div>
                  <div className="text-xs text-text-secondary">Subjects</div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="px-4 pt-4">
              <TabsNav
                tabs={tabs}
                active={activeTab}
                onChange={(id) => setActiveTab(id as TabId)}
              />
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  {/* Overview Tab */}
                  {activeTab === 'overview' && (
                    <>
                      {/* Subject Performance Summary */}
                      <div className="space-y-3">
                        <Typography variant="label" className="font-semibold">
                          Subject Performance
                        </Typography>
                        {studentData.subjects?.slice(0, 4).map((subject: any) => (
                          <div key={subject.subject_id} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>{formatSubjectName(subject.subject_id)}</span>
                              <span className="font-mono">{Math.round(subject.metrics?.mean || 0)}%</span>
                            </div>
                            <ProgressBar 
                              value={subject.metrics?.mean || 0} 
                              max={100}
                              size="sm"
                            />
                          </div>
                        ))}
                      </div>

                      {/* Recent Trend */}
                      {timelinePoints.length > 0 && (
                        <div>
                          <Typography variant="label" className="font-semibold mb-2 block">
                            Recent Performance
                          </Typography>
                          <div className="h-16">
                            <Sparkline 
                              data={timelinePoints.slice(-8).map((t: any) => t.score)}
                              height={60}
                              color="#3b82f6"
                            />
                          </div>
                        </div>
                      )}

                      {/* Key Insights */}
                      <div className="p-3 bg-primary/5 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <AcademicCapIcon className="w-4 h-4 text-primary" />
                          <Typography variant="label" className="font-semibold">
                            Quick Insights
                          </Typography>
                        </div>
                        <ul className="space-y-1 text-sm">
                          <li>• {studentData.subjects?.[0]?.metrics?.z_score > 0 ? 'Above' : 'Below'} class average overall</li>
                          <li>• Best subject: {getBestSubject(studentData.subjects)}</li>
                          <li>• Needs improvement in: {getWorstSubject(studentData.subjects)}</li>
                        </ul>
                      </div>
                    </>
                  )}

                  {/* Performance Tab */}
                  {activeTab === 'performance' && (
                    <>
                      {/* Detailed Subject Scores */}
                      <div className="space-y-4">
                        <Typography variant="label" className="font-semibold">
                          All Subjects
                        </Typography>
                        {studentData.subjects?.map((subject: any) => (
                          <div key={subject.subject_id} className="p-3 bg-surface-1 rounded-lg">
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-medium">{formatSubjectName(subject.subject_id)}</span>
                              <Badge color={subject.metrics?.mean > 75 ? 'success' : subject.metrics?.mean > 60 ? 'warning' : 'danger'}>
                                {subject.metrics?.mean > 75 ? 'Strong' : subject.metrics?.mean > 60 ? 'Developing' : 'Needs Work'}
                              </Badge>
                            </div>
                            <ProgressBar value={subject.metrics?.mean || 0} max={100} size="sm" />
                            <div className="flex justify-between mt-2 text-xs text-text-secondary">
                              <span>Compared to class: {subject.metrics?.z_score?.toFixed(2) || 0}</span>
                              <span>Percentile: {Math.round(subject.metrics?.percentile || 0)}%</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Prediction */}
                      {predictions.length > 0 && (
                        <div className="p-3 bg-primary/5 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <ChartBarIcon className="w-4 h-4 text-primary" />
                            <Typography variant="label" className="font-semibold">
                              Predicted Next Score
                            </Typography>
                          </div>
                          <div className="text-2xl font-bold text-primary">
                            {Math.round(predictions[0]?.predicted_score || 0)}%
                          </div>
                          <div className="text-xs text-text-secondary mt-1">
                            Based on current learning trajectory
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {/* Alerts Tab */}
                  {activeTab === 'alerts' && (
                    <>
                      {alertList.length === 0 ? (
                        <div className="text-center py-8">
                          <BellIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                          <Typography variant="body">No active alerts for this student</Typography>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {alertList.map((alert: any) => (
                            <div key={alert.alert_id} className="p-3 bg-surface-1 rounded-lg border-l-4 border-l-danger">
                              <div className="flex items-center gap-2 mb-2">
                                <ExclamationTriangleIcon className="w-4 h-4 text-danger" />
                                <Badge color="danger" size="sm">
                                  {alert.severity?.toUpperCase() || 'HIGH'}
                                </Badge>
                                <span className="text-xs text-text-secondary">
                                  {new Date(alert.created_at).toLocaleDateString()}
                                </span>
                              </div>
                              <Typography variant="caption" className="text-text-secondary">
                                {alert.recommendation?.slice(0, 150)}...
                              </Typography>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}

                  {/* Actions Tab */}
                  {activeTab === 'actions' && (
                    <div className="space-y-3">
                      <Button 
                        variant="primary" 
                        fullWidth
                        leftIcon={<ChatBubbleLeftIcon className="w-4 h-4" />}
                      >
                        Send Message to Student
                      </Button>
                      <Button 
                        variant="secondary" 
                        fullWidth
                        leftIcon={<AcademicCapIcon className="w-4 h-4" />}
                      >
                        Schedule 1-on-1 Session
                      </Button>
                      <Button 
                        variant="secondary" 
                        fullWidth
                      >
                        View Detailed Report
                      </Button>
                      <Button 
                        variant="ghost" 
                        fullWidth
                      >
                        Mark for Follow-up
                      </Button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-border bg-surface-1">
              <Button 
                variant="primary" 
                fullWidth
                onClick={() => window.location.href = `/students/${studentId}`}
              >
                Open Full Student Profile →
              </Button>
            </div>
          </>
        )}
      </div>
    </Drawer>
  );
};

// Helper functions
const formatSubjectName = (id: string) => {
  const names: Record<string, string> = {
    'sub_01': 'Mathematics',
    'sub_02': 'Science',
    'sub_03': 'Literature',
    'sub_04': 'History',
    'overall': 'Overall',
  };
  return names[id] || id;
};

const getBestSubject = (subjects: any[]) => {
  if (!subjects || subjects.length === 0) return 'N/A';
  const best = subjects.reduce((best, curr) => 
    (curr.metrics?.mean || 0) > (best.metrics?.mean || 0) ? curr : best
  );
  return formatSubjectName(best.subject_id);
};

const getWorstSubject = (subjects: any[]) => {
  if (!subjects || subjects.length === 0) return 'N/A';
  const worst = subjects.reduce((worst, curr) => 
    (curr.metrics?.mean || 0) < (worst.metrics?.mean || 0) ? curr : worst
  );
  return formatSubjectName(worst.subject_id);
};