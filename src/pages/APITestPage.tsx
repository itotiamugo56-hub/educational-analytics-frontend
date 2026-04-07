// src/pages/APITestPage.tsx
import { useState, useEffect } from 'react';
import { TabsNav } from '../components/navigation/TabsNav';
import { Card, CardHeader, CardContent } from '../components/ui/primitives/Card';
import { Button } from '../components/ui/primitives/Button';
import { Badge } from '../components/ui/primitives/Badge';
import { Typography } from '../components/ui/primitives/Typography';
import { Spacer } from '../components/ui/primitives/Spacer';
import { Divider } from '../components/ui/primitives/Divider';
import { Alert } from '../components/ui/primitives/Alert';
import { Skeleton } from '../components/ui/primitives/Skeleton';
import { useToast } from '../components/ui/overlays/ToastProvider';
import { useTheme } from '../design-tokens/ThemeProvider';

// Import all hooks
import { useStudentAnalytics, useStudentTrajectory, useStudentCorrelations, useStudentAlerts, useStudentAlertSummary } from '../hooks/useStudent';
import { useClassAnalytics, useClassTrajectory, useClassCorrelations, useEarlyWarning, useClassAlerts } from '../hooks/useClass';
import { useTeacherEffectiveness, useTeacherComparison } from '../hooks/useTeacher';
import { useAlertThresholds, useUpdateAlertThresholds, useResolveAlert } from '../hooks/useAlerts';
import { useIngestRecord, useIngestBatch, useIngestionHealth } from '../hooks/useIngestion';
import { useAPIHealth, useAnalyticsHealth, useProcessingHealth, useAlertHealth, useAllHealth } from '../hooks/useHealth';

type TabId = 'health' | 'student' | 'class' | 'teacher' | 'alerts' | 'ingestion' | 'processing';

export const APITestPage = () => {
  const [activeTab, setActiveTab] = useState<TabId>('health');
  const { showToast } = useToast();
  const { theme, toggleTheme } = useTheme();

  // Test IDs for dynamic testing
  const [testStudentId, setTestStudentId] = useState('s_101');
  const [testClassId, setTestClassId] = useState('c_001');
  const [testTeacherId, setTestTeacherId] = useState('teacher_001');
  const [testSubjectId, setTestSubjectId] = useState('sub_01');
  const [testRiskThreshold, setTestRiskThreshold] = useState(0.5);
  const [testAlertId, setTestAlertId] = useState('');
  const [customStudentId, setCustomStudentId] = useState('');
  const [customClassId, setCustomClassId] = useState('');
  const [customSubjectId, setCustomSubjectId] = useState('');

  // Health hooks
  const gatewayHealth = useAPIHealth();
  const analyticsHealth = useAnalyticsHealth();
  const ingestionHealth = useIngestionHealth();
  const processingHealth = useProcessingHealth();
  const alertHealth = useAlertHealth();
  const allHealth = useAllHealth();

  // Student hooks
  const studentAnalytics = useStudentAnalytics(testStudentId);
  const studentAnalyticsFiltered = useStudentAnalytics(testStudentId, { minScore: 70, maxScore: 90, limit: 10 });
  const studentTrajectory = useStudentTrajectory(testStudentId);
  const studentTrajectoryMath = useStudentTrajectory(testStudentId, testSubjectId);
  const studentCorrelations = useStudentCorrelations(testStudentId);
  const studentAlerts = useStudentAlerts(testStudentId);
  const studentAlertsUnresolved = useStudentAlerts(testStudentId, { resolved: false });
  const studentAlertSummary = useStudentAlertSummary(testStudentId);

  // Class hooks
  const classAnalytics = useClassAnalytics(testClassId);
  const classAdvancedAnalytics = useClassAnalytics(testClassId, true);
  const classTrajectory = useClassTrajectory(testClassId);
  const classCorrelations = useClassCorrelations(testClassId);
  const earlyWarning = useEarlyWarning(testClassId, testRiskThreshold);
  const classAlerts = useClassAlerts(testClassId);

  // Teacher hooks
  const teacherEffectivenessOverall = useTeacherEffectiveness(testTeacherId, 'overall');
  const teacherEffectivenessSubject = useTeacherEffectiveness(testTeacherId, testSubjectId);
  const teacherComparison = useTeacherComparison(testSubjectId);

  // Alert hooks
  const alertThresholds = useAlertThresholds();
  const updateThresholds = useUpdateAlertThresholds();
  const resolveAlert = useResolveAlert();

  // Ingestion hooks
  const ingestRecord = useIngestRecord();
  const ingestBatch = useIngestBatch();

const tabs = [
  { id: 'health', label: '🏥 Health', variant: 'default' },
  { id: 'student', label: '👨‍🎓 Student', variant: 'default' },
  { id: 'class', label: '🏫 Class', variant: 'default' },
  { id: 'teacher', label: '👨‍🏫 Teacher', variant: 'default' },
  { id: 'alerts', label: '⚠️ Alerts', variant: 'default' },
  { id: 'ingestion', label: '📥 Ingestion', variant: 'default' },
  { id: 'processing', label: '⚙️ Processing', variant: 'default' },
];

  const handleUpdateThresholds = () => {
    updateThresholds.mutate([
      {
        metric: 'z_score_excellence',
        low_threshold: 0.8,
        medium_threshold: 1.2,
        high_threshold: 1.5,
        enabled: true,
      }
    ]);
  };

  const handleResolveTestAlert = () => {
    if (testAlertId) {
      resolveAlert.mutate({
        alertId: testAlertId,
        resolutionNote: 'Test resolution - API working properly'
      });
    } else {
      showToast({ message: 'Please enter a valid Alert ID', variant: 'warning' });
    }
  };

  const handleIngestCustomRecord = () => {
    if (customStudentId && customClassId && customSubjectId) {
      ingestRecord.mutate({
        tenant_id: 't_001',
        student_id: customStudentId,
        class_id: customClassId,
        subject_id: customSubjectId,
        exam_id: 'ex_1',
        score: 85.0,
        attendance_count: 1,
        timestamp: Math.floor(Date.now() / 1000),
      });
    } else {
      showToast({ message: 'Please fill in all custom fields', variant: 'warning' });
    }
  };

  const handleIngestTestBatch = () => {
    ingestBatch.mutate([
      {
        tenant_id: 't_001',
        student_id: testStudentId,
        class_id: testClassId,
        subject_id: testSubjectId,
        exam_id: 'ex_1',
        score: 85.0,
        attendance_count: 1,
        timestamp: Math.floor(Date.now() / 1000),
      },
      {
        tenant_id: 't_001',
        student_id: 's_102',
        class_id: testClassId,
        subject_id: 'sub_02',
        exam_id: 'ex_1',
        score: 92.0,
        attendance_count: 1,
        timestamp: Math.floor(Date.now() / 1000),
      }
    ]);
  };

  const renderHealthStatus = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Gateway Health */}
        <Card variant="elevated">
          <CardHeader>
            <Typography variant="h3">API Gateway (8000)</Typography>
            <Badge color={gatewayHealth.isLoading ? 'warning' : gatewayHealth.error ? 'danger' : 'success'}>
              {gatewayHealth.isLoading ? 'Loading' : gatewayHealth.error ? 'Error' : 'Healthy'}
            </Badge>
          </CardHeader>
          <CardContent>
            {gatewayHealth.isLoading && <Skeleton height="100px" />}
            {gatewayHealth.error && <Alert variant="danger">Error: {gatewayHealth.error.message}</Alert>}
            {gatewayHealth.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto">
                {JSON.stringify(gatewayHealth.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Analytics Health */}
        <Card variant="elevated">
          <CardHeader>
            <Typography variant="h3">Analytics (8001)</Typography>
            <Badge color={analyticsHealth.isLoading ? 'warning' : analyticsHealth.error ? 'danger' : 'success'}>
              {analyticsHealth.isLoading ? 'Loading' : analyticsHealth.error ? 'Error' : 'Healthy'}
            </Badge>
          </CardHeader>
          <CardContent>
            {analyticsHealth.isLoading && <Skeleton height="100px" />}
            {analyticsHealth.error && <Alert variant="danger">Error: {analyticsHealth.error.message}</Alert>}
            {analyticsHealth.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto">
                {JSON.stringify(analyticsHealth.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Ingestion Health */}
        <Card variant="elevated">
          <CardHeader>
            <Typography variant="h3">Ingestion (8002)</Typography>
            <Badge color={ingestionHealth.isLoading ? 'warning' : ingestionHealth.error ? 'danger' : 'success'}>
              {ingestionHealth.isLoading ? 'Loading' : ingestionHealth.error ? 'Error' : 'Healthy'}
            </Badge>
          </CardHeader>
          <CardContent>
            {ingestionHealth.isLoading && <Skeleton height="100px" />}
            {ingestionHealth.error && <Alert variant="danger">Error: {ingestionHealth.error.message}</Alert>}
            {ingestionHealth.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto">
                {JSON.stringify(ingestionHealth.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Processing Health */}
        <Card variant="elevated">
          <CardHeader>
            <Typography variant="h3">Processing (8003)</Typography>
            <Badge color={processingHealth.isLoading ? 'warning' : processingHealth.error ? 'danger' : 'success'}>
              {processingHealth.isLoading ? 'Loading' : processingHealth.error ? 'Error' : 'Healthy'}
            </Badge>
          </CardHeader>
          <CardContent>
            {processingHealth.isLoading && <Skeleton height="100px" />}
            {processingHealth.error && <Alert variant="danger">Error: {processingHealth.error.message}</Alert>}
            {processingHealth.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto">
                {JSON.stringify(processingHealth.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Alert Health */}
        <Card variant="elevated">
          <CardHeader>
            <Typography variant="h3">Alert (8004)</Typography>
            <Badge color={alertHealth.isLoading ? 'warning' : alertHealth.error ? 'danger' : 'success'}>
              {alertHealth.isLoading ? 'Loading' : alertHealth.error ? 'Error' : 'Healthy'}
            </Badge>
          </CardHeader>
          <CardContent>
            {alertHealth.isLoading && <Skeleton height="100px" />}
            {alertHealth.error && <Alert variant="danger">Error: {alertHealth.error.message}</Alert>}
            {alertHealth.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto">
                {JSON.stringify(alertHealth.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderStudentTab = () => (
    <div className="space-y-4">
      <Alert variant="info">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <span>Testing with Student ID: <strong>{testStudentId}</strong> | Subject: <strong>{testSubjectId}</strong></span>
          <div className="flex gap-2">
            <input
              type="text"
              value={customStudentId}
              onChange={(e) => setCustomStudentId(e.target.value)}
              placeholder="Custom Student ID"
              className="px-2 py-1 border rounded text-sm"
            />
            <Button size="sm" onClick={() => customStudentId && setTestStudentId(customStudentId)}>
              Set
            </Button>
          </div>
        </div>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Student Analytics */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Student Analytics</Typography>
              <Badge color={studentAnalytics.isLoading ? 'warning' : studentAnalytics.error ? 'danger' : 'success'}>
                {studentAnalytics.isLoading ? 'Loading' : studentAnalytics.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/students/{testStudentId}/analytics</Typography>
          </CardHeader>
          <CardContent>
            {studentAnalytics.isLoading && <Skeleton height="200px" />}
            {studentAnalytics.error && <Alert variant="danger">Error: {studentAnalytics.error.message}</Alert>}
            {studentAnalytics.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(studentAnalytics.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Student Analytics with Filters */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Student Analytics (Filtered)</Typography>
              <Badge color={studentAnalyticsFiltered.isLoading ? 'warning' : studentAnalyticsFiltered.error ? 'danger' : 'success'}>
                {studentAnalyticsFiltered.isLoading ? 'Loading' : studentAnalyticsFiltered.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/students/{testStudentId}/analytics?min_score=70&max_score=90&limit=10</Typography>
          </CardHeader>
          <CardContent>
            {studentAnalyticsFiltered.isLoading && <Skeleton height="200px" />}
            {studentAnalyticsFiltered.error && <Alert variant="danger">Error: {studentAnalyticsFiltered.error.message}</Alert>}
            {studentAnalyticsFiltered.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(studentAnalyticsFiltered.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Student Trajectory */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Student Trajectory</Typography>
              <Badge color={studentTrajectory.isLoading ? 'warning' : studentTrajectory.error ? 'danger' : 'success'}>
                {studentTrajectory.isLoading ? 'Loading' : studentTrajectory.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/students/{testStudentId}/trajectory</Typography>
          </CardHeader>
          <CardContent>
            {studentTrajectory.isLoading && <Skeleton height="200px" />}
            {studentTrajectory.error && <Alert variant="danger">Error: {studentTrajectory.error.message}</Alert>}
            {studentTrajectory.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(studentTrajectory.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Student Trajectory by Subject */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Student Trajectory (Subject)</Typography>
              <Badge color={studentTrajectoryMath.isLoading ? 'warning' : studentTrajectoryMath.error ? 'danger' : 'success'}>
                {studentTrajectoryMath.isLoading ? 'Loading' : studentTrajectoryMath.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/students/{testStudentId}/trajectory?subject_id={testSubjectId}</Typography>
          </CardHeader>
          <CardContent>
            {studentTrajectoryMath.isLoading && <Skeleton height="200px" />}
            {studentTrajectoryMath.error && <Alert variant="danger">Error: {studentTrajectoryMath.error.message}</Alert>}
            {studentTrajectoryMath.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(studentTrajectoryMath.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Student Correlations */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Student Correlations</Typography>
              <Badge color={studentCorrelations.isLoading ? 'warning' : studentCorrelations.error ? 'danger' : 'success'}>
                {studentCorrelations.isLoading ? 'Loading' : studentCorrelations.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/students/{testStudentId}/correlations</Typography>
          </CardHeader>
          <CardContent>
            {studentCorrelations.isLoading && <Skeleton height="200px" />}
            {studentCorrelations.error && <Alert variant="danger">Error: {studentCorrelations.error.message}</Alert>}
            {studentCorrelations.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(studentCorrelations.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Student Alerts */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Student Alerts</Typography>
              <Badge color={studentAlerts.isLoading ? 'warning' : studentAlerts.error ? 'danger' : 'success'}>
                {studentAlerts.isLoading ? 'Loading' : studentAlerts.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/alerts/student/{testStudentId}</Typography>
          </CardHeader>
          <CardContent>
            {studentAlerts.isLoading && <Skeleton height="200px" />}
            {studentAlerts.error && <Alert variant="danger">Error: {studentAlerts.error.message}</Alert>}
            {studentAlerts.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(studentAlerts.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Student Alerts (Unresolved) */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Student Alerts (Unresolved)</Typography>
              <Badge color={studentAlertsUnresolved.isLoading ? 'warning' : studentAlertsUnresolved.error ? 'danger' : 'success'}>
                {studentAlertsUnresolved.isLoading ? 'Loading' : studentAlertsUnresolved.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/alerts/student/{testStudentId}?resolved=false</Typography>
          </CardHeader>
          <CardContent>
            {studentAlertsUnresolved.isLoading && <Skeleton height="200px" />}
            {studentAlertsUnresolved.error && <Alert variant="danger">Error: {studentAlertsUnresolved.error.message}</Alert>}
            {studentAlertsUnresolved.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(studentAlertsUnresolved.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Student Alert Summary */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Student Alert Summary</Typography>
              <Badge color={studentAlertSummary.isLoading ? 'warning' : studentAlertSummary.error ? 'danger' : 'success'}>
                {studentAlertSummary.isLoading ? 'Loading' : studentAlertSummary.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/students/{testStudentId}/alert</Typography>
          </CardHeader>
          <CardContent>
            {studentAlertSummary.isLoading && <Skeleton height="200px" />}
            {studentAlertSummary.error && <Alert variant="danger">Error: {studentAlertSummary.error.message}</Alert>}
            {studentAlertSummary.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(studentAlertSummary.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderClassTab = () => (
    <div className="space-y-4">
      <Alert variant="info">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <span>Testing with Class ID: <strong>{testClassId}</strong> | Risk Threshold: <strong>{testRiskThreshold}</strong></span>
          <div className="flex gap-2">
            <input
              type="text"
              value={customClassId}
              onChange={(e) => setCustomClassId(e.target.value)}
              placeholder="Custom Class ID"
              className="px-2 py-1 border rounded text-sm"
            />
            <Button size="sm" onClick={() => customClassId && setTestClassId(customClassId)}>
              Set
            </Button>
          </div>
        </div>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Class Analytics */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Class Analytics (Basic)</Typography>
              <Badge color={classAnalytics.isLoading ? 'warning' : classAnalytics.error ? 'danger' : 'success'}>
                {classAnalytics.isLoading ? 'Loading' : classAnalytics.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/classes/{testClassId}/analytics</Typography>
          </CardHeader>
          <CardContent>
            {classAnalytics.isLoading && <Skeleton height="200px" />}
            {classAnalytics.error && <Alert variant="danger">Error: {classAnalytics.error.message}</Alert>}
            {classAnalytics.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(classAnalytics.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Class Advanced Analytics */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Class Analytics (Advanced)</Typography>
              <Badge color={classAdvancedAnalytics.isLoading ? 'warning' : classAdvancedAnalytics.error ? 'danger' : 'success'}>
                {classAdvancedAnalytics.isLoading ? 'Loading' : classAdvancedAnalytics.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/classes/{testClassId}/analytics?advanced=true</Typography>
          </CardHeader>
          <CardContent>
            {classAdvancedAnalytics.isLoading && <Skeleton height="200px" />}
            {classAdvancedAnalytics.error && <Alert variant="danger">Error: {classAdvancedAnalytics.error.message}</Alert>}
            {classAdvancedAnalytics.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(classAdvancedAnalytics.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Class Trajectory */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Class Trajectory</Typography>
              <Badge color={classTrajectory.isLoading ? 'warning' : classTrajectory.error ? 'danger' : 'success'}>
                {classTrajectory.isLoading ? 'Loading' : classTrajectory.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/classes/{testClassId}/trajectory</Typography>
          </CardHeader>
          <CardContent>
            {classTrajectory.isLoading && <Skeleton height="200px" />}
            {classTrajectory.error && <Alert variant="danger">Error: {classTrajectory.error.message}</Alert>}
            {classTrajectory.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(classTrajectory.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Class Correlations */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Class Correlations</Typography>
              <Badge color={classCorrelations.isLoading ? 'warning' : classCorrelations.error ? 'danger' : 'success'}>
                {classCorrelations.isLoading ? 'Loading' : classCorrelations.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/classes/{testClassId}/correlations</Typography>
          </CardHeader>
          <CardContent>
            {classCorrelations.isLoading && <Skeleton height="200px" />}
            {classCorrelations.error && <Alert variant="danger">Error: {classCorrelations.error.message}</Alert>}
            {classCorrelations.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(classCorrelations.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Early Warning */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Early Warning System</Typography>
              <Badge color={earlyWarning.isLoading ? 'warning' : earlyWarning.error ? 'danger' : 'success'}>
                {earlyWarning.isLoading ? 'Loading' : earlyWarning.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/classes/{testClassId}/early-warning?risk_threshold={testRiskThreshold}</Typography>
          </CardHeader>
          <CardContent>
            {earlyWarning.isLoading && <Skeleton height="200px" />}
            {earlyWarning.error && <Alert variant="danger">Error: {earlyWarning.error.message}</Alert>}
            {earlyWarning.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(earlyWarning.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Class Alerts */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Class Alerts Summary</Typography>
              <Badge color={classAlerts.isLoading ? 'warning' : classAlerts.error ? 'danger' : 'success'}>
                {classAlerts.isLoading ? 'Loading' : classAlerts.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/alerts/class/{testClassId}</Typography>
          </CardHeader>
          <CardContent>
            {classAlerts.isLoading && <Skeleton height="200px" />}
            {classAlerts.error && <Alert variant="danger">Error: {classAlerts.error.message}</Alert>}
            {classAlerts.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(classAlerts.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderTeacherTab = () => (
    <div className="space-y-4">
      <Alert variant="info">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <span>Testing with Teacher ID: <strong>{testTeacherId}</strong> | Subject: <strong>{testSubjectId}</strong></span>
          <div className="flex gap-2">
            <input
              type="text"
              value={customSubjectId}
              onChange={(e) => setCustomSubjectId(e.target.value)}
              placeholder="Custom Subject ID"
              className="px-2 py-1 border rounded text-sm"
            />
            <Button size="sm" onClick={() => customSubjectId && setTestSubjectId(customSubjectId)}>
              Set
            </Button>
          </div>
        </div>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Teacher Effectiveness (Overall) */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Teacher Effectiveness (Overall)</Typography>
              <Badge color={teacherEffectivenessOverall.isLoading ? 'warning' : teacherEffectivenessOverall.error ? 'danger' : 'success'}>
                {teacherEffectivenessOverall.isLoading ? 'Loading' : teacherEffectivenessOverall.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/teachers/{testTeacherId}/effectiveness?subject_id=overall</Typography>
          </CardHeader>
          <CardContent>
            {teacherEffectivenessOverall.isLoading && <Skeleton height="200px" />}
            {teacherEffectivenessOverall.error && <Alert variant="danger">Error: {teacherEffectivenessOverall.error.message}</Alert>}
            {teacherEffectivenessOverall.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(teacherEffectivenessOverall.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Teacher Effectiveness (By Subject) */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Teacher Effectiveness ({testSubjectId})</Typography>
              <Badge color={teacherEffectivenessSubject.isLoading ? 'warning' : teacherEffectivenessSubject.error ? 'danger' : 'success'}>
                {teacherEffectivenessSubject.isLoading ? 'Loading' : teacherEffectivenessSubject.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/teachers/{testTeacherId}/effectiveness?subject_id={testSubjectId}</Typography>
          </CardHeader>
          <CardContent>
            {teacherEffectivenessSubject.isLoading && <Skeleton height="200px" />}
            {teacherEffectivenessSubject.error && <Alert variant="danger">Error: {teacherEffectivenessSubject.error.message}</Alert>}
            {teacherEffectivenessSubject.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(teacherEffectivenessSubject.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Teacher Comparison */}
        <Card variant="elevated" className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Teacher Comparison</Typography>
              <Badge color={teacherComparison.isLoading ? 'warning' : teacherComparison.error ? 'danger' : 'success'}>
                {teacherComparison.isLoading ? 'Loading' : teacherComparison.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/teachers/compare?subject_id={testSubjectId}</Typography>
          </CardHeader>
          <CardContent>
            {teacherComparison.isLoading && <Skeleton height="200px" />}
            {teacherComparison.error && <Alert variant="danger">Error: {teacherComparison.error.message}</Alert>}
            {teacherComparison.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(teacherComparison.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderAlertsTab = () => (
    <div className="space-y-4">
      <Alert variant="info">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <span>Testing Alert System</span>
          <div className="flex gap-2">
            <input
              type="text"
              value={testAlertId}
              onChange={(e) => setTestAlertId(e.target.value)}
              placeholder="Enter Alert ID"
              className="px-2 py-1 border rounded text-sm flex-1"
            />
          </div>
        </div>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Alert Thresholds */}
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Typography variant="h3">Alert Thresholds</Typography>
              <Badge color={alertThresholds.isLoading ? 'warning' : alertThresholds.error ? 'danger' : 'success'}>
                {alertThresholds.isLoading ? 'Loading' : alertThresholds.error ? 'Error' : 'Success'}
              </Badge>
            </div>
            <Typography variant="caption">GET /v1/alerts/thresholds</Typography>
          </CardHeader>
          <CardContent>
            {alertThresholds.isLoading && <Skeleton height="200px" />}
            {alertThresholds.error && <Alert variant="danger">Error: {alertThresholds.error.message}</Alert>}
            {alertThresholds.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(alertThresholds.data, null, 2)}
              </pre>
            )}
            <Spacer size="md" />
            <Button 
              onClick={handleUpdateThresholds} 
              loading={updateThresholds.isPending}
              variant="primary"
              fullWidth
            >
              Update Thresholds (Test)
            </Button>
          </CardContent>
        </Card>

        {/* Resolve Alert */}
        <Card variant="elevated">
          <CardHeader>
            <Typography variant="h3">Resolve Alert</Typography>
            <Typography variant="caption">POST /v1/alerts/{testAlertId || '{alert_id}'}/resolve</Typography>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleResolveTestAlert} 
              loading={resolveAlert.isPending}
              variant="danger"
              fullWidth
              disabled={!testAlertId}
            >
              Resolve Test Alert
            </Button>
            {resolveAlert.isError && (
              <Alert variant="danger" className="mt-4">
                Failed to resolve alert. This is expected if the alert ID doesn't exist or is already resolved.
              </Alert>
            )}
            {resolveAlert.isSuccess && (
              <Alert variant="success" className="mt-4">
                Alert resolved successfully!
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderIngestionTab = () => (
    <div className="space-y-4">
      <Alert variant="info">
        Testing Ingestion | Student: <strong>{testStudentId}</strong> | Class: <strong>{testClassId}</strong>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Custom Ingestion */}
        <Card variant="elevated">
          <CardHeader>
            <Typography variant="h3">Custom Record Ingestion</Typography>
            <Typography variant="caption">POST /v1/ingestion/record</Typography>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Student ID"
                  value={customStudentId}
                  onChange={(e) => setCustomStudentId(e.target.value)}
                  className="px-2 py-1 border rounded text-sm"
                />
                <input
                  type="text"
                  placeholder="Class ID"
                  value={customClassId}
                  onChange={(e) => setCustomClassId(e.target.value)}
                  className="px-2 py-1 border rounded text-sm"
                />
                <input
                  type="text"
                  placeholder="Subject ID"
                  value={customSubjectId}
                  onChange={(e) => setCustomSubjectId(e.target.value)}
                  className="px-2 py-1 border rounded text-sm"
                />
              </div>
              <Button 
                onClick={handleIngestCustomRecord} 
                loading={ingestRecord.isPending}
                variant="primary"
                fullWidth
                disabled={!customStudentId || !customClassId || !customSubjectId}
              >
                Ingest Custom Record
              </Button>
            </div>
            {ingestRecord.isError && (
              <Alert variant="danger" className="mt-4">
                Failed to ingest record
              </Alert>
            )}
            {ingestRecord.isSuccess && (
              <Alert variant="success" className="mt-4">
                Record ingested successfully!
              </Alert>
            )}
            {ingestRecord.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto mt-4 max-h-96">
                {JSON.stringify(ingestRecord.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Batch Ingestion */}
        <Card variant="elevated">
          <CardHeader>
            <Typography variant="h3">Batch Ingestion</Typography>
            <Typography variant="caption">POST /v1/ingestion/batch</Typography>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleIngestTestBatch} 
              loading={ingestBatch.isPending}
              variant="primary"
              fullWidth
            >
              Ingest Test Batch (2 records)
            </Button>
            {ingestBatch.isError && (
              <Alert variant="danger" className="mt-4">
                Failed to ingest batch
              </Alert>
            )}
            {ingestBatch.isSuccess && (
              <Alert variant="success" className="mt-4">
                Batch ingested successfully!
              </Alert>
            )}
            {ingestBatch.data && (
              <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto mt-4 max-h-96">
                {JSON.stringify(ingestBatch.data, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderProcessingTab = () => (
    <div className="space-y-4">
      <Alert variant="info">
        Processing Service - Compute analytics from raw data
      </Alert>

      <div className="grid grid-cols-1 gap-4">
        {/* Processing Status */}
        <Card variant="elevated">
          <CardHeader>
            <Typography variant="h3">Processing Status</Typography>
            <Typography variant="caption">GET /v1/processing/status</Typography>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => {
                fetch('http://localhost:8003/v1/processing/status', {
                  headers: {
                    'Authorization': `Bearer ${localStorage.getItem('jwt_token')}`,
                    'X-Tenant-ID': localStorage.getItem('tenant_id') || 't_001'
                  }
                })
                  .then(res => res.json())
                  .then(data => showToast({ message: JSON.stringify(data, null, 2), variant: 'info' }))
                  .catch(err => showToast({ message: 'Failed to get status', variant: 'error' }));
              }}
              variant="primary"
            >
              Get Processing Status
            </Button>
          </CardContent>
        </Card>

        {/* Run Processing */}
        <Card variant="elevated">
          <CardHeader>
            <Typography variant="h3">Run Processing</Typography>
            <Typography variant="caption">POST /v1/processing/run</Typography>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => {
                fetch('http://localhost:8003/v1/processing/run', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('jwt_token')}`,
                    'X-Tenant-ID': localStorage.getItem('tenant_id') || 't_001'
                  },
                  body: JSON.stringify({ mode: 'batch', tenant_id: localStorage.getItem('tenant_id') || 't_001' })
                })
                  .then(res => res.json())
                  .then(data => showToast({ message: `Processed ${data.records_processed} records`, variant: 'success' }))
                  .catch(err => showToast({ message: 'Failed to run processing', variant: 'error' }));
              }}
              variant="success"
            >
              Run Batch Processing
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-350 mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-linear-to-br from-primary to-secondary flex items-center justify-center">
                <span className="text-white text-sm font-bold">API</span>
              </div>
              <div>
                <Typography variant="h4" className="font-bold tracking-tight">API Test Lab</Typography>
                <Typography variant="caption" className="text-text-secondary">v1.0 · Endpoint Testing</Typography>
              </div>
            </div>
            
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="p-2!"
              leftIcon={
                theme === 'light' ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                )
              }
            />
          </div>
        </div>
      </div>

      <div className="max-w-350 mx-auto p-6">
        {/* Header */}
        <div className="mb-8 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 mb-4">
            <Badge color="primary" size="sm">API Integration Test</Badge>
            <span className="text-xs text-text-secondary">All 30+ Endpoints</span>
          </div>
          <Typography variant="h1" className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
            API Endpoint Testing
          </Typography>
          <Typography variant="body" className="text-text-secondary mt-2 max-w-2xl mx-auto md:mx-0">
            Test all backend endpoints with live data. Each tab shows real API responses from the microservices.
          </Typography>
        </div>

        {/* Tabs Navigation */}
        <TabsNav
          tabs={tabs}
          active={activeTab}
          onChange={(id) => setActiveTab(id as TabId)}
        />

        <Spacer size="lg" />

        {/* Tab Content */}
        {activeTab === 'health' && renderHealthStatus()}
        {activeTab === 'student' && renderStudentTab()}
        {activeTab === 'class' && renderClassTab()}
        {activeTab === 'teacher' && renderTeacherTab()}
        {activeTab === 'alerts' && renderAlertsTab()}
        {activeTab === 'ingestion' && renderIngestionTab()}
        {activeTab === 'processing' && renderProcessingTab()}
      </div>
    </div>
  );
};

export default APITestPage;