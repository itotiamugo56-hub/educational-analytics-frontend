import { useEffect, useRef } from 'react';

interface SparklineProps {
  data: number[];
  height?: number;
  width?: number | string;
  color?: string;
  lineWidth?: number;
}

export const Sparkline = ({
  data,
  height = 40,
  width = '100%',
  color = '#10b981',
  lineWidth = 2,
}: SparklineProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    const containerWidth = typeof width === 'number' ? width : canvas.parentElement?.clientWidth || 200;
    canvas.width = containerWidth;
    canvas.height = height;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (data.length < 2) return;

    // Find min/max for scaling
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    // Calculate points
    const points = data.map((value, index) => ({
      x: (index / (data.length - 1)) * canvas.width,
      y: canvas.height - ((value - min) / range) * canvas.height,
    }));

    // Draw line
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    // Draw gradient fill
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, `${color}40`);
    gradient.addColorStop(1, `${color}00`);
    ctx.lineTo(points[points.length - 1].x, canvas.height);
    ctx.lineTo(points[0].x, canvas.height);
    ctx.fillStyle = gradient;
    ctx.fill();
  }, [data, height, width, color, lineWidth]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: typeof width === 'number' ? `${width}px` : width, height: `${height}px` }}
      className="block"
    />
  );
};