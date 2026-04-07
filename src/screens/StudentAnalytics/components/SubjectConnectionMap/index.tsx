import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Tooltip } from '../../../../components/ui/overlays/Tooltip';
import { LinkIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

interface Correlation {
  subject1: string;
  subject2: string;
  strength: number; // -1 to 1
  insight: string;
}

interface SubjectConnectionMapProps {
  correlations: Correlation[] | any; // Accept both array and object
  onSubjectClick: (subjectId: string) => void;
  fullView?: boolean;
}

export const SubjectConnectionMap = ({ correlations, onSubjectClick, fullView = false }: SubjectConnectionMapProps) => {
  const [selectedPair, setSelectedPair] = useState<Correlation | null>(null);

  // Normalize correlations data - handle both array and object formats
  const normalizedCorrelations = useMemo((): Correlation[] => {
    // If already an array, return it
    if (Array.isArray(correlations)) {
      return correlations;
    }
    
    // If it's an object with correlations property
    if (correlations && typeof correlations === 'object') {
      // Check if it has a correlations object
      if (correlations.correlations && typeof correlations.correlations === 'object') {
        // Convert the correlations object to array format
        const correlationEntries = Object.entries(correlations.correlations);
        if (correlationEntries.length > 0) {
          return correlationEntries.map(([key, value]) => {
            const [subject1, subject2] = key.split('_vs_');
            return {
              subject1: subject1 || '',
              subject2: subject2 || subject1,
              strength: typeof value === 'number' ? value : 0,
              insight: correlations.insights?.find((i: any) => 
                i.subjects?.includes(subject1) && i.subjects?.includes(subject2)
              )?.message || `${subject1} and ${subject2} show correlation`
            };
          }).filter(c => c.subject1 && c.subject2);
        }
      }
      
      // If it has data property
      if (correlations.data && correlations.data.correlations) {
        const correlationEntries = Object.entries(correlations.data.correlations);
        return correlationEntries.map(([key, value]) => {
          const [subject1, subject2] = key.split('_vs_');
          return {
            subject1: subject1 || '',
            subject2: subject2 || subject1,
            strength: typeof value === 'number' ? value : 0,
            insight: correlations.data.insights?.find((i: any) => 
              i.subjects?.includes(subject1) && i.subjects?.includes(subject2)
            )?.message || `${subject1} and ${subject2} show correlation`
          };
        }).filter(c => c.subject1 && c.subject2);
      }
    }
    
    // Return empty array if no valid format
    return [];
  }, [correlations]);

  const getStrengthColor = (strength: number) => {
    const abs = Math.abs(strength);
    if (abs > 0.7) return 'success';
    if (abs > 0.4) return 'warning';
    return 'neutral';
  };

  const getStrengthLabel = (strength: number) => {
    const abs = Math.abs(strength);
    if (abs > 0.7) return 'Strong connection';
    if (abs > 0.4) return 'Moderate connection';
    return 'Weak connection';
  };

  const getDirectionLabel = (strength: number) => {
    if (strength > 0) return 'helps';
    if (strength < 0) return 'challenges';
    return 'has no clear effect on';
  };

  // Group correlations by subject for better visualization
  const groupedBySubject = normalizedCorrelations.reduce((acc, corr) => {
    if (corr && corr.subject1) {
      if (!acc[corr.subject1]) acc[corr.subject1] = [];
      acc[corr.subject1].push(corr);
    }
    return acc;
  }, {} as Record<string, Correlation[]>);

  if (normalizedCorrelations.length === 0) {
    return (
      <Card variant="elevated" className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <LinkIcon className="w-6 h-6 text-primary" />
              Subject Connections
            </h3>
            <p className="text-sm text-text-secondary mt-1">
              How subjects influence each other
            </p>
          </div>
        </div>
        <div className="text-center py-8 text-text-secondary">
          <p>No correlation data available for this student.</p>
          <p className="text-sm mt-2">Add more subject scores to see connections.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card variant="elevated" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <LinkIcon className="w-6 h-6 text-primary" />
            Subject Connections
          </h3>
          <p className="text-sm text-text-secondary mt-1">
            How subjects influence each other
          </p>
        </div>
        <Badge color="primary" size="sm">
          {normalizedCorrelations.length} connections found
        </Badge>
      </div>

      <div className={`grid ${fullView ? 'grid-cols-1 md:grid-cols-2 gap-6' : 'space-y-3'}`}>
        {Object.entries(groupedBySubject).map(([subject, connections]) => (
          <div key={subject} className="space-y-2">
            <div 
              className="font-semibold text-primary cursor-pointer hover:underline"
              onClick={() => onSubjectClick(subject)}
            >
              {subject}
            </div>
            {(connections as Correlation[]).map((corr: Correlation, idx: number) => (
              <motion.div
                key={`${corr.subject1}-${corr.subject2}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="p-3 bg-surface-1 rounded-lg hover:bg-surface-2 transition-colors cursor-pointer"
                onClick={() => setSelectedPair(corr)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{corr.subject2}</span>
                    <ArrowPathIcon className="w-4 h-4 text-text-secondary" />
                    <Badge color={getStrengthColor(corr.strength)} size="sm">
                      {getStrengthLabel(corr.strength)}
                    </Badge>
                  </div>
                  <div className="text-sm text-text-secondary">
                    {Math.abs(corr.strength * 100)}% {getDirectionLabel(corr.strength)}
                  </div>
                </div>

                {/* Insight tooltip */}
                {corr.insight && (
                  <Tooltip content={corr.insight}>
                    <div className="mt-2 text-sm text-text-secondary truncate">
                      💡 {corr.insight}
                    </div>
                  </Tooltip>
                )}

                {/* Visual strength bar */}
                <div className="mt-2 h-1 bg-surface-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full bg-${getStrengthColor(corr.strength)}`}
                    style={{ width: `${Math.abs(corr.strength) * 100}%` }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        ))}
      </div>

      {/* Modal for detailed insight */}
      {selectedPair && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setSelectedPair(null)}
        >
          <div 
            className="bg-surface-1 rounded-xl max-w-md w-full mx-4 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-lg font-semibold mb-2">Connection Insight</h4>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-text-secondary">{selectedPair.subject1}</span>
                <span className="font-mono">↔</span>
                <span className="text-text-secondary">{selectedPair.subject2}</span>
              </div>
              <div className="text-center text-2xl font-bold">
                {Math.abs(selectedPair.strength * 100)}% {getDirectionLabel(selectedPair.strength)}
              </div>
              <p className="text-center p-3 bg-primary/5 rounded-lg">
                {selectedPair.insight || `${selectedPair.subject1} and ${selectedPair.subject2} show a ${getStrengthLabel(selectedPair.strength).toLowerCase()}.`}
              </p>
              <button
                onClick={() => setSelectedPair(null)}
                className="w-full px-4 py-2 bg-primary text-white rounded-lg"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};