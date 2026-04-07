// src/pages/APIDebugPage.tsx
import { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent } from '../components/ui/primitives/Card';
import { Button } from '../components/ui/primitives/Button';
import { Typography } from '../components/ui/primitives/Typography';
import { Divider } from '../components/ui/primitives/Divider';
import { Alert } from '../components/ui/primitives/Alert';
import { useToast } from '../components/ui/overlays/ToastProvider';

interface TestResult {
  loading?: boolean;
  status?: number;
  statusText?: string;
  contentType?: string | null;
  body?: string;
  isJson?: boolean;
  error?: string;
}

interface ResultsMap {
  [key: string]: TestResult;
}

export const APIDebugPage = () => {
  const [results, setResults] = useState<ResultsMap>({});
  const [loading, setLoading] = useState(false);
  const [jwtToken, setJwtToken] = useState<string>('');
  const [tenantId, setTenantId] = useState<string>('');
  const { showToast } = useToast();

  useEffect(() => {
    const token = localStorage.getItem('jwt_token');
    const tenant = localStorage.getItem('tenant_id');
    if (token) setJwtToken(token);
    if (tenant) setTenantId(tenant);
  }, []);

  const testEndpoint = async (url: string, name: string, includeAuth: boolean = true, customHeaders?: Record<string, string>) => {
    setLoading(true);
    setResults((prev: ResultsMap) => ({ ...prev, [name]: { loading: true } }));
    
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...customHeaders,
      };
      
      if (includeAuth && jwtToken && !customHeaders?.Authorization) {
        headers['Authorization'] = `Bearer ${jwtToken}`;
      }
      
      if (includeAuth && tenantId && !customHeaders?.['X-Tenant-ID']) {
        headers['X-Tenant-ID'] = tenantId;
      }
      
      console.log(`Testing ${url}`);
      console.log('Headers:', headers);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(url, { 
        headers,
        signal: controller.signal,
        mode: 'cors',
      });
      
      clearTimeout(timeoutId);
      
      const contentType = response.headers.get('content-type');
      const text = await response.text();
      
      setResults((prev: ResultsMap) => ({
        ...prev,
        [name]: {
          status: response.status,
          statusText: response.statusText,
          contentType,
          body: text.substring(0, 500),
          isJson: contentType?.includes('application/json'),
        }
      }));
      
      if (response.ok) {
        showToast({ message: `${name} succeeded!`, variant: 'success' });
      } else {
        showToast({ message: `${name} returned status ${response.status}`, variant: 'warning' });
      }
    } catch (error: unknown) {
      let errorMessage = 'Unknown error';
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = 'Request timeout (10 seconds)';
        } else {
          errorMessage = error.message;
        }
      }
      setResults((prev: ResultsMap) => ({
        ...prev,
        [name]: {
          error: errorMessage,
        }
      }));
      showToast({ message: `${name} failed: ${errorMessage}`, variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const testEndpointWithBody = async (url: string, name: string, includeAuth: boolean = true, body?: any) => {
    setLoading(true);
    setResults((prev: ResultsMap) => ({ ...prev, [name]: { loading: true } }));
    
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (includeAuth && jwtToken) {
        headers['Authorization'] = `Bearer ${jwtToken}`;
      }
      
      if (includeAuth && tenantId) {
        headers['X-Tenant-ID'] = tenantId;
      }
      
      console.log(`Testing ${url}`);
      console.log('Headers:', headers);
      console.log('Body:', body);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(url, { 
        headers,
        method: 'POST',
        body: JSON.stringify(body),
        signal: controller.signal,
        mode: 'cors',
      });
      
      clearTimeout(timeoutId);
      
      const contentType = response.headers.get('content-type');
      const text = await response.text();
      
      setResults((prev: ResultsMap) => ({
        ...prev,
        [name]: {
          status: response.status,
          statusText: response.statusText,
          contentType,
          body: text.substring(0, 500),
          isJson: contentType?.includes('application/json'),
        }
      }));
      
      if (response.ok) {
        showToast({ message: `${name} succeeded!`, variant: 'success' });
      } else {
        showToast({ message: `${name} returned status ${response.status}`, variant: 'warning' });
      }
    } catch (error: unknown) {
      let errorMessage = 'Unknown error';
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = 'Request timeout (10 seconds)';
        } else {
          errorMessage = error.message;
        }
      }
      setResults((prev: ResultsMap) => ({
        ...prev,
        [name]: {
          error: errorMessage,
        }
      }));
      showToast({ message: `${name} failed: ${errorMessage}`, variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Test all student endpoints
  const testStudentEndpoints = async () => {
    const endpoints = [
      { name: 'Student Analytics (s_101)', url: 'http://localhost:8000/v1/analytics/student/s_101' },
      { name: 'Student Analytics with Filters', url: 'http://localhost:8000/v1/analytics/student/s_101?min_score=70&max_score=90&limit=10' },
      { name: 'Student Trajectory', url: 'http://localhost:8000/v1/analytics/student/s_101/trajectory' },
      { name: 'Student Trajectory (Math)', url: 'http://localhost:8000/v1/analytics/student/s_101/trajectory?subject_id=sub_01' },
      { name: 'Student Correlations', url: 'http://localhost:8000/v1/analytics/student/s_101/correlations' },
      { name: 'Student Alert Summary', url: 'http://localhost:8000/v1/analytics/student/s_101/alert' },
    ];
    
    for (const endpoint of endpoints) {
      await testEndpoint(endpoint.url, endpoint.name, true);
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  };

  // Test all class endpoints
  const testClassEndpoints = async () => {
    const endpoints = [
      { name: 'Class Analytics (c_001)', url: 'http://localhost:8000/v1/analytics/class/c_001' },
      { name: 'Class Advanced Analytics', url: 'http://localhost:8000/v1/analytics/class/c_001?advanced=true' },
      { name: 'Class Trajectory', url: 'http://localhost:8000/v1/analytics/class/c_001/trajectory' },
      { name: 'Class Correlations', url: 'http://localhost:8000/v1/analytics/class/c_001/correlations' },
      { name: 'Early Warning (Risk Threshold 0.4)', url: 'http://localhost:8000/v1/analytics/class/c_001/early-warning?risk_threshold=0.4' },
    ];
    
    for (const endpoint of endpoints) {
      await testEndpoint(endpoint.url, endpoint.name, true);
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  };

  // Test all teacher endpoints
  const testTeacherEndpoints = async () => {
    const endpoints = [
      { name: 'Teacher Effectiveness (Overall)', url: 'http://localhost:8000/v1/analytics/teacher/teacher_001/effectiveness?subject_id=overall' },
      { name: 'Teacher Effectiveness (Math)', url: 'http://localhost:8000/v1/analytics/teacher/teacher_001/effectiveness?subject_id=sub_01' },
      { name: 'Teacher Comparison', url: 'http://localhost:8000/v1/analytics/teachers/compare?subject_id=overall' },
    ];
    
    for (const endpoint of endpoints) {
      await testEndpoint(endpoint.url, endpoint.name, true);
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  };

  // Test all ingestion endpoints
  const testIngestionEndpoints = async () => {
    const endpoints = [
      { name: 'Ingestion Health', url: 'http://localhost:8002/health' },
      { name: 'Single Record Ingestion', url: 'http://localhost:8000/v1/ingestion/record', method: 'POST', body: {
          tenant_id: 't_001',
          student_id: 'debug_test_student',
          class_id: 'debug_class',
          subject_id: 'debug_subject',
          exam_id: 'debug_exam',
          score: 85,
          attendance_count: 1,
          timestamp: Math.floor(Date.now() / 1000)
        } 
      },
      { name: 'Batch Ingestion', url: 'http://localhost:8000/v1/ingestion/batch', method: 'POST', body: {
          records: [
            { tenant_id: 't_001', student_id: 'debug_batch_1', class_id: 'debug_class', subject_id: 'debug_subject', exam_id: 'debug_exam', score: 82, attendance_count: 1, timestamp: Math.floor(Date.now() / 1000) },
            { tenant_id: 't_001', student_id: 'debug_batch_2', class_id: 'debug_class', subject_id: 'debug_subject', exam_id: 'debug_exam', score: 78, attendance_count: 1, timestamp: Math.floor(Date.now() / 1000) }
          ]
        }
      },
    ];
    
    for (const endpoint of endpoints) {
      if (endpoint.method === 'POST') {
        await testEndpointWithBody(endpoint.url, endpoint.name, true, endpoint.body);
      } else {
        await testEndpoint(endpoint.url, endpoint.name, false);
      }
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  };

  // Test all alert endpoints
  const testAlertEndpoints = async () => {
    const endpoints = [
      { name: 'Alert Service Health', url: 'http://localhost:8004/v1/health' },
      { name: 'Student Alerts (prod_test_high)', url: 'http://localhost:8004/v1/alerts/student/prod_test_high' },
      { name: 'Student Alerts (Unresolved Only)', url: 'http://localhost:8004/v1/alerts/student/prod_test_high?resolved=false' },
      { name: 'Class Alert Summary', url: 'http://localhost:8004/v1/alerts/class/c_001' },
      { name: 'Alert Thresholds', url: 'http://localhost:8004/v1/alerts/thresholds' },
    ];
    
    for (const endpoint of endpoints) {
      await testEndpoint(endpoint.url, endpoint.name, true);
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  };

  // Test all processing endpoints
  const testProcessingEndpoints = async () => {
    const endpoints = [
      { name: 'Processing Service Health', url: 'http://localhost:8003/v1/health' },
      { name: 'Processing Status', url: 'http://localhost:8003/v1/processing/status' },
      { name: 'Run Processing', url: 'http://localhost:8003/v1/processing/run', method: 'POST', body: { mode: 'batch', tenant_id: 't_001' } },
    ];
    
    for (const endpoint of endpoints) {
      if (endpoint.method === 'POST') {
        await testEndpointWithBody(endpoint.url, endpoint.name, true, endpoint.body);
      } else {
        await testEndpoint(endpoint.url, endpoint.name, true);
      }
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-350 mx-auto">
        <Typography variant="h1" className="mb-6">API Debug Tool</Typography>
        
        {(!jwtToken || !tenantId) && (
          <Alert variant="warning" className="mb-6">
            <strong>No credentials found!</strong> Please go to <a href="/api-setup" className="text-primary underline">API Setup</a> to load the test JWT token.
          </Alert>
        )}
        
        {jwtToken && tenantId && (
          <Alert variant="success" className="mb-6">
            <strong>Credentials loaded:</strong> JWT Token: {jwtToken.substring(0, 30)}... | Tenant ID: {tenantId}
          </Alert>
        )}

        {/* Service Health Checks */}
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <Typography variant="h3">🏥 Service Health Checks</Typography>
            <Typography variant="caption" className="text-text-secondary">Verify all backend services are running</Typography>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <Button variant="primary" onClick={() => testEndpoint('http://localhost:8000/v1/health', 'API Gateway Health', false)} fullWidth>
                Gateway (8000)
              </Button>
              <Button variant="primary" onClick={() => testEndpoint('http://localhost:8001/v1/health', 'Analytics Health', false)} fullWidth>
                Analytics (8001)
              </Button>
              <Button variant="secondary" onClick={() => testEndpoint('http://localhost:8002/health', 'Ingestion Health', false)} fullWidth>
                Ingestion (8002)
              </Button>
              <Button variant="secondary" onClick={() => testEndpoint('http://localhost:8003/v1/health', 'Processing Health', false)} fullWidth>
                Processing (8003)
              </Button>
              <Button variant="secondary" onClick={() => testEndpoint('http://localhost:8004/v1/health', 'Alert Health', false)} fullWidth>
                Alert (8004)
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Student Analytics */}
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <Typography variant="h3">👨‍🎓 Student Analytics</Typography>
            <Typography variant="caption" className="text-text-secondary">Student performance and trajectory endpoints</Typography>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/student/s_101', 'Student Analytics', true)} disabled={!jwtToken}>
                  Student Analytics
                </Button>
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/student/s_101?min_score=70&max_score=90&limit=10', 'Student Analytics (Filtered)', true)} disabled={!jwtToken}>
                  Filtered Analytics
                </Button>
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/student/s_101/trajectory', 'Student Trajectory', true)} disabled={!jwtToken}>
                  Trajectory
                </Button>
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/student/s_101/trajectory?subject_id=sub_01', 'Trajectory (Math)', true)} disabled={!jwtToken}>
                  Trajectory by Subject
                </Button>
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/student/s_101/correlations', 'Subject Correlations', true)} disabled={!jwtToken}>
                  Correlations
                </Button>
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/student/s_101/alert', 'Student Alert', true)} disabled={!jwtToken}>
                  Alert Summary
                </Button>
              </div>
              <Divider />
              <Button variant="secondary" onClick={testStudentEndpoints} fullWidth disabled={!jwtToken || loading} loading={loading}>
                Test All Student Endpoints
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Class Analytics */}
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <Typography variant="h3">🏫 Class Analytics</Typography>
            <Typography variant="caption" className="text-text-secondary">Class performance, clustering, and early warning</Typography>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/class/c_001', 'Class Analytics', true)} disabled={!jwtToken}>
                  Basic Analytics
                </Button>
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/class/c_001?advanced=true', 'Advanced Analytics', true)} disabled={!jwtToken}>
                  Advanced (Clustering)
                </Button>
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/class/c_001/trajectory', 'Class Trajectory', true)} disabled={!jwtToken}>
                  Class Trajectory
                </Button>
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/class/c_001/correlations', 'Subject Correlations', true)} disabled={!jwtToken}>
                  Correlations
                </Button>
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/class/c_001/early-warning?risk_threshold=0.4', 'Early Warning', true)} disabled={!jwtToken}>
                  Early Warning
                </Button>
              </div>
              <Divider />
              <Button variant="secondary" onClick={testClassEndpoints} fullWidth disabled={!jwtToken || loading} loading={loading}>
                Test All Class Endpoints
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Teacher Analytics */}
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <Typography variant="h3">👨‍🏫 Teacher Analytics</Typography>
            <Typography variant="caption" className="text-text-secondary">Teacher effectiveness and comparison</Typography>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/teacher/teacher_001/effectiveness?subject_id=overall', 'Teacher Effectiveness (Overall)', true)} disabled={!jwtToken}>
                  Effectiveness (Overall)
                </Button>
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/teacher/teacher_001/effectiveness?subject_id=sub_01', 'Teacher Effectiveness (Math)', true)} disabled={!jwtToken}>
                  Effectiveness (Math)
                </Button>
                <Button variant="success" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/teachers/compare?subject_id=overall', 'Teacher Comparison', true)} disabled={!jwtToken}>
                  Compare Teachers
                </Button>
              </div>
              <Divider />
              <Button variant="secondary" onClick={testTeacherEndpoints} fullWidth disabled={!jwtToken || loading} loading={loading}>
                Test All Teacher Endpoints
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Alert Service */}
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <Typography variant="h3">⚠️ Alert Service</Typography>
            <Typography variant="caption" className="text-text-secondary">Risk, excellence, and anomaly alerts</Typography>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Button variant="primary" onClick={() => testEndpoint('http://localhost:8004/v1/alerts/student/prod_test_high', 'Student Alerts', true)} disabled={!jwtToken}>
                  Student Alerts
                </Button>
                <Button variant="primary" onClick={() => testEndpoint('http://localhost:8004/v1/alerts/student/prod_test_high?resolved=false', 'Unresolved Alerts', true)} disabled={!jwtToken}>
                  Unresolved Alerts
                </Button>
                <Button variant="primary" onClick={() => testEndpoint('http://localhost:8004/v1/alerts/class/c_001', 'Class Alert Summary', true)} disabled={!jwtToken}>
                  Class Alerts
                </Button>
                <Button variant="primary" onClick={() => testEndpoint('http://localhost:8004/v1/alerts/thresholds', 'Alert Thresholds', true)} disabled={!jwtToken}>
                  Thresholds
                </Button>
              </div>
              <Divider />
              <Button variant="secondary" onClick={testAlertEndpoints} fullWidth disabled={!jwtToken || loading} loading={loading}>
                Test All Alert Endpoints
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Ingestion & Processing */}
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <Typography variant="h3">📥 Data Ingestion & Processing</Typography>
            <Typography variant="caption" className="text-text-secondary">Import data and compute analytics</Typography>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Button variant="primary" onClick={() => testEndpoint('http://localhost:8002/health', 'Ingestion Health', false)}>
                  Ingestion Health
                </Button>
                <Button variant="primary" onClick={() => testEndpoint('http://localhost:8003/v1/health', 'Processing Health', false)}>
                  Processing Health
                </Button>
                <Button variant="primary" onClick={() => testEndpointWithBody('http://localhost:8000/v1/ingestion/record', 'Single Ingestion', true, {
                  tenant_id: 't_001',
                  student_id: 'debug_test_' + Date.now(),
                  class_id: 'debug_class',
                  subject_id: 'debug_subject',
                  exam_id: 'debug_exam',
                  score: 85,
                  attendance_count: 1,
                  timestamp: Math.floor(Date.now() / 1000)
                })} disabled={!jwtToken}>
                  Test Single Ingestion
                </Button>
                <Button variant="primary" onClick={() => testEndpointWithBody('http://localhost:8000/v1/ingestion/batch', 'Batch Ingestion', true, {
                  records: [
                    { tenant_id: 't_001', student_id: 'debug_batch_a', class_id: 'debug_class', subject_id: 'debug_subject', exam_id: 'debug_exam', score: 82, attendance_count: 1, timestamp: Math.floor(Date.now() / 1000) },
                    { tenant_id: 't_001', student_id: 'debug_batch_b', class_id: 'debug_class', subject_id: 'debug_subject', exam_id: 'debug_exam', score: 78, attendance_count: 1, timestamp: Math.floor(Date.now() / 1000) }
                  ]
                })} disabled={!jwtToken}>
                  Test Batch Ingestion
                </Button>
                <Button variant="secondary" onClick={() => testEndpointWithBody('http://localhost:8003/v1/processing/run', 'Run Processing', true, { mode: 'batch', tenant_id: 't_001' })} disabled={!jwtToken}>
                  Run Processing
                </Button>
                <Button variant="secondary" onClick={() => testEndpoint('http://localhost:8003/v1/processing/status', 'Processing Status', true)} disabled={!jwtToken}>
                  Processing Status
                </Button>
              </div>
              <Divider />
              <Button variant="secondary" onClick={testIngestionEndpoints} fullWidth disabled={!jwtToken || loading} loading={loading}>
                Test All Ingestion Endpoints
              </Button>
              <Button variant="secondary" onClick={testProcessingEndpoints} fullWidth disabled={!jwtToken || loading} loading={loading} className="mt-2">
                Test All Processing Endpoints
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Security Edge Cases */}
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <Typography variant="h3">🔒 Security Edge Cases</Typography>
            <Typography variant="caption" className="text-text-secondary">Authentication and authorization tests</Typography>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button variant="danger" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/student/s_101', 'Missing Auth (should 401)', false)}>
                Missing Authorization
              </Button>
              <Button variant="danger" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/student/s_101', 'Wrong Tenant (should 403)', true, { 'X-Tenant-ID': 't_999' })} disabled={!jwtToken}>
                Wrong Tenant
              </Button>
              <Button variant="danger" onClick={() => {
                const fakeToken = 'invalid.token.here';
                testEndpoint('http://localhost:8000/v1/analytics/student/s_101', 'Invalid Token (should 401)', true, {
                  'Authorization': `Bearer ${fakeToken}`,
                  'X-Tenant-ID': tenantId,
                  'Content-Type': 'application/json'
                });
              }} disabled={!jwtToken}>
                Invalid Token
              </Button>
              <Button variant="danger" onClick={() => testEndpoint('http://localhost:8000/v1/analytics/student/s_101', 'Missing Tenant Header (should 401)', false)} disabled={!jwtToken}>
                Missing Tenant Header
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Test Results */}
        {Object.entries(results).map(([name, result]: [string, TestResult]) => (
          <Card key={name} variant="elevated" className="mb-4">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Typography variant="h3">{name}</Typography>
                {result.status && (
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    result.status >= 200 && result.status < 300 ? 'bg-success/20 text-success' :
                    result.status >= 400 && result.status < 500 ? 'bg-warning/20 text-warning' :
                    result.status >= 500 ? 'bg-danger/20 text-danger' :
                    'bg-neutral/20 text-text-secondary'
                  }`}>
                    {result.status} {result.statusText}
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {result.loading && <Typography variant="body">Loading...</Typography>}
              {result.error && (
                <Alert variant="danger">
                  <strong>Error:</strong> {result.error}
                </Alert>
              )}
              {result.status && (
                <div className="space-y-2">
                  <Typography variant="label">Content-Type: {result.contentType || 'Not specified'}</Typography>
                  {result.isJson && result.body && (
                    <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-64">
                      {(() => {
                        try {
                          const parsed = JSON.parse(result.body);
                          return JSON.stringify(parsed, null, 2);
                        } catch {
                          return result.body;
                        }
                      })()}
                    </pre>
                  )}
                  {!result.isJson && result.body && (
                    <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-64 whitespace-pre-wrap">
                      {result.body}
                    </pre>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};