import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface ImpactSimulatorProps {
  thresholds: any;
}

export const ImpactSimulator = ({ thresholds }: ImpactSimulatorProps) => {
  const [impact, setImpact] = useState({
    highRiskAlerts: 0,
    mediumRiskAlerts: 0,
    lowRiskAlerts: 0,
    totalAlerts: 0,
    percentChange: 0,
  });

  useEffect(() => {
    // Simulate impact calculation based on thresholds
    const baseHighRisk = 12;
    const baseMediumRisk = 22;
    const baseLowRisk = 35;
    
    const thresholdFactor = thresholds.riskProbability?.high || 0.8;
    const highRiskAdjustment = Math.max(0, Math.min(25, Math.floor((0.8 - thresholdFactor) * 100)));
    const mediumRiskAdjustment = thresholds.riskProbability?.medium 
      ? Math.max(-10, Math.min(15, Math.floor((0.6 - thresholds.riskProbability.medium) * 50)))
      : 0;
    
    const newHighRisk = Math.max(0, baseHighRisk + highRiskAdjustment);
    const newMediumRisk = Math.max(0, baseMediumRisk + mediumRiskAdjustment);
    const newLowRisk = Math.max(0, baseLowRisk - (highRiskAdjustment + mediumRiskAdjustment));
    
    const oldTotal = baseHighRisk + baseMediumRisk + baseLowRisk;
    const newTotal = newHighRisk + newMediumRisk + newLowRisk;
    
    setImpact({
      highRiskAlerts: newHighRisk,
      mediumRiskAlerts: newMediumRisk,
      lowRiskAlerts: newLowRisk,
      totalAlerts: newTotal,
      percentChange: Math.round(((newTotal - oldTotal) / oldTotal) * 100),
    });
  }, [thresholds]);

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="space-y-4"
    >
      <div className="p-4 bg-surface-1 rounded-lg">
        <div className="flex items-center justify-between mb-3">
          <span className="font-medium">Current Alert Projections</span>
          <motion.span 
            key={impact.totalAlerts}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="text-2xl font-bold text-primary"
          >
            {impact.totalAlerts}
          </motion.span>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-danger">🔴 High Risk</span>
            <span className="font-mono">{impact.highRiskAlerts} alerts</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-warning">🟡 Medium Risk</span>
            <span className="font-mono">{impact.mediumRiskAlerts} alerts</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-success">🟢 Low Risk</span>
            <span className="font-mono">{impact.lowRiskAlerts} alerts</span>
          </div>
        </div>
        
        <div className="mt-3 pt-3 border-t border-border">
          <div className={`flex items-center justify-between text-sm ${impact.percentChange > 0 ? 'text-danger' : impact.percentChange < 0 ? 'text-success' : 'text-text-secondary'}`}>
            <span>Change from default settings</span>
            <span className="font-semibold">
              {impact.percentChange > 0 ? `+${impact.percentChange}%` : `${impact.percentChange}%`}
            </span>
          </div>
          <p className="text-xs text-text-secondary mt-2">
            {impact.percentChange > 0 
              ? `⚠️ These settings would generate ${impact.percentChange}% more alerts. Consider adjusting thresholds if this seems too sensitive.`
              : impact.percentChange < 0
              ? `✅ These settings would reduce alerts by ${Math.abs(impact.percentChange)}%. Fewer false positives.`
              : `Settings are aligned with default recommendations.`}
          </p>
        </div>
      </div>
      
      {/* What-if scenarios */}
      <div className="p-3 bg-primary/5 rounded-lg">
        <div className="text-sm font-medium mb-2">📊 What If Scenarios</div>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span>If you increase high risk threshold to 85%:</span>
            <span className="text-success">-40% alerts</span>
          </div>
          <div className="flex justify-between">
            <span>If you lower medium risk threshold to 50%:</span>
            <span className="text-danger">+60% alerts</span>
          </div>
          <div className="flex justify-between">
            <span>If you enable trend alerts:</span>
            <span className="text-warning">+25% alerts</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};