import { useState } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Switch } from '../../../../components/ui/primitives/Switch';
import { Alert } from '../../../../components/ui/primitives/Alert';
import { ThresholdSlider } from './ThresholdSlider';
import { ThresholdPreview } from './ThresholdPreview';
import { ImpactSimulator } from './ImpactSimulator';
import { 
  ExclamationTriangleIcon,
  AcademicCapIcon,
  ChartBarIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

interface AlertThresholdsProps {
  thresholds: any;
  onUpdate: (thresholds: any) => Promise<void>;
}

export const AlertThresholds = ({ thresholds, onUpdate }: AlertThresholdsProps) => {
  const [localThresholds, setLocalThresholds] = useState(thresholds);
  const [isSimulating, setIsSimulating] = useState(false);
  const [showImpact, setShowImpact] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleUpdate = async () => {
    await onUpdate(localThresholds);
  };

  const resetToDefaults = () => {
    setLocalThresholds({
      riskProbability: { low: 0.3, medium: 0.6, high: 0.8, enabled: true },
      zScore: { low: -1, medium: -1.5, high: -2, enabled: true },
      percentile: { low: 30, medium: 20, high: 10, enabled: true },
      trend: { low: -5, medium: -10, high: -15, enabled: true },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <ExclamationTriangleIcon className="w-6 h-6 text-primary" />
            Alert Rules
          </h2>
          <p className="text-text-secondary mt-1">
            Define what counts as "at-risk," "needs attention," and "critical." These rules determine when alerts are triggered.
          </p>
        </div>
      </Card>

      {/* Info Alert */}
      <Alert variant="info">
        <strong>💡 Tip:</strong> Start with the defaults and adjust based on your school's needs. Lower thresholds create more alerts; higher thresholds create fewer.
      </Alert>

      {/* Risk Probability */}
      <Card variant="elevated">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Risk Level</h3>
              <p className="text-sm text-text-secondary">
                How likely a student is to fall behind
              </p>
            </div>
            <Switch
              checked={localThresholds.riskProbability.enabled}
              onChange={(checked) => setLocalThresholds({
                ...localThresholds,
                riskProbability: { ...localThresholds.riskProbability, enabled: checked }
              })}
              label="Enable"
              labelPosition="right" description={''}            />
          </div>
          
          <div className="space-y-4">
            <ThresholdSlider
              label="⚠️ High Risk (Urgent)"
              value={localThresholds.riskProbability.high}
              min={0}
              max={1}
              step={0.05}
              onChange={(val) => setLocalThresholds({
                ...localThresholds,
                riskProbability: { ...localThresholds.riskProbability, high: val }
              })}
              description="Students above this need immediate help"
              color="danger"
            />
            
            <ThresholdSlider
              label="🟡 Medium Risk (Watch)"
              value={localThresholds.riskProbability.medium}
              min={0}
              max={1}
              step={0.05}
              onChange={(val) => setLocalThresholds({
                ...localThresholds,
                riskProbability: { ...localThresholds.riskProbability, medium: val }
              })}
              description="Students above this need regular check-ins"
              color="warning"
            />
            
            <ThresholdSlider
              label="🟢 Low Risk (Monitor)"
              value={localThresholds.riskProbability.low}
              min={0}
              max={1}
              step={0.05}
              onChange={(val) => setLocalThresholds({
                ...localThresholds,
                riskProbability: { ...localThresholds.riskProbability, low: val }
              })}
              description="Students above this are generally on track"
              color="success"
            />
          </div>
        </div>
      </Card>

      {/* Z-Score (Compared to Class) */}
      <Card variant="elevated">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Compared to Class</h3>
              <p className="text-sm text-text-secondary">
                How far below average before we worry
              </p>
            </div>
            <Switch
              checked={localThresholds.zScore.enabled}
              onChange={(checked) => setLocalThresholds({
                ...localThresholds,
                zScore: { ...localThresholds.zScore, enabled: checked }
              })}
              label="Enable"
              labelPosition="right" description={''}            />
          </div>
          
          <div className="space-y-4">
            <ThresholdSlider
              label="⚠️ Critical"
              value={localThresholds.zScore.high}
              min={-3}
              max={0}
              step={0.1}
              onChange={(val) => setLocalThresholds({
                ...localThresholds,
                zScore: { ...localThresholds.zScore, high: val }
              })}
              description="More than X standard deviations below average"
              color="danger"
              invert
            />
            
            <ThresholdSlider
              label="🟡 Needs Attention"
              value={localThresholds.zScore.medium}
              min={-3}
              max={0}
              step={0.1}
              onChange={(val) => setLocalThresholds({
                ...localThresholds,
                zScore: { ...localThresholds.zScore, medium: val }
              })}
              description="More than X standard deviations below average"
              color="warning"
              invert
            />
          </div>
        </div>
      </Card>

      {/* Trend (Improvement/Decline) */}
      <Card variant="elevated">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Trend Direction</h3>
              <p className="text-sm text-text-secondary">
                How much decline triggers an alert
              </p>
            </div>
            <Switch
              checked={localThresholds.trend.enabled}
              onChange={(checked) => setLocalThresholds({
                ...localThresholds,
                trend: { ...localThresholds.trend, enabled: checked }
              })}
              label="Enable"
              labelPosition="right" description={''}            />
          </div>
          
          <ThresholdSlider
            label="⚠️ Critical Decline"
            value={localThresholds.trend.high}
            min={-20}
            max={0}
            step={1}
            onChange={(val) => setLocalThresholds({
              ...localThresholds,
              trend: { ...localThresholds.trend, high: val }
            })}
            description="Dropped by X% or more"
            color="danger"
            invert
          />
          
          <ThresholdSlider
            label="🟡 Concerning Decline"
            value={localThresholds.trend.medium}
            min={-20}
            max={0}
            step={1}
            onChange={(val) => setLocalThresholds({
              ...localThresholds,
              trend: { ...localThresholds.trend, medium: val }
            })}
            description="Dropped by X% or more"
            color="warning"
            invert
          />
        </div>
      </Card>

      {/* Preview Section */}
      <Card variant="elevated">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <ChartBarIcon className="w-5 h-5 text-primary" />
              Alert Preview
            </h3>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? 'Hide Preview' : 'See Preview'}
            </Button>
          </div>
          
          {showPreview && (
            <ThresholdPreview thresholds={localThresholds} />
          )}
        </div>
      </Card>

      {/* Impact Simulator */}
      <Card variant="elevated">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <ArrowPathIcon className="w-5 h-5 text-primary" />
              Impact Simulator
            </h3>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowImpact(!showImpact)}
            >
              {showImpact ? 'Hide Simulator' : 'Run Simulation'}
            </Button>
          </div>
          
          {showImpact && (
            <ImpactSimulator thresholds={localThresholds} />
          )}
        </div>
      </Card>

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        <Button variant="ghost" onClick={resetToDefaults}>
          Reset to Defaults
        </Button>
        <Button variant="primary" onClick={handleUpdate}>
          Save Alert Rules
        </Button>
      </div>
    </div>
  );
};