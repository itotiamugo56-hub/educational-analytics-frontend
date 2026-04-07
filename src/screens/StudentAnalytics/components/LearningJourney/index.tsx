// src/screens/StudentAnalytics/components/LearningJourney/index.tsx

import { useState, useRef, useEffect } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Badge } from '../../../../components/ui/primitives/Badge';
import Select from '../../../../components/ui/forms/Select';
import { CalendarIcon, ArrowTrendingUpIcon, TrophyIcon } from '@heroicons/react/24/outline';
import { TrajectoryPoint, PredictionPoint } from '../../types';

interface LearningJourneyProps {
  data: {
    timeline: TrajectoryPoint[];
    predictions: PredictionPoint[];
    subjects: Array<{ id: string; name: string }>;
    milestones?: Array<{ date: string; title: string; emoji: string }>;
  };
  selectedSubject: string;
  zoomRange: '30days' | '90days' | 'all';
  onZoomChange: (range: '30days' | '90days' | 'all') => void;
  onSubjectChange: (subjectId: string) => void;
  fullView?: boolean;
}

// Helper to format date string or timestamp to Date
const formatToDate = (dateValue: string | number): Date => {
  if (typeof dateValue === 'number') {
    return new Date(dateValue * 1000);
  }
  return new Date(dateValue);
};

const formatDisplayDate = (dateValue: string | number): string => {
  const date = formatToDate(dateValue);
  return `${date.getMonth() + 1}/${date.getDate()}`;
};

// Generate a consistent color for any subject name (dynamically)
const generateSubjectColor = (subjectName: string, index: number): string => {
  // Predefined color palette for dynamic assignment
  const colorPalette = [
    '#3b82f6', // blue
    '#10b981', // green
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5cf6', // purple
    '#ec4899', // pink
    '#06b6d4', // cyan
    '#84cc16', // lime
    '#f97316', // orange
    '#6366f1', // indigo
    '#14b8a6', // teal
    '#d946ef', // fuchsia
  ];
  
  // Use index to assign color from palette
  return colorPalette[index % colorPalette.length];
};

// Store generated colors in a Map for consistency
const subjectColorCache = new Map<string, string>();

const getSubjectColor = (subjectName: string, index: number): string => {
  if (!subjectColorCache.has(subjectName)) {
    subjectColorCache.set(subjectName, generateSubjectColor(subjectName, index));
  }
  return subjectColorCache.get(subjectName)!;
};

// Simple inline chart component with multi-line support and aligned starting points
const SimpleLineChart = ({ data, predictions, height, subjectColorMap, uniqueSubjects }: any) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(600);
  
  const maxScore = 100;
  const minScore = 0;
  
  useEffect(() => {
    if (containerRef.current) {
      setContainerWidth(containerRef.current.clientWidth);
    }
    
    const handleResize = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Validate and filter out invalid data points
  const validData = data?.filter((point: any) => {
    const isValid = point && typeof point.y === 'number' && !isNaN(point.y) && isFinite(point.y);
    return isValid;
  }) || [];

  if (!validData.length) {
    return (
      <div className="flex items-center justify-center h-full text-text-secondary">
        No valid trajectory data available. Scores must be between 0-100.
      </div>
    );
  }

  // Calculate SVG dimensions
  const padding = { top: 20, right: 20, bottom: 20, left: 40 };
  const plotHeight = height - padding.top - padding.bottom;
  const plotWidth = Math.max(containerWidth - padding.left - padding.right, 100);

  // Function to convert score to Y coordinate
  const getYCoord = (score: number) => {
    const clampedScore = Math.min(Math.max(score, minScore), maxScore);
    const y = padding.top + plotHeight - ((clampedScore - minScore) / (maxScore - minScore)) * plotHeight;
    return Math.min(Math.max(y, padding.top), padding.top + plotHeight);
  };

  // Function to convert index to X coordinate
  const getXCoord = (index: number, total: number) => {
    if (total === 1) return padding.left + plotWidth / 2;
    return padding.left + (index / (total - 1)) * plotWidth;
  };

  // Get aligned data by subject (for multi-subject comparison)
  const getAlignedDataBySubject = () => {
    // Group by subject first
    const rawGrouped: Record<string, any[]> = {};
    validData.forEach((point: any) => {
      const subjectKey = point.subjectName || point.subjectId || 'unknown';
      if (!rawGrouped[subjectKey]) {
        rawGrouped[subjectKey] = [];
      }
      rawGrouped[subjectKey].push(point);
    });
    
    // Sort each subject's data by date
    Object.keys(rawGrouped).forEach(subject => {
      rawGrouped[subject].sort((a, b) => {
        const dateA = new Date(a.x);
        const dateB = new Date(b.x);
        return dateA.getTime() - dateB.getTime();
      });
    });
    
    // Align data by assessment index (1st assessment, 2nd assessment, etc.)
    const alignedGrouped: Record<string, { x: number; y: number }[]> = {};
    const maxAssessments = Math.max(...Object.values(rawGrouped).map(arr => arr.length));
    
    Object.entries(rawGrouped).forEach(([subjectName, subjectData]) => {
      alignedGrouped[subjectName] = [];
      for (let i = 0; i < maxAssessments; i++) {
        if (i < subjectData.length) {
          alignedGrouped[subjectName].push({
            x: i,
            y: subjectData[i].y
          });
        } else {
          alignedGrouped[subjectName].push({ x: i, y: null as any });
        }
      }
    });
    
    return alignedGrouped;
  };

  // Get aligned data for multi-subject comparison
  const alignedGroupedData = getAlignedDataBySubject();

  // Generate Y-axis ticks from 0 to 100 in steps of 5
  const yAxisTicks = [];
  for (let i = 0; i <= 100; i += 5) {
    yAxisTicks.push(i);
  }

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <svg className="w-full h-full" style={{ overflow: 'visible' }}>
        {/* Y-axis labels - every 5 units */}
        {yAxisTicks.map(score => (
          <text 
            key={score} 
            x={padding.left - 5} 
            y={getYCoord(score)} 
            fontSize="8" 
            fill="#64748b" 
            textAnchor="end" 
            dominantBaseline="middle"
          >
            {score}
          </text>
        ))}
        
        {/* Grid lines - every 5 units, slightly more visible */}
        {yAxisTicks.map(score => (
          <line
            key={score}
            x1={padding.left}
            y1={getYCoord(score)}
            x2={padding.left + plotWidth}
            y2={getYCoord(score)}
            stroke="#cbd5e1"
            strokeWidth="0.8"
            strokeDasharray="3 3"
          />
        ))}
        
        {/* X-axis line */}
        <line
          x1={padding.left}
          y1={getYCoord(0)}
          x2={padding.left + plotWidth}
          y2={getYCoord(0)}
          stroke="#94a3b8"
          strokeWidth="1.2"
        />
        
        {/* X-axis labels - Assessment numbers for aligned view */}
        {validData.length > 0 && (
          <>
            <text x={padding.left} y={getYCoord(0) + 18} fontSize="10" fill="#64748b" textAnchor="middle">
              Assessment 1
            </text>
            <text x={padding.left + plotWidth / 2} y={getYCoord(0) + 18} fontSize="10" fill="#64748b" textAnchor="middle">
              Mid
            </text>
            <text x={padding.left + plotWidth} y={getYCoord(0) + 18} fontSize="10" fill="#64748b" textAnchor="middle">
              Assessment N
            </text>
          </>
        )}
        
        {/* Multiple subject lines - ALL subjects (always show all) */}
        {Object.entries(alignedGroupedData).map(([subjectName, subjectData], idx) => {
          const color = subjectColorMap[subjectName] || getSubjectColor(subjectName, idx);
          // Filter out null y values and create points
          const validPoints = subjectData.filter((p: any) => p.y !== null && !isNaN(p.y));
          const totalValidPoints = validPoints.length;
          
          const points = validPoints.map((point: any, pointIdx: number) => {
            const x = getXCoord(pointIdx, totalValidPoints - 1);
            const y = getYCoord(point.y);
            return `${x},${y}`;
          }).join(' ');
          
          if (points && validPoints.length > 1) {
            return (
              <polyline
                key={subjectName}
                points={points}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          }
          return null;
        })}
        
        {/* Prediction line (only for single subject view - when a subject is selected) */}
        {predictions && predictions.length > 0 && (
          <polyline
            points={predictions.map((point: any, i: number) => {
              const index = validData.length + i;
              const totalPoints = validData.length + predictions.length;
              const x = getXCoord(index, totalPoints);
              const y = getYCoord(point.y);
              return `${x},${y}`;
            }).join(' ')}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2"
            strokeDasharray="5 5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        
        {/* Data points (dots) for all subjects */}
        {Object.entries(alignedGroupedData).map(([subjectName, subjectData], idx) => {
          const color = subjectColorMap[subjectName] || getSubjectColor(subjectName, idx);
          const validPoints = subjectData.filter((p: any) => p.y !== null && !isNaN(p.y));
          const totalValidPoints = validPoints.length;
          
          return validPoints.map((point: any, pointIdx: number) => {
            const shouldShow = pointIdx === 0 || pointIdx === validPoints.length - 1 || pointIdx % 5 === 0;
            if (!shouldShow) return null;
            
            const x = getXCoord(pointIdx, totalValidPoints - 1);
            const y = getYCoord(point.y);
            
            return (
              <circle
                key={`dot-${subjectName}-${pointIdx}`}
                cx={x}
                cy={y}
                r="4"
                fill={color}
                stroke="white"
                strokeWidth="2"
                cursor="pointer"
              />
            );
          });
        })}
      </svg>
    </div>
  );
};

export const LearningJourney = ({
  data,
  selectedSubject,
  zoomRange,
  onZoomChange,
  onSubjectChange,
  fullView = false,
}: LearningJourneyProps) => {
  const getZoomLabel = () => {
    if (zoomRange === '30days') return 'Last 30 Days';
    if (zoomRange === '90days') return 'Last 90 Days';
    return 'All Time';
  };

  // Safely extract timeline data
  const timelineData = data?.timeline || [];
  
  // Calculate trend summary - show overall stats
  const firstScore = timelineData.length > 0 ? Number(timelineData[0]?.score) || 0 : 0;
  const lastScore = timelineData.length > 0 ? Number(timelineData[timelineData.length - 1]?.score) || 0 : 0;
  const improvement = lastScore - firstScore;
  const isImproving = improvement > 0;
  
  // Get unique subjects for legend (dynamically from data - ALWAYS show legend)
  const uniqueSubjects = [...new Set(timelineData.map(point => (point as any).subjectName).filter(Boolean))];

  // Build subject color map dynamically
  const subjectColorMap: Record<string, string> = {};
  uniqueSubjects.forEach((subject, index) => {
    subjectColorMap[subject] = getSubjectColor(subject, index);
  });

  // Format data for chart - preserve original dates
  const chartData = timelineData
    .filter(point => point && typeof point.score === 'number' && !isNaN(point.score))
    .map(point => ({
      x: point.date,
      y: point.score,
      subjectId: (point as any).subjectId,
      subjectName: (point as any).subjectName,
    }));

  const predictionsData = (data?.predictions || [])
    .filter(pred => pred && typeof pred.score === 'number' && !isNaN(pred.score))
    .map(pred => ({
      x: pred.date,
      y: pred.score,
    }));

  // Build subject options dynamically from data.subjects (not hardcoded)
  const subjectOptions = [
    { value: '', label: 'All Subjects' },
    ...(data?.subjects || []).map(subject => ({ value: subject.id, label: subject.name }))
  ];

  // Show empty state if no valid timeline data
  if (chartData.length === 0) {
    return (
      <Card variant="elevated" className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <ArrowTrendingUpIcon className="w-6 h-6 text-primary" />
              Learning Journey
            </h3>
            <p className="text-sm text-text-secondary mt-1">
              How scores have changed over time
            </p>
          </div>
        </div>
        <div className="flex items-center justify-center h-64 text-text-secondary">
          <div className="text-center">
            <p>No valid trajectory data available</p>
            <p className="text-sm mt-2">Complete assessments to see your learning journey</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card variant="elevated" className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <ArrowTrendingUpIcon className="w-6 h-6 text-primary" />
            Learning Journey
          </h3>
          <p className="text-sm text-text-secondary mt-1">
            Subject performance comparison (aligned by assessment number)
          </p>
        </div>

        <div className="flex gap-3">
          {/* Subject Selector - dynamically populated */}
          <Select
            value={selectedSubject || 'all'}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onSubjectChange(e.target.value)}
            options={subjectOptions}
            className="w-40"
            placeholder="Select subject"
          />

          {/* Zoom Controls */}
          <div className="flex gap-1 bg-surface-1 rounded-lg p-1">
            <button
              onClick={() => onZoomChange('30days')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${
                zoomRange === '30days' ? 'bg-primary text-white' : 'hover:bg-surface-2'
              }`}
            >
              30d
            </button>
            <button
              onClick={() => onZoomChange('90days')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${
                zoomRange === '90days' ? 'bg-primary text-white' : 'hover:bg-surface-2'
              }`}
            >
              90d
            </button>
            <button
              onClick={() => onZoomChange('all')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${
                zoomRange === 'all' ? 'bg-primary text-white' : 'hover:bg-surface-2'
              }`}
            >
              All
            </button>
          </div>
        </div>
      </div>

      {/* Subject Legend - ALWAYS visible (beautiful and consistent) */}
      {uniqueSubjects.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-4 pb-3 border-b border-border">
          <div className="text-xs text-text-secondary mr-2">Subjects:</div>
          {uniqueSubjects.map((subject) => (
            <div key={subject} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: subjectColorMap[subject] }}
              />
              <span className="text-xs text-text-secondary">{subject}</span>
            </div>
          ))}
          <div className="text-xs text-text-secondary ml-auto">
            * All curves start from their first assessment
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="relative w-full" style={{ height: fullView ? '400px' : '300px' }}>
        <SimpleLineChart 
          data={chartData}
          predictions={predictionsData}
          height={fullView ? 400 : 300}
          subjectColorMap={subjectColorMap}
          uniqueSubjects={uniqueSubjects}
        />
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-4 border-t border-border">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isImproving ? 'bg-success/10' : 'bg-warning/10'}`}>
            <ArrowTrendingUpIcon className={`w-5 h-5 ${isImproving ? 'text-success' : 'text-warning rotate-180'}`} />
          </div>
          <div>
            <div className="text-sm text-text-secondary">Overall Trend</div>
            <div className={`font-semibold ${isImproving ? 'text-success' : 'text-warning'}`}>
              {isImproving ? `+${Math.abs(improvement)}% improvement` : `${Math.abs(improvement)}% decline`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <TrophyIcon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <div className="text-sm text-text-secondary">Current Average</div>
            <div className="font-semibold">{Math.round(lastScore)}%</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-surface-2">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm text-text-secondary">Viewing</div>
            <div className="font-semibold">{getZoomLabel()}</div>
          </div>
        </div>
      </div>

      {/* Milestone Markers */}
      {data?.milestones && data.milestones.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="text-sm font-semibold mb-2">🏆 Key Moments</div>
          <div className="flex flex-wrap gap-2">
            {data.milestones.map((milestone, idx) => (
              <Badge key={idx} color="primary" size="sm">
                {milestone.emoji} {milestone.title}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};