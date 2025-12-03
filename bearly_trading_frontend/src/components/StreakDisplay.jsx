import { useState, useEffect } from 'react';

export default function StreakDisplay({ streak, type = 'login', showTooltip = true }) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (streak > 0) {
      setAnimate(true);
      const timer = setTimeout(() => setAnimate(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [streak]);

  const getMilestoneInfo = () => {
    if (type === 'login') {
      if (streak < 7) return { next: 7, reward: '1,000' };
      if (streak < 30) return { next: 30, reward: '5,000' };
      if (streak < 100) return { next: 100, reward: '20,000' };
      return null;
    } else {
      // Trading streak milestones
      const nextMilestone = Math.ceil((streak + 1) / 5) * 5;
      return { next: nextMilestone, reward: nextMilestone * 20 };
    }
  };

  const milestone = getMilestoneInfo();
  const daysUntilMilestone = milestone ? milestone.next - streak : 0;
  const isCloseToMilestone = daysUntilMilestone <= 2 && daysUntilMilestone > 0;

  return (
    <div className="relative inline-block">
      <div className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-lg border border-orange-500/50 ${animate ? 'animate-pulse' : ''} ${isCloseToMilestone ? 'animate-bounce' : ''}`}>
        <span className="text-2xl">🔥</span>
        <div className="flex flex-col">
          <span className="text-lg font-bold text-gray-900">
            {streak} {streak === 1 ? 'Day' : 'Days'}
          </span>
          <span className="text-xs text-gray-900">
            {type === 'login' ? 'Login Streak' : 'Trading Streak'}
          </span>
        </div>
      </div>

      {/* Tooltip */}
      {showTooltip && milestone && (
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity z-10 pointer-events-none">
          <div className="bg-gray-900 text-white text-sm rounded-lg p-3 shadow-xl border border-gray-700 whitespace-nowrap">
            <p className="font-semibold mb-1">Next Milestone</p>
            <p className="text-gray-300">
              {daysUntilMilestone} more {daysUntilMilestone === 1 ? 'day' : 'days'} to unlock
            </p>
            <p className="text-yellow-500 font-bold mt-1">
              🪙 {milestone.reward} Bear Coins
            </p>
            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-b-8 border-transparent border-b-gray-900"></div>
          </div>
        </div>
      )}
    </div>
  );
}
