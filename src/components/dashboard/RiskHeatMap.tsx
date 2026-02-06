import { cn } from '@/lib/utils';

interface RiskHeatMapProps {
  riskCounts: number[][];
}

const RiskHeatMap = ({ riskCounts }: RiskHeatMapProps) => {
  const getHeatColor = (count: number) => {
    if (count === 0) return 'bg-muted/30';
    if (count === 1) return 'bg-green-500/60';
    if (count === 2) return 'bg-yellow-500/60';
    if (count <= 4) return 'bg-orange-500/60';
    return 'bg-red-500/60';
  };

  const impactLabels = ['Minimal', 'Minor', 'Moderate', 'Major', 'Severe'];
  const likelihoodLabels = ['Rare', 'Unlikely', 'Possible', 'Likely', 'Almost Certain'];

  return (
    <div className="glass-card rounded-xl p-6">
      <h3 className="text-lg font-semibold mb-4">Risk Heat Map</h3>
      
      <div className="flex">
        {/* Y-axis label */}
        <div className="flex flex-col justify-center mr-2">
          <span className="text-xs text-muted-foreground -rotate-90 whitespace-nowrap">
            Impact →
          </span>
        </div>

        <div className="flex-1">
          {/* Grid */}
          <div className="grid grid-cols-5 gap-1">
            {[...Array(5)].map((_, impactIdx) => (
              [...Array(5)].map((_, likelihoodIdx) => {
                const count = riskCounts[4 - impactIdx]?.[likelihoodIdx] || 0;
                return (
                  <div
                    key={`${impactIdx}-${likelihoodIdx}`}
                    className={cn(
                      'aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-all hover:scale-105',
                      getHeatColor(count)
                    )}
                    title={`Impact: ${impactLabels[4 - impactIdx]}, Likelihood: ${likelihoodLabels[likelihoodIdx]}`}
                  >
                    {count > 0 && count}
                  </div>
                );
              })
            ))}
          </div>

          {/* X-axis label */}
          <div className="text-center mt-2">
            <span className="text-xs text-muted-foreground">Likelihood →</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
        <span className="text-xs text-muted-foreground">Risk Count:</span>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-muted/30" />
          <span className="text-xs text-muted-foreground">0</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-500/60" />
          <span className="text-xs text-muted-foreground">1</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-yellow-500/60" />
          <span className="text-xs text-muted-foreground">2</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-orange-500/60" />
          <span className="text-xs text-muted-foreground">3-4</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-red-500/60" />
          <span className="text-xs text-muted-foreground">5+</span>
        </div>
      </div>
    </div>
  );
};

export default RiskHeatMap;
