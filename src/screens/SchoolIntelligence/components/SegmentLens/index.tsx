import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Avatar } from '../../../../components/ui/primitives/Avatar';
import { Button } from '../../../../components/ui/primitives/Button';
import { 
  ExclamationTriangleIcon,
  TrophyIcon,
  ArrowTrendingUpIcon,
  UserGroupIcon,
  EnvelopeIcon,
  AcademicCapIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

type SegmentTab = 'risk' | 'excellence' | 'improving' | 'alerts';

interface SegmentLensProps {
  data: {
    risk: Array<{
      id: string;
      name: string;
      class: string;
      score: number;
      riskLevel: 'high' | 'medium' | 'low';
      trend: number;
      recommendation: string;
    }>;
    excellence: Array<{
      id: string;
      name: string;
      class: string;
      score: number;
      subjects: string[];
      achievement: string;
    }>;
    improving: Array<{
      id: string;
      name: string;
      class: string;
      improvementRate: number;
      previousScore: number;
      currentScore: number;
    }>;
    alerts?: Array<{
      id: string;
      alert_id?: string;
      type: 'risk' | 'excellence' | 'anomaly';
      severity: 'high' | 'medium' | 'low';
      message: string;
      recommendation: string;
      resolved: boolean;
      created_at: string;
    }>;
  };
  onStudentClick: (studentId: string) => void;
  onResolveAlert?: (alertId: string, note: string) => void;
}

export const SegmentLens = ({ data, onStudentClick, onResolveAlert }: SegmentLensProps) => {
  const [activeTab, setActiveTab] = useState<SegmentTab>('risk');
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [alertFilter, setAlertFilter] = useState<'all' | 'active' | 'resolved'>('active');

  const tabs = [
    { id: 'risk', label: '⚠️ At Risk', count: data.risk.length, color: 'danger' },
    { id: 'excellence', label: '🏆 Star Performers', count: data.excellence.length, color: 'success' },
    { id: 'improving', label: '📈 Most Improved', count: data.improving.length, color: 'neutral' },
    { id: 'alerts', label: '🔔 Alerts', count: data.alerts?.length || 0, color: 'warning' },
  ];

  const toggleSelect = (studentId: string) => {
    const newSelected = new Set(selectedStudents);
    if (newSelected.has(studentId)) {
      newSelected.delete(studentId);
    } else {
      newSelected.add(studentId);
    }
    setSelectedStudents(newSelected);
    setShowBulkActions(newSelected.size > 0);
  };

  const selectAll = () => {
    let currentList: any[] = [];
    if (activeTab === 'risk') currentList = data.risk;
    else if (activeTab === 'excellence') currentList = data.excellence;
    else if (activeTab === 'improving') currentList = data.improving;
    
    const newSelected = new Set(currentList.map(s => s.id));
    setSelectedStudents(newSelected);
    setShowBulkActions(true);
  };

  const clearSelection = () => {
    setSelectedStudents(new Set());
    setShowBulkActions(false);
  };

  const getRiskBadge = (level: string) => {
    if (level === 'high') return <Badge color="danger" size="sm">High Risk</Badge>;
    if (level === 'medium') return <Badge color="warning" size="sm">Medium Risk</Badge>;
    return <Badge color="neutral" size="sm">Low Risk</Badge>;
  };

  const getCurrentTabCount = () => {
    if (activeTab === 'risk') return data.risk.length;
    if (activeTab === 'excellence') return data.excellence.length;
    if (activeTab === 'improving') return data.improving.length;
    return data.alerts?.length || 0;
  };

  // Alert helpers
  const getSeverityIcon = (severity: string) => {
    if (severity === 'high') return '🔴';
    if (severity === 'medium') return '🟡';
    return '🟢';
  };

  const getTypeLabel = (type: string) => {
    if (type === 'risk') return '⚠️ At Risk';
    if (type === 'excellence') return '🌟 Excellence';
    return '📊 Anomaly';
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const hours = Math.floor(diff / 3600000);
    
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  const filteredAlerts = data.alerts?.filter(alert => {
    if (alertFilter === 'active') return !alert.resolved;
    if (alertFilter === 'resolved') return alert.resolved;
    return true;
  }) || [];

  const handleResolveClick = (alertId: string) => {
    if (!alertId || alertId === 'undefined' || alertId === 'null') {
      console.error('Invalid alert ID:', alertId);
      return;
    }
    setResolvingId(alertId);
    setResolutionNote('');
  };

  const handleConfirmResolve = (alertId: string) => {
    if (onResolveAlert) {
      onResolveAlert(alertId, resolutionNote);
    }
    setResolvingId(null);
    setResolutionNote('');
  };

  const handleCancelResolve = () => {
    setResolvingId(null);
    setResolutionNote('');
  };

  // Custom checkbox component
  const Checkbox = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer transition-all ${
        checked 
          ? 'bg-primary border-primary' 
          : 'border-border hover:border-primary'
      }`}
    >
      {checked && (
        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id as SegmentTab);
              clearSelection();
              setResolvingId(null);
            }}
            className={`px-4 py-2 rounded-t-lg transition-all ${
              activeTab === tab.id
                ? `border-b-2 border-${tab.color} text-${tab.color} font-medium`
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {tab.label}
            <Badge color="neutral" size="sm" className="ml-2">{tab.count}</Badge>
          </button>
        ))}
      </div>

      {/* Bulk Action Bar */}
      {showBulkActions && activeTab !== 'alerts' && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky top-0 z-10 bg-surface-1 rounded-lg p-3 flex items-center justify-between shadow-lg"
        >
          <div className="text-sm flex items-center gap-2">
            <UserGroupIcon className="w-4 h-4 text-primary" />
            {selectedStudents.size} student{selectedStudents.size !== 1 ? 's' : ''} selected
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="primary" leftIcon={<EnvelopeIcon className="w-4 h-4" />}>
              Send Message
            </Button>
            <Button size="sm" variant="secondary" leftIcon={<AcademicCapIcon className="w-4 h-4" />}>
              Schedule Session
            </Button>
            <Button size="sm" variant="ghost" onClick={clearSelection}>
              Clear
            </Button>
          </div>
        </motion.div>
      )}

      {/* Select All Button (for student tabs only) */}
      {activeTab !== 'alerts' && (
        <div className="flex justify-between items-center">
          <button
            onClick={selectAll}
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            <UserGroupIcon className="w-4 h-4" />
            Select All ({getCurrentTabCount()})
          </button>
          <span className="text-xs text-text-secondary">Click any student to view details</span>
        </div>
      )}

      {/* Alert Filter (for alerts tab) */}
      {activeTab === 'alerts' && (
        <div className="flex justify-between items-center">
          <div className="flex gap-1 bg-surface-1 rounded-lg p-1">
            <button
              onClick={() => setAlertFilter('active')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${
                alertFilter === 'active' ? 'bg-primary text-white' : 'hover:bg-surface-2'
              }`}
            >
              Active ({data.alerts?.filter(a => !a.resolved).length || 0})
            </button>
            <button
              onClick={() => setAlertFilter('resolved')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${
                alertFilter === 'resolved' ? 'bg-primary text-white' : 'hover:bg-surface-2'
              }`}
            >
              Resolved ({data.alerts?.filter(a => a.resolved).length || 0})
            </button>
            <button
              onClick={() => setAlertFilter('all')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${
                alertFilter === 'all' ? 'bg-primary text-white' : 'hover:bg-surface-2'
              }`}
            >
              All ({data.alerts?.length || 0})
            </button>
          </div>
        </div>
      )}

      {/* Risk Segment */}
      <AnimatePresence mode="wait">
        {activeTab === 'risk' && (
          <motion.div
            key="risk"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-3"
          >
            {data.risk.length === 0 ? (
              <Card variant="elevated" className="p-12 text-center">
                <div className="text-4xl mb-3">✨</div>
                <p className="text-text-secondary">No at-risk students found. Great job!</p>
              </Card>
            ) : (
              data.risk.map((student) => (
                <Card key={student.id} variant="elevated" hoverable className="cursor-pointer">
                  <div className="p-4">
                    <div className="flex items-start gap-4">
                      <Checkbox
                        checked={selectedStudents.has(student.id)}
                        onChange={() => toggleSelect(student.id)}
                      />
                      <div className="flex-1" onClick={() => onStudentClick(student.id)}>
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold flex items-center gap-2">
                              <Avatar fallback={student.name.charAt(0)} size="sm" />
                              {student.name}
                            </h4>
                            <div className="text-sm text-text-secondary">{student.class}</div>
                          </div>
                          {getRiskBadge(student.riskLevel)}
                        </div>
                        <div className="mt-2 flex items-center gap-4">
                          <div>
                            <span className="text-sm text-text-secondary">Score: </span>
                            <span className="font-mono font-semibold text-danger">{student.score}%</span>
                          </div>
                          <div>
                            <span className="text-sm text-text-secondary">Trend: </span>
                            <span className="font-mono text-danger">↓ {Math.abs(student.trend)}%</span>
                          </div>
                        </div>
                        <div className="mt-2 p-2 bg-danger/5 rounded text-sm flex items-start gap-2">
                          <ExclamationTriangleIcon className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                          <span>{student.recommendation}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </motion.div>
        )}

        {/* Excellence Segment */}
        {activeTab === 'excellence' && (
          <motion.div
            key="excellence"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {data.excellence.length === 0 ? (
              <Card variant="elevated" className="col-span-2 p-12 text-center">
                <div className="text-4xl mb-3">🌟</div>
                <p className="text-text-secondary">No star performers yet. Keep encouraging!</p>
              </Card>
            ) : (
              data.excellence.map((student) => (
                <Card key={student.id} variant="elevated" hoverable className="cursor-pointer">
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={selectedStudents.has(student.id)}
                        onChange={() => toggleSelect(student.id)}
                      />
                      <div className="flex-1" onClick={() => onStudentClick(student.id)}>
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold flex items-center gap-2">
                            <Avatar fallback={student.name.charAt(0)} size="sm" />
                            {student.name}
                          </h4>
                          <Badge color="success" size="sm">🏆 Star</Badge>
                        </div>
                        <div className="text-sm text-text-secondary">{student.class}</div>
                        <div className="mt-2">
                          <span className="text-2xl font-bold text-success">{student.score}%</span>
                          <span className="text-sm text-text-secondary ml-2">Overall</span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {student.subjects.slice(0, 3).map((subj) => (
                            <Badge key={subj} color="success" size="sm">{subj}</Badge>
                          ))}
                          {student.subjects.length > 3 && (
                            <Badge color="neutral" size="sm">+{student.subjects.length - 3}</Badge>
                          )}
                        </div>
                        <div className="mt-2 text-sm text-primary flex items-start gap-2">
                          <TrophyIcon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span>{student.achievement}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </motion.div>
        )}

        {/* Improving Segment */}
        {activeTab === 'improving' && (
          <motion.div
            key="improving"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-3"
          >
            {data.improving.length === 0 ? (
              <Card variant="elevated" className="p-12 text-center">
                <div className="text-4xl mb-3">📈</div>
                <p className="text-text-secondary">No improvement data available yet.</p>
              </Card>
            ) : (
              data.improving.map((student) => (
                <Card key={student.id} variant="elevated" hoverable className="cursor-pointer">
                  <div className="p-4">
                    <div className="flex items-start gap-4">
                      <Checkbox
                        checked={selectedStudents.has(student.id)}
                        onChange={() => toggleSelect(student.id)}
                      />
                      <div className="flex-1" onClick={() => onStudentClick(student.id)}>
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold flex items-center gap-2">
                              <Avatar fallback={student.name.charAt(0)} size="sm" />
                              {student.name}
                            </h4>
                            <div className="text-sm text-text-secondary">{student.class}</div>
                          </div>
                          <Badge color="success" size="sm">↑ +{student.improvementRate}%</Badge>
                        </div>
                        <div className="mt-2 flex items-center gap-4">
                          <div>
                            <span className="text-sm text-text-secondary">Before: </span>
                            <span className="font-mono text-warning">{student.previousScore}%</span>
                          </div>
                          <ArrowTrendingUpIcon className="w-4 h-4 text-success" />
                          <div>
                            <span className="text-sm text-text-secondary">Now: </span>
                            <span className="font-mono text-success">{student.currentScore}%</span>
                          </div>
                        </div>
                        <div className="mt-2 w-full bg-surface-2 rounded-full h-1 overflow-hidden">
                          <div 
                            className="bg-success h-full rounded-full"
                            style={{ width: `${(student.currentScore - student.previousScore) / (100 - student.previousScore) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </motion.div>
        )}

        {/* Alerts Segment */}
        {activeTab === 'alerts' && (
          <motion.div
            key="alerts"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-3"
          >
            {filteredAlerts.length === 0 ? (
              <Card variant="elevated" className="p-12 text-center">
                <div className="text-4xl mb-3">🔔</div>
                <p className="text-text-secondary">
                  {alertFilter === 'active' ? 'No active alerts' : 
                   alertFilter === 'resolved' ? 'No resolved alerts' : 'No alerts to display'}
                </p>
              </Card>
            ) : (
              filteredAlerts.map((alert) => (
                <Card key={alert.id} variant="elevated" hoverable className={!alert.resolved ? 'border-l-4 border-l-danger' : ''}>
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xl">{getSeverityIcon(alert.severity)}</span>
                          <Badge color={alert.severity === 'high' ? 'danger' : alert.severity === 'medium' ? 'warning' : 'success'}>
                            {getTypeLabel(alert.type)}
                          </Badge>
                          <span className="text-xs text-text-secondary flex items-center gap-1">
                            <ClockIcon className="w-3 h-3" />
                            {formatDate(alert.created_at)}
                          </span>
                        </div>
                        
                        <p className="font-medium mb-1">{alert.message}</p>
                        <p className="text-sm text-text-secondary">{alert.recommendation}</p>
                        
                        {alert.resolved && (
                          <div className="mt-3 p-2 bg-success/5 rounded text-sm flex items-center gap-2">
                            <CheckCircleIcon className="w-4 h-4 text-success" />
                            <span className="text-success">Resolved</span>
                          </div>
                        )}
                      </div>

                      {!alert.resolved && onResolveAlert && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleResolveClick(alert.id)}
                        >
                          Resolve
                        </Button>
                      )}
                    </div>

                    {resolvingId === alert.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 pt-3 border-t border-border"
                      >
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Resolution Note
                            </label>
                            <textarea
                              className="w-full px-3 py-2 border border-border rounded-lg bg-surface-1 focus:outline-none focus:ring-2 focus:ring-primary"
                              rows={2}
                              placeholder="Add a note about how this was resolved (optional)"
                              value={resolutionNote}
                              onChange={(e) => setResolutionNote(e.target.value)}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => handleConfirmResolve(alert.id)}
                            >
                              Confirm Resolution
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={handleCancelResolve}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </Card>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};