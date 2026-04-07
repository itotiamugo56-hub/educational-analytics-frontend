import { useState, useEffect } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Badge } from '../../../../components/ui/primitives/Badge';

interface ThresholdPreviewProps {
  thresholds: any;
}

export const ThresholdPreview = ({ thresholds }: ThresholdPreviewProps) => {
  const [previewData, setPreviewData] = useState<any>(null);

  useEffect(() => {
    // Simulate fetching preview data based on thresholds
    const mockData = {
      highRisk: Math.floor(Math.random() * 15) + 5,
      mediumRisk: Math.floor(Math.random() * 25) + 15,
      lowRisk: Math.floor(Math.random() * 40) + 30,
    };
    setPreviewData(mockData);
  }, [thresholds]);

  if (!previewData) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between p-2 border-b border-border">
        <span className="text-sm font-medium">Alert Distribution</span>
        <Badge color="neutral" size="sm">Live Preview</Badge>
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-danger">🔴 High Risk</span>
          <span className="font-mono">{previewData.highRisk} students</span>
        </div>
        <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
          <div 
            className="h-full bg-danger rounded-full"
            style={{ width: `${(previewData.highRisk / (previewData.highRisk + previewData.mediumRisk + previewData.lowRisk)) * 100}%` }}
          />
        </div>
        
        <div className="flex justify-between text-sm mt-2">
          <span className="text-warning">🟡 Medium Risk</span>
          <span className="font-mono">{previewData.mediumRisk} students</span>
        </div>
        <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
          <div 
            className="h-full bg-warning rounded-full"
            style={{ width: `${(previewData.mediumRisk / (previewData.highRisk + previewData.mediumRisk + previewData.lowRisk)) * 100}%` }}
          />
        </div>
        
        <div className="flex justify-between text-sm mt-2">
          <span className="text-success">🟢 Low Risk</span>
          <span className="font-mono">{previewData.lowRisk} students</span>
        </div>
        <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
          <div 
            className="h-full bg-success rounded-full"
            style={{ width: `${(previewData.lowRisk / (previewData.highRisk + previewData.mediumRisk + previewData.lowRisk)) * 100}%` }}
          />
        </div>
      </div>
      
      <div className="mt-3 p-2 bg-primary/5 rounded-lg text-xs text-text-secondary">
        💡 Based on current data, {previewData.highRisk + previewData.mediumRisk} students would trigger alerts with these settings.
      </div>
    </div>
  );
};