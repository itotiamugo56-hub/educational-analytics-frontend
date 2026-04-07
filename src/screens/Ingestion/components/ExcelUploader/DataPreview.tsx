import { Badge } from '../../../../components/ui/primitives/Badge';
import { Alert } from '../../../../components/ui/primitives/Alert';
import { CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

interface DataPreviewProps {
  data: any[];
  mapping: Record<string, string>;
  subjects: Array<{ id: string; name: string }>;
  classes: Array<{ id: string; name: string }>;
  students: Array<{ id: string; name: string }>;
}

export const DataPreview = ({ data, mapping, subjects, classes, students }: DataPreviewProps) => {
  const [previewRows, setPreviewRows] = useState(5);
  
  const getMappedFields = () => {
    return Object.entries(mapping)
      .filter(([_, field]) => field !== 'ignore')
      .map(([header, field]) => ({ header, field }));
  };
  
  const validateRow = (row: any) => {
    const issues = [];
    const studentField = Object.entries(mapping).find(([_, f]) => f === 'student')?.[0];
    const classField = Object.entries(mapping).find(([_, f]) => f === 'class')?.[0];
    const subjectField = Object.entries(mapping).find(([_, f]) => f === 'subject')?.[0];
    const scoreField = Object.entries(mapping).find(([_, f]) => f === 'score')?.[0];
    
    if (studentField && !row[studentField]) issues.push('Missing student');
    if (classField && !row[classField]) issues.push('Missing class');
    if (subjectField && !row[subjectField]) issues.push('Missing subject');
    if (scoreField && isNaN(parseFloat(row[scoreField]))) issues.push('Invalid score');
    return issues;
  };
  
  const mappedFields = getMappedFields();
  const validRows = data.slice(0, previewRows).filter(row => validateRow(row).length === 0);
  const invalidRows = data.slice(0, previewRows).filter(row => validateRow(row).length > 0);
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <Badge color="success" size="sm">
            ✅ {validRows.length} valid rows
          </Badge>
          <Badge color="warning" size="sm">
            ⚠️ {invalidRows.length} rows need review
          </Badge>
        </div>
        <select
          value={previewRows}
          onChange={(e) => setPreviewRows(parseInt(e.target.value))}
          className="text-sm border rounded px-2 py-1 bg-surface-1"
        >
          <option value={5}>Preview 5 rows</option>
          <option value={10}>Preview 10 rows</option>
          <option value={20}>Preview 20 rows</option>
        </select>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {mappedFields.map(({ header, field }) => (
                <th key={header} className="text-left p-2 font-medium">
                  {field}
                  <div className="text-xs text-text-secondary">{header}</div>
                </th>
              ))}
              <th className="text-left p-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(0, previewRows).map((row, idx) => {
              const issues = validateRow(row);
              const isValid = issues.length === 0;
              
              return (
                <tr key={idx} className={`border-b border-border ${!isValid ? 'bg-warning/5' : ''}`}>
                  {mappedFields.map(({ header, field }) => (
                    <td key={header} className="p-2">
                      {field === 'score' ? (
                        <span className="font-mono">{row[header]}</span>
                      ) : (
                        row[header]
                      )}
                    </td>
                  ))}
                  <td className="p-2">
                    {isValid ? (
                      <CheckCircleIcon className="w-5 h-5 text-success" />
                    ) : (
                      <div className="flex items-center gap-1">
                        <ExclamationTriangleIcon className="w-4 h-4 text-warning" />
                        <span className="text-xs text-warning">{issues[0]}</span>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {invalidRows.length > 0 && (
        <Alert variant="warning" className="mt-4">
          <strong>⚠️ Some rows need attention</strong>
          <p className="text-sm mt-1">
            {invalidRows.length} rows have missing or invalid data. These will be skipped during import.
            You can fix them in your spreadsheet and re-upload.
          </p>
        </Alert>
      )}
    </div>
  );
};