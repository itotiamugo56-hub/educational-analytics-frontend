import { motion } from 'framer-motion';
import { InsightCard } from '../../dashboard/cards/InsightCard';
import { RecentCard } from '../../dashboard/cards/RecentCard';

interface Insight {
  id: string;
  title: string;
  description: string;
  chart?: string;
  trend?: number;
  value?: number;
}

interface RecentItem {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  type: string;
}

interface ExplorationZoneProps {
  insights: Insight[];
  recent: RecentItem[];
  expandedCards: string[];
  onExpandCard: (id: string) => void;
  onCardClick: (id: string) => void;
}

export const ExplorationZone = ({ 
  insights, 
  recent, 
  expandedCards, 
  onExpandCard, 
  onCardClick 
}: ExplorationZoneProps) => {
  return (
    <div className="space-y-6">
      {/* Insights Section */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Key Insights</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {insights.map((insight, idx) => (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <InsightCard
                insight={insight}
                expanded={expandedCards.includes(insight.id)}
                onExpand={() => onExpandCard(insight.id)}
                onClick={() => onCardClick(insight.id)}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        <div className="space-y-2">
          {recent.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <RecentCard item={item} onClick={() => onCardClick(item.id)} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};