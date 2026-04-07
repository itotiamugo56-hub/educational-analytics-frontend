// src/screens/StudentAnalytics/components/StudentHero/index.tsx

import { motion } from 'framer-motion';
import { Avatar } from '../../../../components/ui/primitives/Avatar';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Typography } from '../../../../components/ui/primitives/Typography';
import  MetricCard from '../../../../components/ui/primitives/MetricCard';
import { ShareIcon, AcademicCapIcon } from '@heroicons/react/24/outline';
import { Student, OverallStats, RiskStatus } from '../../types';
import { formatScore, getGradeLetter } from '../../utils/scoreFormatters';

interface StudentHeroProps {
  student: Student;
  overallStats: OverallStats;
  riskStatus: RiskStatus;
  onShare: () => void;
}

export const StudentHero = ({ student, overallStats, riskStatus, onShare }: StudentHeroProps) => {
  const getRiskEmoji = () => {
    if (riskStatus.level === 'on-track') return '🎯';
    if (riskStatus.level === 'needs-support') return '📚';
    return '⚠️';
  };

  const getRiskLabel = () => {
    if (riskStatus.level === 'on-track') return 'On Track';
    if (riskStatus.level === 'needs-support') return 'Needs Support';
    return 'Critical';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl bg-linear-to-r from-surface-1 to-surface-2 p-6"
    >
      {/* Decorative gradient */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      
      <div className="relative flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        {/* Left: Avatar and Basic Info */}
        <div className="flex gap-4 items-center">
          <Avatar 
            src={student.avatar} 
            fallback={student.name.charAt(0)}
            size="xl"
            className="ring-4 ring-primary/20"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Typography variant="h2" className="font-bold">
                {student.name}
              </Typography>
              <Badge color={riskStatus.color} size="md">
                {getRiskEmoji()} {getRiskLabel()}
              </Badge>
            </div>
            <div className="flex items-center gap-3 mt-1">
              <Typography variant="body" className="text-text-secondary">
                {student.class}
              </Typography>
              <span className="text-text-secondary">•</span>
              <Typography variant="body" className="text-text-secondary">
                ID: {student.id}
              </Typography>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <AcademicCapIcon className="w-4 h-4 text-primary" />
              <Typography variant="caption" className="text-primary">
                Best in {overallStats.bestSubject}
              </Typography>
            </div>
          </div>
        </div>

        {/* Right: Quick Stats */}
        <div className="flex gap-4">
          <MetricCard
            title="Overall Score"
            value={formatScore(overallStats.averageScore)}
            subtitle={`Grade ${getGradeLetter(overallStats.averageScore)}`}
            trend={{ 
              value: overallStats.trend, 
              isPositive: overallStats.trend > 0 
            }}
          />
          <MetricCard
            title="Class Rank"
            value={`#${overallStats.rank}`}
            subtitle={`of ${overallStats.totalStudents} students`}
          />
          <MetricCard
            title="Improvement"
            value={`${overallStats.improvementRate}%`}
            subtitle="vs last month"
            trend={{ 
              value: overallStats.improvementRate, 
              isPositive: overallStats.improvementRate > 0 
            }}
          />
          
          {/* Share Button */}
          <button
            onClick={onShare}
            className="self-center p-3 hover:bg-surface-2 rounded-full transition-colors"
            title="Share profile"
          >
            <ShareIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Risk message if any */}
      {riskStatus.level !== 'on-track' && (
        <div className={`mt-4 p-3 rounded-lg bg-${riskStatus.color}/10 border border-${riskStatus.color}/20`}>
          <Typography variant="caption" className={`text-${riskStatus.color}`}>
            {riskStatus.message}
          </Typography>
        </div>
      )}
    </motion.div>
  );
};