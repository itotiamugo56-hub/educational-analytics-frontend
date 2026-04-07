import { useState } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Alert } from '../../../../components/ui/primitives/Alert';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Input } from '../../../../components/ui/primitives/Input';
import { useToast } from '../../../../components/ui/overlays/ToastProvider';
import { 
  CloudIcon, 
  LinkIcon, 
  DocumentDuplicateIcon,
  ArrowPathIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

export const BatchImport = () => {
  const [connectionType, setConnectionType] = useState<'google' | 'api' | 'copy'>('google');
  const [googleSheetUrl, setGoogleSheetUrl] = useState('');
  const [apiEndpoint, setApiEndpoint] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const { showToast } = useToast();

  const handleGoogleConnect = async () => {
    setIsConnecting(true);
    // Simulate connection
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsConnecting(false);
    setIsConnected(true);
    showToast({ message: 'Google Sheets connected successfully!', variant: 'success' });
  };

  const handleAPIConnect = async () => {
    setIsConnecting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsConnecting(false);
    setIsConnected(true);
    showToast({ message: 'API endpoint connected successfully!', variant: 'success' });
  };

  const handleCopyPaste = () => {
    showToast({ message: 'Paste your data in the text area below', variant: 'info' });
  };

  return (
    <div className="space-y-6">
      {/* Connection Type Selector */}
      <div className="flex gap-2">
        <button
          onClick={() => setConnectionType('google')}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
            connectionType === 'google'
              ? 'bg-primary text-white'
              : 'bg-surface-1 hover:bg-surface-2'
          }`}
        >
          <CloudIcon className="w-4 h-4" />
          Google Sheets
        </button>
        <button
          onClick={() => setConnectionType('api')}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
            connectionType === 'api'
              ? 'bg-primary text-white'
              : 'bg-surface-1 hover:bg-surface-2'
          }`}
        >
          <LinkIcon className="w-4 h-4" />
          API Endpoint
        </button>
        <button
          onClick={() => setConnectionType('copy')}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
            connectionType === 'copy'
              ? 'bg-primary text-white'
              : 'bg-surface-1 hover:bg-surface-2'
          }`}
        >
          <DocumentDuplicateIcon className="w-4 h-4" />
          Copy & Paste
        </button>
      </div>

      {/* Google Sheets Connection */}
      {connectionType === 'google' && (
        <Card variant="elevated" className="p-6">
          <h3 className="text-lg font-semibold mb-4">Connect Google Sheets</h3>
          
          <div className="space-y-4">
            <Alert variant="info">
              <strong>How it works:</strong>
              <p className="text-sm mt-1">
                Share your Google Sheet link, and we'll automatically sync data daily.
                Make sure your sheet has column headers in the first row.
              </p>
            </Alert>
            
            <Input
              label="Google Sheet URL"
              placeholder="https://docs.google.com/spreadsheets/d/..."
              value={googleSheetUrl}
              onChange={(e) => setGoogleSheetUrl(e.target.value)}
            />
            
            <div className="flex gap-3">
              <Button
                variant="primary"
                onClick={handleGoogleConnect}
                loading={isConnecting}
                disabled={!googleSheetUrl || isConnecting}
              >
                Connect Sheet
              </Button>
              <Button variant="secondary">
                <DocumentDuplicateIcon className="w-4 h-4 mr-2" />
                Get Template
              </Button>
            </div>
            
            {isConnected && (
              <Alert variant="success">
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="w-5 h-5" />
                  Connected! Daily sync scheduled for 2 AM.
                </div>
              </Alert>
            )}
          </div>
        </Card>
      )}

      {/* API Endpoint Connection */}
      {connectionType === 'api' && (
        <Card variant="elevated" className="p-6">
          <h3 className="text-lg font-semibold mb-4">Connect API Endpoint</h3>
          
          <div className="space-y-4">
            <Alert variant="info">
              <strong>For technical teams:</strong>
              <p className="text-sm mt-1">
                Connect to your school's existing system via REST API.
                We support JSON and XML formats.
              </p>
            </Alert>
            
            <Input
              label="API Endpoint URL"
              placeholder="https://api.yourschool.com/students"
              value={apiEndpoint}
              onChange={(e) => setApiEndpoint(e.target.value)}
            />
            
            <Input
              label="API Key (Optional)"
              type="password"
              placeholder="Enter your API key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            
            <div className="flex gap-3">
              <Button
                variant="primary"
                onClick={handleAPIConnect}
                loading={isConnecting}
                disabled={!apiEndpoint || isConnecting}
              >
                Test & Connect
              </Button>
              <Button variant="secondary">
                View Documentation
              </Button>
            </div>
            
            {isConnected && (
              <Alert variant="success">
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="w-5 h-5" />
                  API connected! Syncing every 6 hours.
                </div>
              </Alert>
            )}
          </div>
        </Card>
      )}

      {/* Copy & Paste */}
      {connectionType === 'copy' && (
        <Card variant="elevated" className="p-6">
          <h3 className="text-lg font-semibold mb-4">Copy & Paste Data</h3>
          
          <div className="space-y-4">
            <Alert variant="info">
              <strong>Quick import:</strong>
              <p className="text-sm mt-1">
                Copy from Excel, Google Sheets, or any spreadsheet and paste below.
                We'll automatically detect the format.
              </p>
            </Alert>
            
            <textarea
              className="w-full h-64 p-3 border rounded-lg bg-surface-1 font-mono text-sm"
              placeholder="Paste your data here...
Example:
Student Name,Class,Subject,Score
Emma Thompson,Grade 5A,Mathematics,85
Liam Chen,Grade 5A,Science,72
..."
            />
            
            <div className="flex gap-3">
              <Button variant="primary" onClick={handleCopyPaste}>
                Preview & Import
              </Button>
              <Button variant="secondary">
                <DocumentDuplicateIcon className="w-4 h-4 mr-2" />
                Download Template
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Active Connections */}
      <Card variant="elevated">
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <ArrowPathIcon className="w-5 h-5 text-primary" />
            Active Connections
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-surface-1 rounded-lg">
              <div className="flex items-center gap-3">
                <CloudIcon className="w-5 h-5 text-success" />
                <div>
                  <div className="font-medium">Student Information System</div>
                  <div className="text-xs text-text-secondary">Last synced: 2 hours ago</div>
                </div>
              </div>
              <Badge color="success" size="sm">Active</Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-surface-1 rounded-lg opacity-50">
              <div className="flex items-center gap-3">
                <LinkIcon className="w-5 h-5" />
                <div>
                  <div className="font-medium">Assessment Platform</div>
                  <div className="text-xs text-text-secondary">Not connected</div>
                </div>
              </div>
              <Button size="sm" variant="secondary">Connect</Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};