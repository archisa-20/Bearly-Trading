import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

export default function DailyRewardModal({ isOpen, onClose, onClaim }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [reward, setReward] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchStats();
    }
  }, [isOpen]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/gamification/stats');
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const claimReward = async () => {
    setLoading(true);
    try {
      const response = await api.post('/gamification/daily-login');
      setReward(response.data);
      
      if (!response.data.already_claimed) {
        // Show celebration
        setTimeout(() => {
          onClaim && onClaim(response.data);
        }, 2000);
      }
    } catch (err) {
      console.error('Error claiming reward:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full border-2 border-yellow-500 relative overflow-hidden">
        {/* Decorative background */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-yellow-500/20 to-orange-500/20"></div>
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-200 z-10"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="relative p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="text-6xl mb-4 animate-bounce">🎁</div>
            <h2 className="text-3xl font-bold text-yellow-500 mb-2">Daily Reward!</h2>
            <p className="text-gray-400">Login every day to build your streak</p>
          </div>

          {/* Reward Display */}
          {!reward ? (
            <div className="space-y-6">
              {/* Current Streak */}
              {stats && (
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-300">Current Streak</span>
                    <span className="text-2xl font-bold text-yellow-500">
                      🔥 {stats.login_streak} {stats.login_streak === 1 ? 'day' : 'days'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-400">
                    <span>Total Logins</span>
                    <span>{stats.total_login_days} days</span>
                  </div>
                </div>
              )}

              {/* Claim Button */}
              <button
                onClick={claimReward}
                disabled={loading || (stats && !stats.can_claim_daily_reward)}
                className="w-full py-4 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-gray-900 font-bold text-lg rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? 'Claiming...' : stats && !stats.can_claim_daily_reward ? 'Already Claimed Today' : 'Claim Reward'}
              </button>

              {/* Reward Preview */}
              {stats && stats.can_claim_daily_reward && (
                <div className="text-center text-sm text-gray-400">
                  <p>Today's reward: <span className="text-yellow-500 font-semibold">100 + {Math.min(stats.login_streak * 50, 500)} Bear Coins</span></p>
                </div>
              )}
            </div>
          ) : reward.already_claimed ? (
            <div className="text-center space-y-4">
              <div className="text-5xl">✅</div>
              <p className="text-lg text-gray-300">{reward.message}</p>
              <p className="text-gray-400">Come back tomorrow!</p>
              <div className="bg-gray-700 rounded-lg p-4 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Your Balance</span>
                  <span className="text-xl font-bold text-yellow-500">
                    🪙 {reward.bear_coins} Coins
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4">
              {/* Celebration */}
              <div className="text-6xl animate-pulse">🎉</div>
              <h3 className="text-2xl font-bold text-green-500">Reward Claimed!</h3>
              
              {/* Reward Breakdown */}
              <div className="bg-gray-700 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300">Base Reward</span>
                  <span className="text-green-500">+{reward.base_reward} 🪙</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300">Streak Bonus</span>
                  <span className="text-green-500">+{reward.streak_bonus} 🪙</span>
                </div>
                {reward.milestone_bonus > 0 && (
                  <div className="flex justify-between text-sm border-t border-gray-600 pt-2">
                    <span className="text-yellow-500 font-bold">🏆 Milestone!</span>
                    <span className="text-yellow-500 font-bold">+{reward.milestone_bonus} 🪙</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold border-t border-gray-600 pt-2">
                  <span className="text-gray-100">Total</span>
                  <span className="text-yellow-500">+{reward.reward_claimed} 🪙</span>
                </div>
              </div>

              {/* New Balance */}
              <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg p-4 border border-yellow-500">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">New Balance</span>
                  <span className="text-2xl font-bold text-yellow-500">
                    {reward.bear_coins} 🪙
                  </span>
                </div>
              </div>

              {/* Streak Info */}
              <div className="text-sm text-gray-400">
                <p>🔥 Streak: <span className="text-yellow-500 font-semibold">{reward.login_streak} days</span></p>
                {!reward.milestone_reached && (
                  <p className="mt-1">Next milestone at {reward.next_milestone} days</p>
                )}
              </div>
            </div>
          )}

          {/* Milestones Info */}
          <div className="mt-6 pt-6 border-t border-gray-700">
            <p className="text-sm text-gray-400 text-center mb-2">Milestone Rewards</p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="bg-gray-700 rounded p-2 text-center">
                <div className="text-lg mb-1">7️⃣</div>
                <div className="text-yellow-500 font-semibold">1,000</div>
              </div>
              <div className="bg-gray-700 rounded p-2 text-center">
                <div className="text-lg mb-1">3️⃣0️⃣</div>
                <div className="text-yellow-500 font-semibold">5,000</div>
              </div>
              <div className="bg-gray-700 rounded p-2 text-center">
                <div className="text-lg mb-1">💯</div>
                <div className="text-yellow-500 font-semibold">20,000</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
