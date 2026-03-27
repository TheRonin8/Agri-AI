import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export const SensorCard = ({ label, value, unit, trend, color, icon: Icon, testId }) => {
  const getTrendIcon = () => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4" />;
    return <Minus className="w-4 h-4" />;
  };

  const getTrendColor = () => {
    if (trend === 'up') return 'text-[#2D5A27]';
    if (trend === 'down') return 'text-[#D35400]';
    return 'text-[#8A9188]';
  };

  return (
    <div
      className="bg-white border border-[#E5E3DB] rounded-xl p-6 hover:-translate-y-1 hover:shadow-sm hover:border-[#8A9A86] transition-all duration-200"
      data-testid={testId}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
          <Icon className="w-5 h-5" style={{ color }} strokeWidth={1.5} />
        </div>
        <div className={getTrendColor()}>
          {getTrendIcon()}
        </div>
      </div>
      
      <div>
        <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86] mb-2">
          {label}
        </p>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-medium text-[#1A1D1A]" style={{ fontFamily: 'Cabinet Grotesk' }}>
            {value !== null && value !== undefined ? Number(value).toFixed(1) : 'N/A'}
          </span>
          <span className="text-sm text-[#8A9188]">{unit}</span>
        </div>
      </div>
    </div>
  );
};