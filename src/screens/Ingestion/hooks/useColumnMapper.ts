import { useState } from 'react';

interface ColumnMapping {
  student: string;
  class: string;
  subject: string;
  score: string;
  exam: string;
}

interface ColumnMapperOptions {
  subjects: Array<{ id: string; name: string }>;
  classes: Array<{ id: string; name: string }>;
  students: Array<{ id: string; name: string }>;
}

interface UseColumnMapperReturn {
  detectColumns: (headers: Record<string, any>, options: ColumnMapperOptions) => Promise<{ mapping: Record<string, string>; confidence: Record<string, number> }>;
  isDetecting: boolean;
  error: string | null;
}

export const useColumnMapper = (): UseColumnMapperReturn => {
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detectColumns = async (
    headers: Record<string, any>,
    options: ColumnMapperOptions
  ): Promise<{ mapping: Record<string, string>; confidence: Record<string, number> }> => {
    setIsDetecting(true);
    setError(null);
    
    return new Promise((resolve) => {
      try {
        const mapping: Record<string, string> = {};
        const confidence: Record<string, number> = {};
        
        // Get all column names from headers
        const columnNames = Object.keys(headers);
        
        // Define detection patterns
        const patterns = {
          student: ['student', 'name', 'pupil', 'learner', 'child', 'full name', 'student name', 'student_id', 'studentid'],
          class: ['class', 'grade', 'form', 'level', 'section', 'class_id', 'classid', 'class name'],
          subject: ['subject', 'course', 'topic', 'unit', 'subject_id', 'subjectid', 'subject name'],
          score: ['score', 'mark', 'grade', 'result', 'percentage', 'points', 'total', 'marks obtained'],
          exam: ['exam', 'test', 'assessment', 'evaluation', 'quiz', 'term', 'examination'],
        };
        
        // For each column, calculate confidence for each field type
        for (const column of columnNames) {
          const lowerColumn = column.toLowerCase();
          let bestMatch: string = 'ignore';
          let bestScore: number = 0;
          
          // Check against patterns
          for (const [field, keywords] of Object.entries(patterns)) {
            let score = 0;
            
            // Exact match
            if (keywords.includes(lowerColumn)) {
              score = 0.95;
            }
            // Partial match
            else {
              for (const keyword of keywords) {
                if (lowerColumn.includes(keyword)) {
                  score = 0.7;
                  break;
                }
                if (keyword.includes(lowerColumn)) {
                  score = 0.6;
                  break;
                }
              }
            }
            
            // Check sample data for clues (if available)
            const sampleValue = Object.values(headers)[0];
            if (sampleValue && typeof sampleValue === 'string') {
              if (field === 'score' && !isNaN(parseFloat(sampleValue))) {
                score = Math.max(score, 0.85);
              }
              if (field === 'student' && sampleValue.includes(' ')) {
                score = Math.max(score, 0.6);
              }
            }
            
            if (score > bestScore) {
              bestScore = score;
              bestMatch = field;
            }
          }
          
          // Set default for unknown columns
          if (bestScore < 0.3) {
            bestMatch = 'ignore';
            bestScore = 0.1;
          }
          
          mapping[column] = bestMatch;
          confidence[column] = bestScore;
        }
        
        // Ensure we have at least one mapping for required fields
        const hasStudent = Object.values(mapping).includes('student');
        const hasClass = Object.values(mapping).includes('class');
        const hasSubject = Object.values(mapping).includes('subject');
        const hasScore = Object.values(mapping).includes('score');
        
        // If critical fields are missing, try to assign based on column order
        if (!hasStudent && columnNames.length > 0) {
          mapping[columnNames[0]] = 'student';
          confidence[columnNames[0]] = 0.5;
        }
        if (!hasClass && columnNames.length > 1) {
          mapping[columnNames[1]] = 'class';
          confidence[columnNames[1]] = 0.4;
        }
        if (!hasSubject && columnNames.length > 2) {
          mapping[columnNames[2]] = 'subject';
          confidence[columnNames[2]] = 0.4;
        }
        if (!hasScore && columnNames.length > 3) {
          mapping[columnNames[3]] = 'score';
          confidence[columnNames[3]] = 0.4;
        }
        
        resolve({ mapping, confidence });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to detect columns';
        setError(errorMessage);
        resolve({ mapping: {}, confidence: {} });
      } finally {
        setIsDetecting(false);
      }
    });
  };
  
  return { detectColumns, isDetecting, error };
};