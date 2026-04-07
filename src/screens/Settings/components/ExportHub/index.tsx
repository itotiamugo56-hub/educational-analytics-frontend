import { useState } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Switch } from '../../../../components/ui/primitives/Switch';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { 
  DocumentArrowDownIcon,
  CalendarIcon,
  EnvelopeIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

export const ExportHub = () => {
  const [exportFormat, setExportFormat] = useState<'pdf' | 'csv' | 'excel'>('pdf');
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleFrequency, setScheduleFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const handleExport = () => {
    // Trigger export
  };

  return (
    <div className="space-y-6">
      {/* Quick Export */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <DocumentArrowDownIcon className="w-6 h-6 text-primary" />
            Quick Export
          </h2>
          
          <div className="space-y-4">
            <div className="flex gap-2">
              {(['pdf', 'csv', 'excel'] as const).map((format) => (
                <button
                  key={format}
                  onClick={() => setExportFormat(format)}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    exportFormat === format
                      ? 'bg-primary text-white'
                      : 'bg-surface-1 hover:bg-surface-2'
                  }`}
                >
                  {format.toUpperCase()}
                </button>
              ))}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button variant="secondary" onClick={handleExport}>
                Export School Overview
              </Button>
              <Button variant="secondary" onClick={handleExport}>
                Export All Classes
              </Button>
              <Button variant="secondary" onClick={handleExport}>
                Export All Students
              </Button>
              <Button variant="secondary" onClick={handleExport}>
                Export Alert History
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Scheduled Reports */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <ClockIcon className="w-6 h-6 text-primary" />
            Scheduled Reports
          </h2>
          
          <div className="space-y-4">
            <Switch
              checked={scheduleEnabled}
              onChange={setScheduleEnabled}
              label="Enable automated reports"
              description="Get regular reports delivered to your inbox" labelPosition={''}            />
            
            {scheduleEnabled && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Frequency</label>
                  <div className="flex gap-2">
                    {(['daily', 'weekly', 'monthly'] as const).map((freq) => (
                      <button
                        key={freq}
                        onClick={() => setScheduleFrequency(freq)}
                        className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                          scheduleFrequency === freq
                            ? 'bg-primary text-white'
                            : 'bg-surface-1 hover:bg-surface-2'
                        }`}
                      >
                        {freq === 'daily' ? 'Daily' : freq === 'weekly' ? 'Weekly' : 'Monthly'}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Recipients</label>
                  <input
                    type="email"
                    placeholder="Enter email addresses (comma separated)"
                    className="w-full p-2 border rounded-lg bg-surface-1"
                  />
                </div>
                
                <Button variant="primary">
                  <EnvelopeIcon className="w-4 h-4 mr-2" />
                  Save Schedule
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Export History */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <CalendarIcon className="w-6 h-6 text-primary" />
            Recent Exports
          </h2>
          
          <div className="space-y-2">
            {[
              { name: 'School_Overview_2024-03-28', format: 'PDF', date: '2024-03-28', size: '2.3 MB' },
              { name: 'Student_List_Grade5', format: 'CSV', date: '2024-03-27', size: '156 KB' },
              { name: 'Alert_History_Q1', format: 'Excel', date: '2024-03-26', size: '892 KB' },
            ].map((exportItem, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-surface-1 rounded-lg">
                <div>
                  <div className="font-medium">{exportItem.name}</div>
                  <div className="text-xs text-text-secondary">
                    {exportItem.date} • {exportItem.size}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge color="neutral" size="sm">{exportItem.format}</Badge>
                  <Button size="sm" variant="ghost">Download</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};