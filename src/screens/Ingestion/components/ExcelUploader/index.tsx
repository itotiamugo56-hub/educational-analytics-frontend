import { useState, useCallback } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Alert } from '../../../../components/ui/primitives/Alert';
import { ProgressBar } from '../../../../components/ui/primitives/ProgressBar';
import { ColumnMapper } from './ColumnMapper';
import { DataPreview } from './DataPreview';
import { useExcelParser } from '../../hooks/useExcelParser';
import { useColumnMapper } from '../../hooks/useColumnMapper';
import { useToast } from '../../../../components/ui/overlays/ToastProvider';
import { 
  DocumentArrowUpIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

interface ExcelUploaderProps {
  subjects: Array<{ id: string; name: string }>;
  classes: Array<{ id: string; name: string }>;
  students: Array<{ id: string; name: string }>;
}

export const ExcelUploader = ({ subjects, classes, students }: ExcelUploaderProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [step, setStep] = useState<'upload' | 'map' | 'preview' | 'processing'>('upload');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingStatus, setProcessingStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  
  const { parseExcel, isParsing } = useExcelParser();
  const { detectColumns, isDetecting } = useColumnMapper();
  const { showToast } = useToast();

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      await processFile(droppedFile);
    }
  }, []);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      await processFile(selectedFile);
    }
  }, []);

  const processFile = async (uploadedFile: File) => {
    // Validate file type
    const validTypes = ['.xlsx', '.xls', '.csv'];
    const fileExtension = '.' + uploadedFile.name.split('.').pop()?.toLowerCase();
    if (!validTypes.includes(fileExtension)) {
      showToast({ message: 'Please upload an Excel or CSV file', variant: 'error' });
      return;
    }
    
    setFile(uploadedFile);
    setStep('map');
    
    try {
      // Parse Excel file
      const data = await parseExcel(uploadedFile);
      setParsedData(data);
      
      // Auto-detect columns
      if (data.length > 0) {
        const detection = await detectColumns(data[0], { subjects, classes, students });
        setColumnMapping(detection.mapping);
      }
      
    } catch (error) {
      setErrorMessage('Failed to parse file. Please check the format.');
      setStep('upload');
      showToast({ message: 'Failed to parse file', variant: 'error' });
    }
  };

  const handleProcess = async () => {
    setStep('processing');
    setProcessingStatus('processing');
    
    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 100));
      setUploadProgress(i);
    }
    
    try {
      const studentField = Object.entries(columnMapping).find(([_, f]) => f === 'student')?.[0];
      const classField = Object.entries(columnMapping).find(([_, f]) => f === 'class')?.[0];
      const subjectField = Object.entries(columnMapping).find(([_, f]) => f === 'subject')?.[0];
      const scoreField = Object.entries(columnMapping).find(([_, f]) => f === 'score')?.[0];
      const examField = Object.entries(columnMapping).find(([_, f]) => f === 'exam')?.[0];
      
      const transformedData = parsedData.map(row => ({
        student_id: studentField ? row[studentField] : null,
        class_id: classField ? row[classField] : null,
        subject_id: subjectField ? row[subjectField] : null,
        score: scoreField ? parseFloat(row[scoreField]) : null,
        exam_id: examField ? row[examField] : `exam_${Date.now()}`,
        timestamp: Math.floor(Date.now() / 1000),
      })).filter(record => record.student_id && record.class_id && record.subject_id && record.score);
      
      setProcessingStatus('success');
      showToast({ message: `Successfully imported ${transformedData.length} records!`, variant: 'success' });
      
      setTimeout(() => {
        setStep('upload');
        setFile(null);
        setParsedData([]);
        setColumnMapping({});
        setProcessingStatus('idle');
        setUploadProgress(0);
      }, 2000);
      
    } catch (error) {
      setProcessingStatus('error');
      setErrorMessage('Failed to process data. Please try again.');
      showToast({ message: 'Failed to process data', variant: 'error' });
    }
  };

  const resetUpload = () => {
    setStep('upload');
    setFile(null);
    setParsedData([]);
    setColumnMapping({});
    setErrorMessage(null);
  };

  return (
    <div className="space-y-6">
      {step === 'upload' && (
        <Card variant="elevated" className="p-8">
          <div
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`
              border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
              ${isDragActive 
                ? 'border-primary bg-primary/5' 
                : 'border-border hover:border-primary/50 hover:bg-surface-1'
              }
            `}
            onClick={() => document.getElementById('file-input')?.click()}
          >
            <input
              id="file-input"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileSelect}
              className="hidden"
            />
            <DocumentArrowUpIcon className="w-16 h-16 mx-auto mb-4 text-text-secondary" />
            <h3 className="text-xl font-semibold mb-2">
              {isDragActive ? 'Drop your file here' : 'Upload your data file'}
            </h3>
            <p className="text-text-secondary mb-4">
              Drag and drop an Excel or CSV file, or click to browse
            </p>
            <div className="flex justify-center gap-4 text-sm text-text-secondary">
              <span>📊 Excel (.xlsx, .xls)</span>
              <span>📄 CSV (.csv)</span>
            </div>
          </div>
          
          <Alert variant="info" className="mt-6">
            <div className="flex items-start gap-3">
              <SparklesIcon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <strong>AI-Powered Detection</strong>
                <p className="text-sm mt-1">
                  Our AI will automatically detect which columns contain student names, scores, subjects, and classes. 
                  You'll have a chance to review and adjust the mapping before importing.
                </p>
              </div>
            </div>
          </Alert>
        </Card>
      )}

      {step === 'map' && parsedData.length > 0 && (
        <Card variant="elevated" className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold">Map Your Columns</h2>
              <p className="text-text-secondary">
                Review how we interpreted your data. Click to adjust if needed.
              </p>
            </div>
            <Button variant="ghost" onClick={resetUpload}>
              Choose Different File
            </Button>
          </div>
          
          <ColumnMapper
            headers={Object.keys(parsedData[0])}
            mapping={columnMapping}
            onMappingChange={setColumnMapping}
            subjects={subjects}
            classes={classes}
            students={students}
          />
          
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={resetUpload}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setStep('preview')}>
              Continue to Preview
            </Button>
          </div>
        </Card>
      )}

      {step === 'preview' && (
        <Card variant="elevated" className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold">Preview Data</h2>
              <p className="text-text-secondary">
                Review the first few rows of data before importing.
              </p>
            </div>
            <Button variant="ghost" onClick={() => setStep('map')}>
              Back to Mapping
            </Button>
          </div>
          
          <DataPreview
            data={parsedData}
            mapping={columnMapping}
            subjects={subjects}
            classes={classes}
            students={students}
          />
          
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setStep('map')}>
              Back
            </Button>
            <Button variant="primary" onClick={handleProcess}>
              Import {parsedData.length} Records
            </Button>
          </div>
        </Card>
      )}

      {step === 'processing' && (
        <Card variant="elevated" className="p-8 text-center">
          {processingStatus === 'processing' && (
            <>
              <ArrowPathIcon className="w-16 h-16 mx-auto mb-4 text-primary animate-spin" />
              <h3 className="text-xl font-semibold mb-2">Processing Your Data</h3>
              <p className="text-text-secondary mb-6">
                We're importing your records. This may take a moment...
              </p>
              <ProgressBar value={uploadProgress} max={100} height="lg" className={''} />
              <p className="text-sm text-text-secondary mt-3">
                {uploadProgress}% complete
              </p>
            </>
          )}
          
          {processingStatus === 'success' && (
            <>
              <CheckCircleIcon className="w-16 h-16 mx-auto mb-4 text-success" />
              <h3 className="text-xl font-semibold mb-2">Import Complete!</h3>
              <p className="text-text-secondary">
                Successfully imported {parsedData.length} records.
                The dashboard will update shortly.
              </p>
            </>
          )}
          
          {processingStatus === 'error' && (
            <>
              <XCircleIcon className="w-16 h-16 mx-auto mb-4 text-danger" />
              <h3 className="text-xl font-semibold mb-2">Import Failed</h3>
              <p className="text-text-secondary mb-4">{errorMessage}</p>
              <Button variant="primary" onClick={() => setStep('upload')}>
                Try Again
              </Button>
            </>
          )}
        </Card>
      )}
    </div>
  );
};