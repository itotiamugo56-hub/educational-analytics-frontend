import { useState } from 'react';
import { Modal } from '../../../../components/ui/overlays/Modal';
import { Button } from '../../../../components/ui/primitives/Button';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { 
  DocumentArrowDownIcon,
  ChartBarIcon,
  UserGroupIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';

interface ExportHubProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}

export const ExportHub = ({ isOpen, onClose, data }: ExportHubProps) => {
  const [exportFormat, setExportFormat] = useState<'pdf' | 'csv' | 'json'>('pdf');
  const [selectedSections, setSelectedSections] = useState({
    overview: true,
    subjects: true,
    teachers: true,
    segments: true,
    timeline: true,
  });

  const handleExport = () => {
    const report = {
      generated_at: new Date().toISOString(),
      school: data.overview,
      subjects: data.subjects,
      teachers: data.teachers,
      segments: data.segments,
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `school_report_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    onClose();
  };

  // Get format badge color
  const getFormatBadgeColor = (format: string) => {
    if (format === 'pdf') return 'danger';
    if (format === 'csv') return 'success';
    return 'primary';
  };

  // Get format badge label
  const getFormatBadgeLabel = (format: string) => {
    if (format === 'pdf') return '📄 PDF';
    if (format === 'csv') return '📊 CSV';
    return '🔧 JSON';
  };

  return (
    <Modal open={isOpen} onClose={onClose} title="Export School Report">
      <div className="space-y-5">
        <p className="text-text-secondary">
          Generate a comprehensive report of your school's performance data.
        </p>

        {/* Format Selection */}
        <div>
          <label className="block text-sm font-medium mb-2">Export Format</label>
          <div className="flex gap-2">
            {(['pdf', 'csv', 'json'] as const).map((format) => (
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
          <div className="mt-2">
            <Badge color={getFormatBadgeColor(exportFormat)} size="sm">
              {getFormatBadgeLabel(exportFormat)}
            </Badge>
          </div>
        </div>

        {/* Sections to Include */}
        <div>
          <label className="block text-sm font-medium mb-2">Include Sections</label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedSections.overview}
                onChange={(e) => setSelectedSections({ ...selectedSections, overview: e.target.checked })}
              />
              <span>School Overview</span>
              <Badge color="primary" size="sm" className="ml-auto">Essential</Badge>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedSections.subjects}
                onChange={(e) => setSelectedSections({ ...selectedSections, subjects: e.target.checked })}
              />
              <span>Subject Intelligence</span>
              <Badge color="neutral" size="sm" className="ml-auto">Analytics</Badge>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedSections.teachers}
                onChange={(e) => setSelectedSections({ ...selectedSections, teachers: e.target.checked })}
              />
              <span>Teacher Impact</span>
              <Badge color="neutral" size="sm" className="ml-auto">Analytics</Badge>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedSections.segments}
                onChange={(e) => setSelectedSections({ ...selectedSections, segments: e.target.checked })}
              />
              <span>Student Segments</span>
              <Badge color="neutral" size="sm" className="ml-auto">Analytics</Badge>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedSections.timeline}
                onChange={(e) => setSelectedSections({ ...selectedSections, timeline: e.target.checked })}
              />
              <span>School Journey</span>
              <Badge color="neutral" size="sm" className="ml-auto">Trends</Badge>
            </label>
          </div>
        </div>

        {/* Preview */}
        <Card variant="elevated" className="p-4 bg-surface-1">
          <div className="text-sm text-text-secondary mb-2">Preview</div>
          <div className="flex items-center gap-4 text-xs flex-wrap">
            <div className="flex items-center gap-1">
              <DocumentArrowDownIcon className="w-4 h-4" />
              <span>Report Preview</span>
            </div>
            <div className="flex items-center gap-1">
              <ChartBarIcon className="w-4 h-4" />
              <span>{Object.values(selectedSections).filter(Boolean).length} sections</span>
            </div>
            <div className="flex items-center gap-1">
              <UserGroupIcon className="w-4 h-4" />
              <span>{data.overview?.totalStudents || 0} students</span>
            </div>
            <div className="flex items-center gap-1">
              <AcademicCapIcon className="w-4 h-4" />
              <span>{data.overview?.totalTeachers || 0} teachers</span>
            </div>
            <Badge color={getFormatBadgeColor(exportFormat)} size="sm">
              {getFormatBadgeLabel(exportFormat)}
            </Badge>
          </div>
        </Card>

        <div className="flex gap-3 pt-4">
          <Button variant="primary" onClick={handleExport} fullWidth>
            Generate Report
          </Button>
          <Button variant="ghost" onClick={onClose} fullWidth>
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
};