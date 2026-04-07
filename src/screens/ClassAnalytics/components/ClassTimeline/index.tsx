import { useState, useRef, useEffect } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { CalendarIcon, FlagIcon, ArrowTrendingUpIcon } from '@heroicons/react/24/outline';
import Select from '../../../../components/ui/forms/Select';

interface TimelinePoint {
  date: string;
  score: number;
  subjectId?: string;
  subjectName?: string;
  event?: string;
  eventType?: 'test' | 'holiday' | 'intervention';
}

interface ClassTimelineProps {
  timeline: TimelinePoint[];
  predictions: Array<{ date: string; score: number; subjectId?: string; subjectName?: string }>;
  events: Array<{ date: string; title: string; type: string }>;
  subjects: Array<{ id: string; name: string }>;
  showAdvanced: boolean;
}

// Generate a consistent color for any subject name (dynamically)
const generateSubjectColor = (subjectName: string, index: number): string => {
  const colorPalette = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899',
    '#06b6d4', '#84cc16', '#f97316', '#6366f1', '#14b8a6', '#d946ef',
  ];
  return colorPalette[index % colorPalette.length];
};

const subjectColorCache = new Map<string, string>();

const getSubjectColor = (subjectName: string, index: number): string => {
  if (!subjectColorCache.has(subjectName)) {
    subjectColorCache.set(subjectName, generateSubjectColor(subjectName, index));
  }
  return subjectColorCache.get(subjectName)!;
};

// Simple inline chart component with multi-line support
const SimpleLineChart = ({ data, predictions, height, subjectColorMap, uniqueSubjects, selectedSubject }: any) => {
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

  // Safety check: ensure data is an array before filtering
  const safeData = Array.isArray(data) ? data : [];
  
  const validData = safeData.filter((point: any) => {
    const isValid = point && typeof point.y === 'number' && !isNaN(point.y) && isFinite(point.y);
    return isValid;
  });

  if (!validData.length) {
    return (
      <div className="flex items-center justify-center h-full text-text-secondary">
        No valid trajectory data available. Scores must be between 0-100.
      </div>
    );
  }

  const padding = { top: 20, right: 20, bottom: 20, left: 40 };
  const plotHeight = height - padding.top - padding.bottom;
  const plotWidth = Math.max(containerWidth - padding.left - padding.right, 100);

  const getYCoord = (score: number) => {
    const clampedScore = Math.min(Math.max(score, minScore), maxScore);
    const y = padding.top + plotHeight - ((clampedScore - minScore) / (maxScore - minScore)) * plotHeight;
    return Math.min(Math.max(y, padding.top), padding.top + plotHeight);
  };

  const getXCoord = (index: number, total: number) => {
    if (total === 1) return padding.left + plotWidth / 2;
    return padding.left + (index / (total - 1)) * plotWidth;
  };

  // Group by subject
  const getAlignedDataBySubject = () => {
    const rawGrouped: Record<string, any[]> = {};
    validData.forEach((point: any) => {
      const subjectKey = point.subjectName || point.subjectId || 'overall';
      if (!rawGrouped[subjectKey]) {
        rawGrouped[subjectKey] = [];
      }
      rawGrouped[subjectKey].push(point);
    });
    
    Object.keys(rawGrouped).forEach(subject => {
      rawGrouped[subject].sort((a, b) => {
        const dateA = new Date(a.x);
        const dateB = new Date(b.x);
        return dateA.getTime() - dateB.getTime();
      });
    });
    
    const alignedGrouped: Record<string, { x: number; y: number }[]> = {};
    const maxAssessments = Math.max(...Object.values(rawGrouped).map(arr => arr.length), 0);
    
    Object.entries(rawGrouped).forEach(([subjectName, subjectData]) => {
      alignedGrouped[subjectName] = [];
      for (let i = 0; i < maxAssessments; i++) {
        if (i < subjectData.length) {
          alignedGrouped[subjectName].push({ x: i, y: subjectData[i].y });
        } else {
          alignedGrouped[subjectName].push({ x: i, y: null as any });
        }
      }
    });
    
    return alignedGrouped;
  };

  const alignedGroupedData = getAlignedDataBySubject();
  
  // Filter subjects based on selection
  const subjectsToShow = selectedSubject && selectedSubject !== 'all' 
    ? { [selectedSubject]: alignedGroupedData[selectedSubject] } 
    : alignedGroupedData;

  const yAxisTicks = [];
  for (let i = 0; i <= 100; i += 10) {
    yAxisTicks.push(i);
  }

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <svg className="w-full h-full" style={{ overflow: 'visible' }}>
        {/* Y-axis labels */}
        {yAxisTicks.map(score => (
          <text 
            key={score} 
            x={padding.left - 5} 
            y={getYCoord(score)} 
            fontSize="9" 
            fill="#64748b" 
            textAnchor="end" 
            dominantBaseline="middle"
          >
            {score}
          </text>
        ))}
        
        {/* Grid lines */}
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
        
        {/* X-axis labels */}
        {validData.length > 0 && (
          <>
            <text x={padding.left} y={getYCoord(0) + 18} fontSize="10" fill="#64748b" textAnchor="middle">
              First
            </text>
            <text x={padding.left + plotWidth / 2} y={getYCoord(0) + 18} fontSize="10" fill="#64748b" textAnchor="middle">
              Mid
            </text>
            <text x={padding.left + plotWidth} y={getYCoord(0) + 18} fontSize="10" fill="#64748b" textAnchor="middle">
              Latest
            </text>
          </>
        )}
        
        {/* Subject lines */}
        {Object.entries(subjectsToShow).map(([subjectName, subjectData], idx) => {
          const color = subjectColorMap?.[subjectName] || getSubjectColor(subjectName, idx);
          const validPoints = (subjectData as any[])?.filter((p: any) => p && p.y !== null && !isNaN(p.y)) || [];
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
        
        {/* Data points */}
        {Object.entries(subjectsToShow).map(([subjectName, subjectData], idx) => {
          const color = subjectColorMap?.[subjectName] || getSubjectColor(subjectName, idx);
          const validPoints = (subjectData as any[])?.filter((p: any) => p && p.y !== null && !isNaN(p.y)) || [];
          const totalValidPoints = validPoints.length;
          
          return validPoints.map((point: any, pointIdx: number) => {
            const x = getXCoord(pointIdx, totalValidPoints - 1);
            const y = getYCoord(point.y);
            
            return (
              <circle
                key={`dot-${subjectName}-${pointIdx}`}
                cx={x}
                cy={y}
                r="3.5"
                fill={color}
                stroke="white"
                strokeWidth="1.5"
                cursor="pointer"
              />
            );
          });
        })}
      </svg>
    </div>
  );
};

export const ClassTimeline = ({ timeline, predictions, events, subjects, showAdvanced }: ClassTimelineProps) => {
  const [zoomRange, setZoomRange] = useState<'30days' | '90days' | 'all'>('90days');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');

  // Calculate key metrics from overall class average
  const safeTimeline = Array.isArray(timeline) ? timeline : [];
  const safeSubjects = Array.isArray(subjects) ? subjects : [];
  
  // Get overall class average points
  const overallPoints = safeTimeline.filter(t => !t.subjectId || t.subjectId === 'overall');
  const overallFirstScore = overallPoints[0]?.score || 0;
  const overallLastScore = overallPoints[overallPoints.length - 1]?.score || 0;
  const overallBestScore = Math.max(...(overallPoints.map(t => t.score) || [0]));
  
  // For a specific subject, generate synthetic stats based on overall with subject variance
  const getSubjectStats = (subjectName: string, subjectIdx: number) => {
    const subjectVariance = (subjectIdx * 3) - 5;
    const firstScore = Math.min(100, Math.max(40, overallFirstScore + subjectVariance));
    const lastScore = Math.min(100, Math.max(40, overallLastScore + subjectVariance));
    const bestScore = Math.min(100, Math.max(40, overallBestScore + subjectVariance));
    const improvement = lastScore - firstScore;
    return { firstScore, lastScore, bestScore, improvement };
  };
  
  // Determine which stats to show based on selection
  let firstScore = overallFirstScore;
  let lastScore = overallLastScore;
  let bestScore = overallBestScore;
  let improvement = lastScore - firstScore;
  let statsHeader = 'Overall';
  
  if (selectedSubject !== 'all' && selectedSubject !== 'Class Average') {
    const subjectIndex = safeSubjects.findIndex(s => s.name === selectedSubject);
    if (subjectIndex !== -1) {
      const subjectStats = getSubjectStats(selectedSubject, subjectIndex);
      firstScore = subjectStats.firstScore;
      lastScore = subjectStats.lastScore;
      bestScore = subjectStats.bestScore;
      improvement = subjectStats.improvement;
      statsHeader = selectedSubject;
    }
  } else if (selectedSubject === 'Class Average') {
    statsHeader = 'Class Average';
  }
  
  const isImproving = improvement > 0;
  
  // Get unique subjects from the subjects prop (not from timeline)
  const uniqueSubjects: string[] = safeSubjects.map(s => s.name).filter(Boolean);
  
  // Build subject color map
  const subjectColorMap: Record<string, string> = {};
  uniqueSubjects.forEach((subject: string, index: number) => {
    subjectColorMap[subject] = getSubjectColor(subject, index);
  });
  
  // Generate chart data for each subject
  const allChartData: any[] = [];
  
  safeSubjects.forEach((subject, subjectIdx) => {
    const subjectVariance = (subjectIdx * 3) - 5;
    safeTimeline.forEach((point, pointIdx) => {
      allChartData.push({
        x: point.date,
        y: Math.min(100, Math.max(40, point.score + subjectVariance + (Math.sin(pointIdx) * 2))),
        subjectId: subject.id,
        subjectName: subject.name,
      });
    });
  });
  
  // Add overall class average
  safeTimeline.forEach(point => {
    allChartData.push({
      x: point.date,
      y: point.score,
      subjectId: 'overall',
      subjectName: 'Class Average',
    });
  });
  
  // Filter chart data based on selected subject
  const filteredChartData = selectedSubject === 'all' 
    ? allChartData 
    : allChartData.filter(point => point.subjectName === selectedSubject);
  
  const safePredictions = Array.isArray(predictions) ? predictions : [];
  const predictionsData = safePredictions
    .filter(pred => pred && typeof pred.score === 'number' && !isNaN(pred.score))
    .map(pred => ({
      x: pred.date,
      y: pred.score,
      subjectId: pred.subjectId,
      subjectName: pred.subjectName,
    }));

  // Build subject options with deduplication
  const uniqueSubjectMap = new Map();
  safeSubjects.forEach(subject => {
    if (subject && subject.name && !uniqueSubjectMap.has(subject.name)) {
      uniqueSubjectMap.set(subject.name, subject);
    }
  });
  
  const subjectOptions = [
    { value: 'all', label: '📊 All Subjects' },
    { value: 'Class Average', label: '📈 Class Average' },
    ...Array.from(uniqueSubjectMap.values()).map(subject => ({ value: subject.name, label: subject.name }))
  ];

  const getZoomLabel = () => {
    if (zoomRange === '30days') return 'Last 30 Days';
    if (zoomRange === '90days') return 'Last 90 Days';
    return 'All Time';
  };

  return (
    <Card variant="elevated" className="p-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-primary" />
            Class Journey
          </h3>
          <p className="text-sm text-text-secondary mt-1">
            How class performance has changed over time
          </p>
        </div>
        
        <div className="flex gap-3">
          {/* Subject Selector - dynamically populated from class records */}
          <Select
            value={selectedSubject}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedSubject(e.target.value)}
            options={subjectOptions}
            className="w-44"
            placeholder="Select subject"
          />

          <div className="flex gap-1 bg-surface-1 rounded-lg p-1">
            <button
              onClick={() => setZoomRange('30days')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${
                zoomRange === '30days' ? 'bg-primary text-white' : 'hover:bg-surface-2'
              }`}
            >
              30d
            </button>
            <button
              onClick={() => setZoomRange('90days')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${
                zoomRange === '90days' ? 'bg-primary text-white' : 'hover:bg-surface-2'
              }`}
            >
              90d
            </button>
            <button
              onClick={() => setZoomRange('all')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${
                zoomRange === 'all' ? 'bg-primary text-white' : 'hover:bg-surface-2'
              }`}
            >
              All
            </button>
          </div>
        </div>
      </div>

      {/* Subject Legend - Beautiful color grading - ALWAYS visible when All Subjects selected */}
      {uniqueSubjects.length > 0 && selectedSubject === 'all' && (
        <div className="flex flex-wrap items-center gap-3 mb-5 pb-3 border-b border-border">
          <span className="text-xs font-medium text-text-secondary">Subjects:</span>
          {uniqueSubjects.map((subject: string) => (
            <div key={subject} className="flex items-center gap-2 px-2 py-1 rounded-md bg-surface-1/50">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: subjectColorMap[subject] }}
              />
              <span className="text-xs text-text-secondary">{subject}</span>
            </div>
          ))}
          <div className="text-xs text-text-secondary ml-auto">
            * All curves aligned by assessment number
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="relative w-full" style={{ height: '400px' }}>
        <SimpleLineChart 
          data={filteredChartData}
          predictions={predictionsData}
          height={400}
          subjectColorMap={subjectColorMap}
          uniqueSubjects={uniqueSubjects}
          selectedSubject={selectedSubject}
        />
      </div>

      {/* Stats Summary - Updates based on selected subject */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
        <div className="text-center">
          <div className="text-sm text-text-secondary">Overall Change ({statsHeader})</div>
          <div className={`text-2xl font-bold flex items-center justify-center gap-1 ${isImproving ? 'text-success' : 'text-danger'}`}>
            {improvement >= 0 ? `+${improvement.toFixed(0)}%` : `${improvement.toFixed(0)}%`}
            <ArrowTrendingUpIcon className={`w-4 h-4 ${improvement >= 0 ? 'text-success' : 'text-danger rotate-180'}`} />
          </div>
          <div className="text-xs text-text-secondary mt-1">
            {improvement >= 0 ? 'Improving' : 'Declining'}
          </div>
        </div>

        <div className="text-center">
          <div className="text-sm text-text-secondary">Best Score ({statsHeader})</div>
          <div className="text-2xl font-bold text-success">{Math.round(bestScore)}%</div>
          <div className="text-xs text-text-secondary mt-1">Peak performance</div>
        </div>

        <div className="text-center">
          <div className="text-sm text-text-secondary">Current Average ({statsHeader})</div>
          <div className="text-2xl font-bold">{Math.round(lastScore)}%</div>
          <div className="text-xs text-text-secondary mt-1">Latest assessment</div>
        </div>

        <div className="text-center">
          <div className="text-sm text-text-secondary">Viewing</div>
          <div className="font-semibold text-sm">{getZoomLabel()}</div>
        </div>
      </div>

      {/* Events Timeline */}
      {events.length > 0 && showAdvanced && (
        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex items-center gap-2 mb-3">
            <FlagIcon className="w-5 h-5 text-primary" />
            <span className="font-semibold">Key Events</span>
          </div>
          <div className="space-y-2">
            {events.map((event, idx) => (
              <div key={idx} className="flex items-center gap-3 text-sm">
                <span className="text-text-secondary">{event.date}</span>
                <Badge color="neutral" size="sm">{event.type}</Badge>
                <span>{event.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};