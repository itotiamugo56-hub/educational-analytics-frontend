import { useState } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Alert } from '../../../../components/ui/primitives/Alert';
import { ProgressBar } from '../../../../components/ui/primitives/ProgressBar';
import { 
  DocumentArrowUpIcon,
  ArrowPathIcon,
  TrashIcon,
  CloudArrowDownIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

export const DataManagement = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    // Simulate upload progress
    for (let i = 0; i <= 100; i += 20) {
      await new Promise(resolve => setTimeout(resolve, 500));
      setUploadProgress(i);
    }
    setIsUploading(false);
    setUploadProgress(0);
  };

  const handleExportData = async () => {
    setIsExporting(true);
    // Simulate export
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsExporting(false);
  };

  return (
    <div className="space-y-6">
      {/* Import Data */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <DocumentArrowUpIcon className="w-6 h-6 text-primary" />
            Import Data
          </h2>
          
          <div className="space-y-4">
            <Alert variant="info">
              <strong>Supported formats:</strong> CSV, Excel, JSON. Maximum file size: 50MB.
              First row should contain column headers.
            </Alert>
            
            <label className="block">
              <input
                type="file"
                accept=".csv,.xlsx,.json"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="hidden"
                id="file-upload"
              />
              <Button
                variant="secondary"
                onClick={() => document.getElementById('file-upload')?.click()}
                disabled={isUploading}
                fullWidth
              >
                {isUploading ? 'Uploading...' : 'Choose File to Upload'}
              </Button>
            </label>
            
            {isUploading && (
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <ProgressBar value={uploadProgress} max={100} height="sm" className={''} />
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Export Data */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <CloudArrowDownIcon className="w-6 h-6 text-primary" />
            Export Data
          </h2>
          
          <div className="space-y-4">
            <Alert variant="info">
              <strong>Export your data:</strong> Download a complete backup of all school data including students, classes, assessments, and alerts.
            </Alert>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button
                variant="secondary"
                onClick={handleExportData}
                loading={isExporting}
                disabled={isExporting}
              >
                Export All Data
              </Button>
              <Button
                variant="secondary"
                onClick={handleExportData}
                disabled={isExporting}
              >
                Export Analytics Only
              </Button>
            </div>
            
            <div className="p-3 bg-surface-1 rounded-lg text-sm">
              <div className="font-medium mb-1">Last export</div>
              <div className="text-text-secondary">March 28, 2024 at 2:30 PM</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Sync Data */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <ArrowPathIcon className="w-6 h-6 text-primary" />
            Sync Data Sources
          </h2>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-surface-1 rounded-lg">
              <div>
                <div className="font-medium">Student Information System</div>
                <div className="text-xs text-text-secondary">Last synced: 2 hours ago</div>
              </div>
              <Button size="sm" variant="secondary">Sync Now</Button>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-surface-1 rounded-lg">
              <div>
                <div className="font-medium">Assessment Platform</div>
                <div className="text-xs text-text-secondary">Last synced: Yesterday</div>
              </div>
              <Button size="sm" variant="secondary">Sync Now</Button>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-surface-1 rounded-lg">
              <div>
                <div className="font-medium">Learning Management System</div>
                <div className="text-xs text-text-secondary">Not connected</div>
              </div>
              <Button size="sm" variant="primary">Connect</Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Data Retention */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <ShieldCheckIcon className="w-6 h-6 text-primary" />
            Data Retention
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Keep historical data for</label>
              <select className="w-full p-2 border rounded-lg bg-surface-1">
                <option>1 year</option>
                <option>2 years</option>
                <option>3 years</option>
                <option selected>5 years</option>
                <option>Forever</option>
              </select>
            </div>
            
            <div className="p-3 bg-warning/5 rounded-lg">
              <div className="flex justify-between">
                <span>Current storage usage</span>
                <span>2.4 GB / 10 GB</span>
              </div>
              <ProgressBar value={24} max={100} height="sm" className="mt-2" />
            </div>
          </div>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card variant="elevated" className="border-danger/20">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 text-danger mb-4">
            <TrashIcon className="w-6 h-6" />
            Danger Zone
          </h2>
          
          {!showConfirmDelete ? (
            <Button
              variant="danger"
              onClick={() => setShowConfirmDelete(true)}
            >
              Delete All Data
            </Button>
          ) : (
            <div className="space-y-3">
              <Alert variant="danger">
                <strong>⚠️ Warning: This action cannot be undone.</strong>
                <p className="mt-1">This will permanently delete all student, class, and assessment data.</p>
              </Alert>
              <div className="flex gap-3">
                <Button variant="danger" onClick={() => setShowConfirmDelete(false)}>
                  Confirm Delete
                </Button>
                <Button variant="ghost" onClick={() => setShowConfirmDelete(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};