import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Button } from '../../../../components/ui/primitives/Button';
import { LightBulbIcon, ArrowPathIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

interface Recommendation {
  id: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  action: string;
  expectedOutcome: string;
  successRate?: number;
}

interface RecommendationEngineProps {
  recommendations: Recommendation[];
  onActionClick: (action: string) => void;
}

export const RecommendationEngine = ({ recommendations, onActionClick }: RecommendationEngineProps) => {
  const getPriorityColor = (priority: string) => {
    if (priority === 'high') return 'danger';
    if (priority === 'medium') return 'warning';
    return 'success';
  };

  const getPriorityLabel = (priority: string) => {
    if (priority === 'high') return '🔥 Do this first';
    if (priority === 'medium') return '📌 Important';
    return '✨ Nice to have';
  };

  return (
    <Card variant="elevated" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <LightBulbIcon className="w-6 h-6 text-primary" />
            What to Do Next
          </h3>
          <p className="text-sm text-text-secondary mt-1">
            Personalized recommendations based on performance
          </p>
        </div>
        <Badge color="primary" size="sm">
          AI-powered insights
        </Badge>
      </div>

      <div className="space-y-4">
        {recommendations.map((rec, idx) => (
          <motion.div
            key={rec.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="p-4 rounded-lg bg-surface-1 hover:bg-surface-2 transition-colors"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge color={getPriorityColor(rec.priority)} size="sm">
                    {getPriorityLabel(rec.priority)}
                  </Badge>
                  {rec.successRate && (
                    <Badge color="success" size="sm">
                      {rec.successRate}% success rate
                    </Badge>
                  )}
                </div>
                <h4 className="font-semibold text-lg">{rec.title}</h4>
                <p className="text-sm text-text-secondary mt-1">{rec.description}</p>
                <div className="mt-2 flex items-center gap-2 text-sm">
                  <ArrowPathIcon className="w-4 h-4 text-primary" />
                  <span className="text-text-secondary">Expected outcome:</span>
                  <span className="font-medium">{rec.expectedOutcome}</span>
                </div>
              </div>
              
              <Button
                variant="primary"
                size="sm"
                onClick={() => onActionClick(rec.action)}
                className="ml-4"
              >
                {rec.action}
              </Button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer note */}
      <div className="mt-4 pt-4 border-t border-border text-xs text-text-secondary text-center">
        Recommendations update as performance changes
      </div>
    </Card>
  );
};