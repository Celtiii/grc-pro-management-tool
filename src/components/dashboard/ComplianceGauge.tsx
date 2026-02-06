interface ComplianceGaugeProps {
  percentage: number;
  label: string;
  size?: 'sm' | 'md' | 'lg';
}

const ComplianceGauge = ({ percentage, label, size = 'md' }: ComplianceGaugeProps) => {
  const sizeConfig = {
    sm: { width: 80, stroke: 6, textSize: 'text-lg' },
    md: { width: 120, stroke: 8, textSize: 'text-2xl' },
    lg: { width: 160, stroke: 10, textSize: 'text-3xl' },
  };

  const config = sizeConfig[size];
  const radius = (config.width - config.stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  const getColor = () => {
    if (percentage >= 80) return '#22c55e';
    if (percentage >= 60) return '#eab308';
    if (percentage >= 40) return '#f97316';
    return '#ef4444';
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: config.width, height: config.width }}>
        <svg className="transform -rotate-90" width={config.width} height={config.width}>
          {/* Background circle */}
          <circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            strokeWidth={config.stroke}
            stroke="hsl(var(--muted))"
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            strokeWidth={config.stroke}
            stroke={getColor()}
            fill="transparent"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold ${config.textSize}`}>{percentage}%</span>
        </div>
      </div>
      <span className="text-sm text-muted-foreground mt-2">{label}</span>
    </div>
  );
};

export default ComplianceGauge;
