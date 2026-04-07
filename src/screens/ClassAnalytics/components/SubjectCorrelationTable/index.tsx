import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Tooltip } from '../../../../components/ui/overlays/Tooltip';
import { LinkIcon, ArrowPathIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

interface Correlation {
  subject1: string;
  subject2: string;
  strength: number;
  insight: string;
  practicalAdvice: string;
}

interface SubjectCorrelationTableProps {
  correlations: Correlation[];
  showAdvanced: boolean;
  fullView?: boolean;
  onViewAll?: () => void;
}

export const SubjectCorrelationTable = ({ correlations, showAdvanced, fullView = false, onViewAll }: SubjectCorrelationTableProps) => {
  const [selectedCorrelation, setSelectedCorrelation] = useState<Correlation | null>(null);
  const [sortBy, setSortBy] = useState<'strength' | 'subject'>('strength');

  const sortedCorrelations = [...correlations].sort((a, b) => {
    if (sortBy === 'strength') return Math.abs(b.strength) - Math.abs(a.strength);
    return a.subject1.localeCompare(b.subject1);
  });

  const getStrengthLabel = (strength: number) => {
    const abs = Math.abs(strength);
    if (abs > 0.7) return { text: 'Strong connection', color: 'success' };
    if (abs > 0.4) return { text: 'Moderate connection', color: 'warning' };
    return { text: 'Weak connection', color: 'neutral' };
  };

  const getDirectionIcon = (strength: number) => {
    if (strength > 0.3) return '➕';
    if (strength < -0.3) return '➖';
    return '⚖️';
  };

  const getDirectionText = (strength: number) => {
    if (strength > 0.3) return 'helps';
    if (strength < -0.3) return 'challenges';
    return 'has little effect on';
  };

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll();
    }
  };

  return (
    <Card variant="elevated" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <LinkIcon className="w-6 h-6 text-primary" />
            Subject Relationships
          </h3>
          <p className="text-sm text-text-secondary mt-1">
            How performance in one subject affects another
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSortBy('strength')}
            className={`px-3 py-1 rounded-md text-sm transition-colors ${
              sortBy === 'strength' ? 'bg-primary text-white' : 'bg-surface-1 hover:bg-surface-2'
            }`}
          >
            By strength
          </button>
          <button
            onClick={() => setSortBy('subject')}
            className={`px-3 py-1 rounded-md text-sm transition-colors ${
              sortBy === 'subject' ? 'bg-primary text-white' : 'bg-surface-1 hover:bg-surface-2'
            }`}
          >
            By subject
          </button>
        </div>
      </div>

      {/* Correlation Grid */}
      <div className={`space-y-3 ${!fullView ? 'max-h-96 overflow-y-auto' : ''}`}>
        {sortedCorrelations.map((corr, idx) => {
          const strengthInfo = getStrengthLabel(corr.strength);
          const isStrong = Math.abs(corr.strength) > 0.5;

          if (!showAdvanced && !isStrong) return null;

          return (
            <motion.div
              key={`${corr.subject1}-${corr.subject2}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="p-4 bg-surface-1 rounded-lg hover:bg-surface-2 transition-colors cursor-pointer"
              onClick={() => setSelectedCorrelation(corr)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-semibold text-lg">{corr.subject1}</span>
                    <span className="text-2xl text-text-secondary">{getDirectionIcon(corr.strength)}</span>
                    <span className="font-semibold text-lg">{corr.subject2}</span>
                    <Badge color={strengthInfo.color as any} size="sm">
                      {strengthInfo.text}
                    </Badge>
                  </div>
                  
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-sm text-text-secondary">
                      {corr.subject1} {getDirectionText(corr.strength)} {corr.subject2}
                    </span>
                    <div className="w-24 h-1 bg-surface-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full bg-${strengthInfo.color}`}
                        style={{ width: `${Math.abs(corr.strength) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-mono">
                      {Math.round(Math.abs(corr.strength) * 100)}%
                    </span>
                  </div>

                  {/* Quick insight */}
                  <div className="mt-2 text-sm text-primary">
                    💡 {corr.insight}
                  </div>
                </div>

                <ChevronRightIcon className="w-5 h-5 text-text-secondary" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Detailed Modal */}
      {selectedCorrelation && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setSelectedCorrelation(null)}
        >
          <div 
            className="bg-surface-1 rounded-xl max-w-md w-full mx-4 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold">Connection Detail</h4>
              <button onClick={() => setSelectedCorrelation(null)} className="text-text-secondary">✕</button>
            </div>
            
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold mb-2">
                  {selectedCorrelation.subject1} ↔ {selectedCorrelation.subject2}
                </div>
                <Badge color={getStrengthLabel(selectedCorrelation.strength).color as any} size="md">
                  {getStrengthLabel(selectedCorrelation.strength).text}
                </Badge>
              </div>

              <div className="p-4 bg-primary/5 rounded-lg">
                <div className="font-medium mb-2">What this means:</div>
                <p>{selectedCorrelation.insight}</p>
              </div>

              <div className="p-4 bg-success/5 rounded-lg">
                <div className="font-medium mb-2">What you can do:</div>
                <p>{selectedCorrelation.practicalAdvice}</p>
              </div>

              <button
                onClick={() => setSelectedCorrelation(null)}
                className="w-full px-4 py-2 bg-primary text-white rounded-lg"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer note */}
      {!fullView && correlations.length > 3 && (
        <div className="mt-4 pt-4 border-t border-border text-center">
          <button onClick={handleViewAll} className="text-primary text-sm hover:underline">
            View all {correlations.length} relationships →
          </button>
        </div>
      )}
    </Card>
  );
};