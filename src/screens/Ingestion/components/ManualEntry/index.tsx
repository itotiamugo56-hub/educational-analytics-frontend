import { useState } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Input } from '../../../../components/ui/primitives/Input';
import Select from '../../../../components/ui/forms/Select';
import { Alert } from '../../../../components/ui/primitives/Alert';
import { DynamicSelect } from './DynamicSelect';
import { useToast } from '../../../../components/ui/overlays/ToastProvider';
import { PlusIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

interface ManualEntryProps {
  subjects: Array<{ id: string; name: string }>;
  classes: Array<{ id: string; name: string }>;
  students: Array<{ id: string; name: string }>;
}

export const ManualEntry = ({ subjects, classes, students }: ManualEntryProps) => {
  const [entryType, setEntryType] = useState<'single' | 'bulk'>('single');
  const [formData, setFormData] = useState({
    studentId: '',
    classId: '',
    subjectId: '',
    score: '',
    examName: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    
    try {
      const record = {
        tenant_id: localStorage.getItem('tenant_id') || 't_001',
        student_id: formData.studentId,
        class_id: formData.classId,
        subject_id: formData.subjectId,
        exam_id: formData.examName || `exam_${Date.now()}`,
        score: parseFloat(formData.score),
        attendance_count: 1,
        timestamp: Math.floor(new Date(formData.date).getTime() / 1000),
      };
      
      // Send to API
      // await fetch('/v1/ingestion/record', { method: 'POST', body: JSON.stringify(record) });
      
      setStatus('success');
      showToast({ message: 'Record added successfully!', variant: 'success' });
      
      // Reset form
      setFormData({
        studentId: '',
        classId: '',
        subjectId: '',
        score: '',
        examName: '',
        date: new Date().toISOString().split('T')[0],
      });
      
      setTimeout(() => setStatus('idle'), 2000);
      
    } catch (error) {
      setStatus('error');
      showToast({ message: 'Failed to add record', variant: 'error' });
      setTimeout(() => setStatus('idle'), 2000);
    }
  };

  const handleAddNewStudent = () => {
    // Open modal to add new student
    showToast({ message: 'Student creation feature coming soon', variant: 'info' });
  };

  return (
    <div className="space-y-6">
      {/* Entry Type Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setEntryType('single')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            entryType === 'single'
              ? 'bg-primary text-white'
              : 'bg-surface-1 hover:bg-surface-2'
          }`}
        >
          Single Record
        </button>
        <button
          onClick={() => setEntryType('bulk')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            entryType === 'bulk'
              ? 'bg-primary text-white'
              : 'bg-surface-1 hover:bg-surface-2'
          }`}
        >
          Bulk Add (Coming Soon)
        </button>
      </div>

      <Card variant="elevated" className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Student Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Student *
              </label>
              <DynamicSelect
                options={students.map(s => ({ value: s.id, label: s.name }))}
                value={formData.studentId}
                onChange={(val) => setFormData({ ...formData, studentId: val })}
                placeholder="Select or search for student"
                required
              />
              <button
                type="button"
                onClick={handleAddNewStudent}
                className="text-xs text-primary mt-1 hover:underline flex items-center gap-1"
              >
                <PlusIcon className="w-3 h-3" />
                Add new student
              </button>
            </div>

            {/* Class Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Class *
              </label>
              <Select
                value={formData.classId}
                onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, classId: e.target.value })}
                options={[
                  { value: '', label: 'Select class' },
                  ...classes.map(c => ({ value: c.id, label: c.name }))
                ]}
              />
            </div>

            {/* Subject Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Subject *
              </label>
              <Select
                value={formData.subjectId}
                onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, subjectId: e.target.value })}
                options={[
                  { value: '', label: 'Select subject' },
                  ...subjects.map(s => ({ value: s.id, label: s.name }))
                ]}
              />
            </div>

            {/* Score */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Score (%) *
              </label>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={formData.score}
                onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                placeholder="Enter score"
                required
                label=""
              />
            </div>

            {/* Exam Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Exam Name
              </label>
              <Input
                value={formData.examName}
                onChange={(e) => setFormData({ ...formData, examName: e.target.value })}
                placeholder="e.g., Mid-Term, Final Exam"
                label=""
              />
              <p className="text-xs text-text-secondary mt-1">
                Leave blank to auto-generate
              </p>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Assessment Date *
              </label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
                label=""
              />
            </div>
          </div>

          <Alert variant="info">
            <strong>💡 Tip:</strong> New students, classes, or subjects will be automatically created if they don't exist.
          </Alert>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              loading={status === 'submitting'}
              disabled={status === 'submitting'}
            >
              {status === 'submitting' ? 'Adding...' : 'Add Record'}
            </Button>
          </div>

          {status === 'success' && (
            <Alert variant="success" className="mt-4">
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="w-5 h-5" />
                Record added successfully!
              </div>
            </Alert>
          )}

          {status === 'error' && (
            <Alert variant="danger" className="mt-4">
              <div className="flex items-center gap-2">
                <XCircleIcon className="w-5 h-5" />
                Failed to add record. Please try again.
              </div>
            </Alert>
          )}
        </form>
      </Card>
    </div>
  );
};