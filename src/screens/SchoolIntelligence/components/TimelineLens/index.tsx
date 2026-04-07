import { useState } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Button } from '../../../../components/ui/primitives/Button';
import { LineChart } from '../../../../components/charts/LineChart';
import { CalendarIcon, FlagIcon, ArrowTrendingUpIcon } from '@heroicons/react/24/outline';

interface TimelineLensProps {
  data: {
    timeline: Array<{ date: string; score: number }>;
    predictions: Array<{ date: string; score: number }>;
    events: Array<{ date: string; title: string; type: string }>;
    summary: {
      overallChange: number;
      bestScore: number;
      worstScore: number;
      currentScore: number;
      predictedNext: number;
    };
  };
}

export const TimelineLens = ({ data }: TimelineLensProps) => {
  const [zoomRange, setZoomRange] = useState<'year' | 'semester' | 'term'>('year');
  const [hoveredPoint, setHoveredPoint] = useState<{ date: string; score: number } | null>(null);

  const chartData = data.timeline.map(point => ({ name: point.date, value: point.score }));
  const predictionData = data.predictions.map(pred => ({ name: pred.date, value: pred.score, prediction: true }));

  const isImproving = data.summary.overallChange > 0;

  // Helper to get badge color based on event type
  const getEventBadgeColor = (type: string): 'success' | 'warning' | 'danger' | 'neutral' => {
    if (type === 'milestone' || type === 'assessment') return 'success';
    if (type === 'event') return 'neutral';
    if (type === 'initiative' || type === 'development') return 'warning';
    if (type === 'break') return 'neutral';
    return 'neutral';
  };

  // Helper to get event label
  const getEventLabel = (type: string): string => {
    if (type === 'milestone') return '🎯 Milestone';
    if (type === 'assessment') return '📝 Assessment';
    if (type === 'initiative') return '🚀 Initiative';
    if (type === 'development') return '📚 Development';
    if (type === 'break') return '🌴 Break';
    return '📌 Event';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-primary" />
            School Journey
          </h2>
          <p className="text-text-secondary">How our school has grown over time</p>
        </div>
        <div className="flex gap-1 bg-surface-1 rounded-lg p-1">
          <Button
            size="sm"
            variant={zoomRange === 'term' ? 'primary' : 'secondary'}
            onClick={() => setZoomRange('term')}
          >
            Term
          </Button>
          <Button
            size="sm"
            variant={zoomRange === 'semester' ? 'primary' : 'secondary'}
            onClick={() => setZoomRange('semester')}
          >
            Semester
          </Button>
          <Button
            size="sm"
            variant={zoomRange === 'year' ? 'primary' : 'secondary'}
            onClick={() => setZoomRange('year')}
          >
            Year
          </Button>
        </div>
      </div>

      {/* Chart */}
      <Card variant="elevated" className="p-6">
        <div className="relative" style={{ height: '400px' }}>
          <LineChart
            data={[...chartData, ...predictionData]}
            height={400}
            showPrediction={true}
            onPointClick={(point) => {
              const found = data.timeline.find(t => t.date === point.name);
              if (found) setHoveredPoint({ date: found.date, score: found.score });
            }}
          />
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-6 pt-6 border-t border-border">
          <div className="text-center">
            <div className="text-sm text-text-secondary">Overall Change</div>
            <div className={`text-2xl font-bold flex items-center justify-center gap-1 ${isImproving ? 'text-success' : 'text-danger'}`}>
              {isImproving ? `+${data.summary.overallChange}%` : `${data.summary.overallChange}%`}
              <ArrowTrendingUpIcon className={`w-4 h-4 ${isImproving ? '' : 'rotate-180'}`} />
            </div>
            <div className="text-xs text-text-secondary mt-1">
              {isImproving ? 'Improving' : 'Declining'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-text-secondary">Best Score</div>
            <div className="text-2xl font-bold text-success">{data.summary.bestScore}%</div>
            <div className="text-xs text-text-secondary mt-1">Peak performance</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-text-secondary">Current Average</div>
            <div className="text-2xl font-bold">{data.summary.currentScore}%</div>
            <div className="text-xs text-text-secondary mt-1">Latest assessment</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-text-secondary">Predicted Next</div>
            <div className="text-2xl font-bold text-primary">{data.summary.predictedNext}%</div>
            <div className="text-xs text-text-secondary mt-1">
              {data.summary.predictedNext > data.summary.currentScore ? 'Expected to improve' : 'Stable'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-text-secondary">Trend Direction</div>
            <div className="text-2xl font-bold flex items-center justify-center gap-1">
              {isImproving ? '📈 Upward' : '📉 Downward'}
              <ArrowTrendingUpIcon className={`w-4 h-4 ${isImproving ? 'text-success' : 'text-danger rotate-180'}`} />
            </div>
          </div>
        </div>
      </Card>

      {/* Key Events Timeline */}
      <Card variant="elevated">
        <div className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <FlagIcon className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Key Moments in Our Journey</h3>
            <Button size="sm" variant="ghost" className="ml-auto">
              <CalendarIcon className="w-4 h-4 mr-1" />
              View All
            </Button>
          </div>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
            <div className="space-y-4">
              {data.events.map((event, idx) => (
                <div key={idx} className="relative pl-10">
                  <div className="absolute left-2 top-1 w-4 h-4 rounded-full bg-primary ring-4 ring-primary/20" />
                  <div className="flex items-center gap-3 flex-wrap">
                    <Badge color={getEventBadgeColor(event.type)} size="sm">
                      {getEventLabel(event.type)}
                    </Badge>
                    <span className="text-sm text-text-secondary flex items-center gap-1">
                      <CalendarIcon className="w-3 h-3" />
                      {event.date}
                    </span>
                    <span className="font-medium">{event.title}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Hover Tooltip */}
      {hoveredPoint && (
        <div className="fixed bg-surface-2 p-3 rounded-lg shadow-lg z-50">
          <div className="font-semibold">{hoveredPoint.date}</div>
          <div>School average: {hoveredPoint.score}%</div>
        </div>
      )}
    </div>
  );
};