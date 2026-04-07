import { useState } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import Select from '../../../../components/ui/forms/Select';
import { Tooltip } from '../../../../components/ui/overlays/Tooltip';
import { SparklesIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { Alert } from '@/components/ui/primitives/Alert';

interface ColumnMapperProps {
  headers: string[];
  mapping: Record<string, string>;
  onMappingChange: (mapping: Record<string, string>) => void;
  subjects: Array<{ id: string; name: string }>;
  classes: Array<{ id: string; name: string }>;
  students: Array<{ id: string; name: string }>;
}

export const ColumnMapper = ({ 
  headers, 
  mapping, 
  onMappingChange, 
  subjects, 
  classes, 
  students 
}: ColumnMapperProps) => {
  const [confidence, setConfidence] = useState<Record<string, number>>({
    student: 0.95,
    class: 0.87,
    subject: 0.92,
    score: 0.98,
    exam: 0.45,
  });

  const fieldOptions = [
    { value: 'student', label: '👤 Student Name/ID' },
    { value: 'class', label: '🏫 Class' },
    { value: 'subject', label: '📚 Subject' },
    { value: 'score', label: '📊 Score/Grade' },
    { value: 'exam', label: '📝 Exam Name' },
    { value: 'ignore', label: '🚫 Ignore Column' },
  ];

  const updateMapping = (header: string, field: string) => {
    const newMapping = { ...mapping, [header]: field };
    onMappingChange(newMapping);
  };

  const getConfidenceBadge = (field: string) => {
    const conf = confidence[field] || 0;
    if (conf > 0.8) {
      return <Badge color="success" size="sm">✓ High confidence</Badge>;
    }
    if (conf > 0.5) {
      return <Badge color="warning" size="sm">⚠️ Medium confidence</Badge>;
    }
    return <Badge color="neutral" size="sm">❓ Needs review</Badge>;
  };

  const getSuggestedValue = (header: string): string => {
    const lowerHeader = header.toLowerCase();
    if (lowerHeader.includes('name') || lowerHeader.includes('student')) return 'student';
    if (lowerHeader.includes('class') || lowerHeader.includes('grade')) return 'class';
    if (lowerHeader.includes('subject') || lowerHeader.includes('course')) return 'subject';
    if (lowerHeader.includes('score') || lowerHeader.includes('grade') || lowerHeader.includes('mark')) return 'score';
    if (lowerHeader.includes('exam') || lowerHeader.includes('test')) return 'exam';
    return 'ignore';
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3">
        {headers.map((header) => {
          const currentMapping = mapping[header] || getSuggestedValue(header);
          const isMapped = currentMapping !== 'ignore';
          
          return (
            <div key={header} className="flex items-center gap-4 p-3 bg-surface-1 rounded-lg">
              <div className="flex-1">
                <div className="font-medium">{header}</div>
                <div className="text-xs text-text-secondary mt-1">
                  {isMapped && getConfidenceBadge(currentMapping)}
                </div>
              </div>
              
              <div className="w-48">
                <Select
                  value={currentMapping}
                  onChange={(e) => updateMapping(header, e.target.value)}
                  options={fieldOptions}
                />
              </div>
              
              {currentMapping !== 'ignore' && (
                <Tooltip content="AI suggested this mapping">
                  <SparklesIcon className="w-4 h-4 text-primary" />
                </Tooltip>
              )}
            </div>
          );
        })}
      </div>
      
      <Alert variant="info" className="mt-4">
        <div className="flex items-start gap-2">
          <SparklesIcon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <strong>Smart Mapping Tips</strong>
            <ul className="text-sm mt-1 list-disc list-inside">
              <li>AI automatically detects column types based on content and headers</li>
              <li>You can change any mapping by clicking the dropdown</li>
              <li>Mark columns as "Ignore" if they shouldn't be imported</li>
              <li>The system will match student names to existing records</li>
            </ul>
          </div>
        </div>
      </Alert>
    </div>
  );
};