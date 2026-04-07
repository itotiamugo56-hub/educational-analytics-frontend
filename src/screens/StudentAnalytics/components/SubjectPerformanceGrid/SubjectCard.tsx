// src/screens/StudentAnalytics/components/SubjectPerformanceGrid/SubjectCard.tsx

import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { ProgressBar } from '../../../../components/ui/primitives/ProgressBar';
import { Tooltip } from '../../../../components/ui/overlays/Tooltip';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon, MinusIcon, LightBulbIcon } from '@heroicons/react/24/outline';
import { SubjectPerformance } from '../../types';
import { getScoreColor, formatScore } from '../../utils/scoreFormatters';
import { getSubjectInsightsForCard } from '../../utils/useSubjectInsights';

interface SubjectCardProps {
  subject: SubjectPerformance;
  onClick: () => void;
}

export const SubjectCard = ({ subject, onClick }: SubjectCardProps) => {
  const scoreColor = getScoreColor(subject.score);
  const insights = getSubjectInsightsForCard(subject);

  const getRiskLabel = () => {
    if (subject.riskLevel === 'low') return '💪 Strong';
    if (subject.riskLevel === 'medium') return '📚 Needs practice';
    return '⚠️ Critical';
  };

  const getTrendIcon = () => {
    if (subject.trend > 2) return <ArrowTrendingUpIcon className="w-4 h-4 text-success" />;
    if (subject.trend < -2) return <ArrowTrendingDownIcon className="w-4 h-4 text-danger" />;
    return <MinusIcon className="w-4 h-4 text-text-secondary" />;
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className="cursor-pointer"
    >
      <Card variant="elevated" hoverable className="relative overflow-hidden">
        <div className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="text-lg font-semibold">{subject.name}</h4>
              <div className="flex items-center gap-2 mt-1">
                {getTrendIcon()}
                <span className="text-xs text-text-secondary">
                  {subject.trend > 0 ? `+${subject.trend}%` : 
                   subject.trend < 0 ? `${subject.trend}%` : 'Steady'}
                </span>
              </div>
            </div>
            <Badge color={scoreColor} size="sm">
              {getRiskLabel()}
            </Badge>
          </div>

          {/* Score Circle */}
          <div className="flex items-center justify-between mb-4">
            <div className="relative w-20 h-20">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  className="text-surface-2"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={`${(subject.score / 100) * 226} 226`}
                  className={`text-${scoreColor} transition-all duration-500`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold">{subject.score}%</span>
              </div>
            </div>
            <div className="flex-1 ml-4">
              <div className="text-xs text-text-secondary mb-1">Next target</div>
              <div className="font-semibold">{subject.prediction}%</div>
              <div className="text-xs text-text-secondary mt-1">
                {subject.prediction > subject.score ? '🎯 On track to improve' : '📚 Needs focus'}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <ProgressBar 
            value={subject.score}
            max={100}
            color={scoreColor}
            height="sm" size={''}          />

          {/* Insights Tooltip */}
          {insights.length > 0 && (
            <Tooltip
              content={
                <div className="max-w-64 p-2">
                  <div className="font-semibold mb-2">Quick Insights</div>
                  <ul className="space-y-1">
                    {insights.map((insight, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-1">
                        <LightBulbIcon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              }
            >
              <div className="mt-3 flex items-center justify-end gap-1 cursor-help">
                <LightBulbIcon className="w-4 h-4 text-primary" />
                <span className="text-xs text-primary">
                  {insights.length} insight{insights.length > 1 ? 's' : ''}
                </span>
              </div>
            </Tooltip>
          )}
        </div>

        {/* Hover indicator */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
      </Card>
    </motion.div>
  );
};