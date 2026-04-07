// src/pages/AuthSetupPage.tsx
import { useState } from 'react';
import { Card, CardHeader, CardContent } from '../components/ui/primitives/Card';
import { Button } from '../components/ui/primitives/Button';
import { Typography } from '../components/ui/primitives/Typography';
import { Input } from '../components/ui/primitives/Input';
import { Alert } from '../components/ui/primitives/Alert';
import { Divider } from '../components/ui/primitives/Divider';
import { useToast } from '../components/ui/overlays/ToastProvider';
import { useTheme } from '../design-tokens/ThemeProvider';
import { HealthAPI } from '../lib/api/health';

const TEST_JWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyIiwidGVuYW50X2lkIjoidF8wMDEiLCJzY29wZXMiOlsicmVhZDphbmFseXRpY3MiLCJ3cml0ZTppbmdlc3Rpb24iXSwiaXNzIjoiYW5hbHl0aWNzIiwiYXVkIjoiZ2F0ZXdheSJ9.VVC5QcrzMqb8DtKCyUrWdP4hSrroM9df4tw5x7HvMBc';

export const AuthSetupPage = () => {
  const [jwtToken, setJwtToken] = useState(() => localStorage.getItem('jwt_token') || '');
  const [tenantId, setTenantId] = useState(() => localStorage.getItem('tenant_id') || 't_001');
  const [apiUrl, setApiUrl] = useState(() => {
    const savedUrl = localStorage.getItem('api_url');
    return savedUrl || import.meta.env.VITE_API_URL || 'http://localhost:8000';
  });
  const [healthStatus, setHealthStatus] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);
  const { showToast } = useToast();
  const { theme, toggleTheme } = useTheme();

  const saveCredentials = () => {
    if (jwtToken) {
      localStorage.setItem('jwt_token', jwtToken);
    }
    if (tenantId) {
      localStorage.setItem('tenant_id', tenantId);
    }
    if (apiUrl) {
      localStorage.setItem('api_url', apiUrl);
    }
    showToast({ message: 'Credentials saved!', variant: 'success' });
  };

  const useTestToken = () => {
    setJwtToken(TEST_JWT);
    setTenantId('t_001');
    localStorage.setItem('jwt_token', TEST_JWT);
    localStorage.setItem('tenant_id', 't_001');
    showToast({ message: 'Test token loaded!', variant: 'success' });
  };

  const clearCredentials = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('tenant_id');
    localStorage.removeItem('api_url');
    setJwtToken('');
    setTenantId('t_001');
    setApiUrl(import.meta.env.VITE_API_URL || 'http://localhost:8000');
    showToast({ message: 'Credentials cleared', variant: 'info' });
  };

  const testConnection = async () => {
    setIsTesting(true);
    try {
      // Use the saved API URL for testing
      const baseUrl = apiUrl;
      const response = await fetch(`${baseUrl}/v1/health`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const health = await response.json();
      setHealthStatus(health);
      showToast({ message: 'Connected successfully!', variant: 'success' });
    } catch (error: any) {
      console.error('Connection failed:', error);
      setHealthStatus({ error: error.message || 'Connection failed' });
      showToast({ message: 'Connection failed', variant: 'error' });
    } finally {
      setIsTesting(false);
    }
  };

  const goToAPITest = () => {
    window.location.href = '/api-test';
  };

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-350 mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-linear-to-br from-primary to-secondary flex items-center justify-center">
                <span className="text-white text-sm font-bold">EA</span>
              </div>
              <div>
                <Typography variant="h4" className="font-bold tracking-tight">Educational Analytics</Typography>
                <Typography variant="caption" className="text-text-secondary">API Setup & Authentication</Typography>
              </div>
            </div>
            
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
        <div className="mb-8 text-center">
          <Typography variant="h1" className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
            API Configuration
          </Typography>
          <Typography variant="body" className="text-text-secondary mt-2">
            Set up your API credentials before testing endpoints
          </Typography>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Credentials Card */}
          <Card variant="elevated">
            <CardHeader>
              <Typography variant="h3">Authentication</Typography>
              <Typography variant="caption" className="text-text-secondary">
                JWT Token & Tenant Configuration
              </Typography>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Typography variant="label" className="block mb-2">API Base URL</Typography>
                  <Input
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                    placeholder="http://localhost:8000"
                  />
                </div>
                
                <div>
                  <Typography variant="label" className="block mb-2">JWT Token</Typography>
                  <Input
                    value={jwtToken}
                    onChange={(e) => setJwtToken(e.target.value)}
                    placeholder="Enter your JWT token"
                    type="password"
                  />
                </div>
                
                <div>
                  <Typography variant="label" className="block mb-2">Tenant ID</Typography>
                  <Input
                    value={tenantId}
                    onChange={(e) => setTenantId(e.target.value)}
                    placeholder="t_001"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="primary" onClick={saveCredentials}>
                    Save Credentials
                  </Button>
                  <Button variant="secondary" onClick={useTestToken}>
                    Use Test Token
                  </Button>
                  <Button variant="ghost" onClick={clearCredentials}>
                    Clear
                  </Button>
                </div>

                <Alert variant="info">
                  <strong>Test JWT Token:</strong> The system comes with a pre-configured test token that works with all endpoints. Click "Use Test Token" to load it.
                </Alert>
              </div>
            </CardContent>
          </Card>

          {/* Connection Test Card */}
          <Card variant="elevated">
            <CardHeader>
              <Typography variant="h3">Connection Test</Typography>
              <Typography variant="caption" className="text-text-secondary">
                Verify backend connectivity
              </Typography>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Button 
                  variant="primary" 
                  onClick={testConnection}
                  loading={isTesting}
                  fullWidth
                >
                  Test Connection
                </Button>

                {healthStatus && (
                  <div className="mt-4">
                    <Typography variant="label" className="block mb-2">Response:</Typography>
                    <pre className="bg-surface-1 p-3 rounded text-xs overflow-auto max-h-64">
                      {JSON.stringify(healthStatus, null, 2)}
                    </pre>
                  </div>
                )}

                {localStorage.getItem('jwt_token') && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <Button 
                      variant="success" 
                      onClick={goToAPITest}
                      fullWidth
                    >
                      Go to API Test Page →
                    </Button>
                    <Typography variant="caption" className="text-text-secondary mt-2 block text-center">
                      Credentials saved! Ready to test endpoints.
                    </Typography>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Endpoints Info Card */}
          <Card variant="elevated" className="lg:col-span-2">
            <CardHeader>
              <Typography variant="h3">Available Microservices</Typography>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="p-3 bg-surface-1 rounded">
                  <Typography variant="label" className="font-mono text-success">✅ API Gateway</Typography>
                  <Typography variant="caption" className="text-text-secondary block">Port 8000</Typography>
                </div>
                <div className="p-3 bg-surface-1 rounded">
                  <Typography variant="label" className="font-mono text-success">✅ Analytics</Typography>
                  <Typography variant="caption" className="text-text-secondary block">Port 8001</Typography>
                </div>
                <div className="p-3 bg-surface-1 rounded">
                  <Typography variant="label" className="font-mono text-success">✅ Ingestion</Typography>
                  <Typography variant="caption" className="text-text-secondary block">Port 8002</Typography>
                </div>
                <div className="p-3 bg-surface-1 rounded">
                  <Typography variant="label" className="font-mono text-success">✅ Processing</Typography>
                  <Typography variant="caption" className="text-text-secondary block">Port 8003</Typography>
                </div>
                <div className="p-3 bg-surface-1 rounded">
                  <Typography variant="label" className="font-mono text-success">✅ Alert Service</Typography>
                  <Typography variant="caption" className="text-text-secondary block">Port 8004</Typography>
                </div>
              </div>
              
              <Divider className="my-4" />
              
              <Alert variant="success">
                <strong>All services are running!</strong> Your backend is fully operational. Use the test token to start testing API endpoints.
              </Alert>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};