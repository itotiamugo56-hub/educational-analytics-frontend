import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';
import { Avatar } from '../../../../components/ui/primitives/Avatar';
import { Button } from '../../../../components/ui/primitives/Button';
import { UsersIcon, ChartBarIcon, LightBulbIcon } from '@heroicons/react/24/outline';

interface Cluster {
  id: string;
  name: string;
  size: number;
  averageScore: number;
  characteristics: string[];
  students: Array<{
    id: string;
    name: string;
    score: number;
  }>;
  recommendation: string;
}

interface PerformanceClustersProps {
  clusters: Cluster[];
  onStudentClick: (studentId: string) => void;
  fullView?: boolean;
}

export const PerformanceClusters = ({ clusters, onStudentClick, fullView = false }: PerformanceClustersProps) => {
  const [selectedCluster, setSelectedCluster] = useState<string | null>(null);

  const getClusterColor = (index: number) => {
    const colors = ['primary', 'success', 'warning', 'neutral', 'secondary'];
    return colors[index % colors.length];
  };

  return (
    <Card variant="elevated" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <UsersIcon className="w-6 h-6 text-primary" />
            Learning Groups
          </h3>
          <p className="text-sm text-text-secondary mt-1">
            Students with similar performance patterns
          </p>
        </div>
        <Badge color="neutral" size="sm">
          {clusters.length} natural groups found
        </Badge>
      </div>

      <div className={`grid ${fullView ? 'grid-cols-1 gap-6' : 'grid-cols-1 md:grid-cols-2 gap-4'}`}>
        {clusters.map((cluster, idx) => {
          const color = getClusterColor(idx);
          const isSelected = selectedCluster === cluster.id;

          return (
            <motion.div
              key={cluster.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card 
                variant="elevated"
                className={`overflow-hidden cursor-pointer transition-all ${
                  isSelected ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedCluster(isSelected ? null : cluster.id)}
              >
                {/* Cluster Header */}
                <div className={`p-4 bg-${color}/5 border-b border-${color}/20`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-lg">{cluster.name}</div>
                      <div className="text-sm text-text-secondary mt-1">
                        {cluster.size} students • Avg: {cluster.averageScore}%
                      </div>
                    </div>
                    <Badge color={color as any} size="md">
                      Group {idx + 1}
                    </Badge>
                  </div>
                </div>

                {/* Characteristics */}
                <div className="p-4 border-b border-border">
                  <div className="text-sm font-medium mb-2">Common traits:</div>
                  <div className="flex flex-wrap gap-2">
                    {cluster.characteristics.map((char, i) => (
                      <Badge key={i} color="neutral" size="sm">
                        {char}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Student List (expanded) */}
                {isSelected && (
                  <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
                    <div className="text-sm font-medium mb-2">Students in this group:</div>
                    {cluster.students.map((student) => (
                      <div
                        key={student.id}
                        className="flex items-center justify-between p-2 hover:bg-surface-1 rounded-lg cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          onStudentClick(student.id);
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar fallback={student.name.charAt(0)} size="sm" />
                          <span className="text-sm">{student.name}</span>
                        </div>
                        <span className="text-sm font-mono">{student.score}%</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Recommendation */}
                <div className={`p-4 ${isSelected ? 'bg-primary/5' : 'bg-surface-1'}`}>
                  <div className="flex items-start gap-2">
                    <LightBulbIcon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium">Suggested approach:</div>
                      <div className="text-sm text-text-secondary">{cluster.recommendation}</div>
                    </div>
                  </div>
                </div>

                {/* Quick Action */}
                {isSelected && (
                  <div className="p-4 border-t border-border">
                    <Button size="sm" variant="primary" fullWidth>
                      Create study plan for this group
                    </Button>
                  </div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Summary Insight */}
      {fullView && clusters.length > 0 && (
        <div className="mt-6 p-4 bg-primary/5 rounded-lg">
          <div className="flex items-start gap-3">
            <ChartBarIcon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="font-medium">Classroom insight</div>
              <div className="text-sm text-text-secondary mt-1">
                Your class has {clusters.length} distinct learning groups. 
                {clusters[0]?.size > clusters[1]?.size ? 
                  ` Most students (${clusters[0].size}) are in "${clusters[0].name}".` : 
                  ` Students are evenly distributed across groups.`}
                Consider grouping students by learning style for activities.
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};