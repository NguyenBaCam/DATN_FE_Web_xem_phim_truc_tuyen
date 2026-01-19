import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const colorStyles = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-green-500/10 text-green-500',
  warning: 'bg-yellow-500/10 text-yellow-500',
  info: 'bg-blue-500/10 text-blue-500',
};

const StatsCard = ({ title, value, icon: Icon, color = 'primary', trend, trendValue }) => {
  return (
    <div className="bg-dark-lighter/80 border border-dark rounded-xl p-5 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div className="space-y-1">
          <p className="text-gray-netflix-light text-sm">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
        {Icon && (
          <div className={`p-3 rounded-lg ${colorStyles[color] || colorStyles.primary}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
      {trend && trendValue && (
        <div
          className={`inline-flex items-center gap-1 text-sm font-semibold ${
            trend === 'up' ? 'text-green-400' : 'text-red-400'
          }`}
        >
          {trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
          <span>{trendValue}</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
