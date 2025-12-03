import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { portfolioAPI, tradingAPI, achievementsAPI } from '../services/api';
import Layout from '../components/Layout';
import DailyRewardModal from '../components/DailyRewardModal';
import StreakDisplay from '../components/StreakDisplay';
import BearCoinsDisplay from '../components/BearCoinsDisplay';
import AchievementCelebration from '../components/AchievementCelebration';
import MarketEventNotification from '../components/MarketEventNotification';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  
  const [portfolio, setPortfolio] = useState(null);
  const [recentTrades, setRecentTrades] = useState([]);
  const [achievementCount, setAchievementCount] = useState({ unlocked: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [gamificationStats, setGamificationStats] = useState(null);
  const [animateCoins, setAnimateCoins] = useState(false);
  const [celebrateAchievement, setCelebrateAchievement] = useState(null);
  const [previousAchievements, setPreviousAchievements] = useState([]);

  useEffect(() => {
    let retryCount = 0;
    const maxRetries = 3;
    
    const fetchData = async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        
        const [portfolioResponse, tradesResponse, achievementsResponse] = await Promise.all([
          portfolioAPI.getPortfolio(),
          tradingAPI.getTradeHistory(),
          achievementsAPI.getMyProgress()
        ]);
        
        setPortfolio(portfolioResponse.data);
        setRecentTrades(tradesResponse.data.slice(0, 5)); // Get last 5 trades
        
        // Calculate achievement stats and check for new unlocks
        const achievements = achievementsResponse.data || [];
        const unlockedCount = achievements.filter(a => a.is_unlocked || a.unlocked).length;
        setAchievementCount({ unlocked: unlockedCount, total: achievements.length });
        
        // Check for newly unlocked achievements
        if (!isRefresh && previousAchievements.length > 0) {
          const newlyUnlocked = achievements.find(a => 
            a.is_unlocked && !previousAchievements.find(prev => prev.id === a.id && prev.is_unlocked)
          );
          if (newlyUnlocked) {
            setTimeout(() => setCelebrateAchievement(newlyUnlocked), 500);
          }
        }
        setPreviousAchievements(achievements);
        
        // Fetch gamification stats separately with error handling
        try {
          const gamificationResponse = await api.get('/gamification/stats');
          const stats = gamificationResponse.data;
          setGamificationStats(stats);
          
          // Show daily reward modal if they can claim
          if (!isRefresh && stats?.can_claim_daily_reward) {
            setTimeout(() => setShowDailyReward(true), 1000);
          }
        } catch (gamErr) {
          console.warn('Gamification stats unavailable:', gamErr);
          // Set default stats so UI doesn't break
          setGamificationStats({
            login_streak: 0,
            total_login_days: 0,
            bear_coins: 0,
            trading_streak: 0,
            can_claim_daily_reward: false
          });
        }
        
        setError('');
        retryCount = 0; // Reset retry count on success
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        
        // Retry with exponential backoff
        if (retryCount < maxRetries) {
          retryCount++;
          const delay = Math.min(1000 * Math.pow(2, retryCount), 10000);
          console.log(`Retrying in ${delay}ms (attempt ${retryCount}/${maxRetries})`);
          setTimeout(() => fetchData(isRefresh), delay);
          return;
        }
        
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };

    fetchData(false);
    
    // Auto-refresh every 5 seconds for more frequent updates
    const interval = setInterval(() => {
      fetchData(true);
    }, 5000);

    return () => clearInterval(interval);
  }, []); // Empty dependency - only run on mount, interval handles refreshes

  const handleRewardClaim = (rewardData) => {
    // Update gamification stats with new data
    setGamificationStats({
      login_streak: rewardData.login_streak,
      total_login_days: rewardData.total_login_days,
      bear_coins: rewardData.bear_coins,
      trading_streak: gamificationStats?.trading_streak || 0,
      can_claim_daily_reward: false
    });
    
    // Trigger coin animation
    setAnimateCoins(true);
    setTimeout(() => setAnimateCoins(false), 1500);
    
    // Close modal after delay
    setTimeout(() => setShowDailyReward(false), 3000);
  };

  const totalValue = portfolio?.current_value ?? 0;
  const profitLoss = portfolio?.total_profit_loss ?? 0;
  const profitLossPercent = portfolio?.total_profit_loss_percentage ?? 0;

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <img src="/bear-logo.png" alt="Loading" className="w-24 h-24 mx-auto mb-4 animate-pulse" />
            <p className="text-xl text-gray-400">Loading your dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Daily Reward Modal */}
        <DailyRewardModal 
          isOpen={showDailyReward}
          onClose={() => setShowDailyReward(false)}
          onClaim={handleRewardClaim}
        />

        {/* Achievement Celebration */}
        <AchievementCelebration 
          achievement={celebrateAchievement}
          onClose={() => setCelebrateAchievement(null)}
        />

        {/* Market Events Notification */}
        <MarketEventNotification />

        {error && (
          <div className="bg-red-900/20 border border-red-600 text-red-300 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-yellow-600 to-yellow-500 rounded-xl shadow-2xl p-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-2 text-gray-900">Welcome back, {user?.username}! 👋</h1>
              <p className="text-gray-900">Track your portfolio performance and make smart trades</p>
            </div>
            {refreshing && (
              <div className="flex items-center space-x-2 text-gray-900">
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-sm font-medium">Updating...</span>
              </div>
            )}
          </div>
          
          {/* Gamification Stats */}
          {gamificationStats && (
            <div className="flex flex-wrap gap-4 mt-6">
              <div className="group relative">
                <StreakDisplay streak={gamificationStats.login_streak} type="login" />
              </div>
              <BearCoinsDisplay coins={gamificationStats.bear_coins} animate={animateCoins} />
              {gamificationStats.can_claim_daily_reward && (
                <button 
                  onClick={() => setShowDailyReward(true)}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold rounded-lg shadow-lg animate-pulse"
                >
                  🎁 Claim Daily Reward
                </button>
              )}
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800 rounded-xl p-6 shadow-xl border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-1">Cash Balance</p>
                <p className="text-2xl font-bold text-gray-100">
                  🪙{(user?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-4xl">💵</div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-1">Portfolio Value</p>
                <p className="text-2xl font-bold text-gray-100">
                  🪙{(totalValue ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-4xl">📈</div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-1">Profit/Loss</p>
                <p className={`text-2xl font-bold ${profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  🪙{profitLoss >= 0 ? '+' : ''}{(profitLoss ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className={`text-sm ${profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {profitLoss >= 0 ? '+' : ''}{(profitLossPercent ?? 0).toFixed(2)}%
                </p>
              </div>
              <div className="text-4xl">{profitLoss >= 0 ? '📊' : '📉'}</div>
            </div>
          </div>
        </div>

        {/* Holdings & Recent Trades */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Holdings */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-100">Top Holdings</h2>
              <Link to="/portfolio" className="text-sm font-medium" style={{ color: '#F2C97D' }}
                onMouseEnter={(e) => e.target.style.color = '#E0B76B'}
                onMouseLeave={(e) => e.target.style.color = '#F2C97D'}>
                View All →
              </Link>
            </div>
            {portfolio?.portfolio_items && portfolio.portfolio_items.length > 0 ? (
              <div className="space-y-3">
                {portfolio.portfolio_items.slice(0, 5).map((holding) => (
                  <div key={holding.symbol} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-100">{holding.symbol}</p>
                      <p className="text-sm text-gray-400">{holding.quantity} shares</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        🪙{holding.total_value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <p className={`text-sm ${holding.profit_loss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        🪙{holding.profit_loss >= 0 ? '+' : ''}{holding.profit_loss.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <p>No holdings yet</p>
                <Link to="/trade" className="text-sm font-medium mt-2 inline-block" style={{ color: '#F2C97D' }}
                  onMouseEnter={(e) => e.target.style.color = '#E0B76B'}
                  onMouseLeave={(e) => e.target.style.color = '#F2C97D'}>
                  Start Trading →
                </Link>
              </div>
            )}
          </div>

          {/* Recent Trades */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-100 mb-4">Recent Trades</h2>
            {recentTrades && recentTrades.length > 0 ? (
              <div className="space-y-3">
                {recentTrades.map((trade) => (
                  <div key={trade.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          trade.trade_type === 'buy' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {trade.trade_type.toUpperCase()}
                        </span>
                        <span className="font-semibold text-gray-100">{trade.symbol}</span>
                      </div>
                      <p className="text-sm text-gray-400 mt-1">
                        {trade.quantity} @ 🪙{trade.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-100">
                        🪙{trade.total_value.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(trade.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <p>No trades yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Link to="/trade" className="card hover:shadow-lg transition-shadow cursor-pointer">
            <div className="text-center">
              <div className="text-5xl mb-3">💰</div>
              <h3 className="text-lg font-semibold text-gray-100 mb-2">Start Trading</h3>
              <p className="text-sm text-gray-400">Buy and sell stocks instantly</p>
            </div>
          </Link>

          <Link to="/challenges" className="card hover:shadow-lg transition-shadow cursor-pointer">
            <div className="text-center">
              <div className="text-5xl mb-3">🎯</div>
              <h3 className="text-lg font-semibold text-gray-100 mb-2">Daily Challenges</h3>
              <p className="text-sm text-gray-400">Complete for rewards</p>
              <span className="inline-block mt-2 text-xs font-bold px-2 py-1 rounded" style={{ backgroundColor: '#F2C97D20', color: '#F2C97D' }}>3 Active</span>
            </div>
          </Link>

          <Link to="/achievements" className="card hover:shadow-lg transition-shadow cursor-pointer">
            <div className="text-center">
              <div className="text-5xl mb-3">🏅</div>
              <h3 className="text-lg font-semibold text-gray-100 mb-2">Achievements</h3>
              <p className="text-sm text-gray-400">
                {achievementCount.unlocked} / {achievementCount.total} unlocked
              </p>
            </div>
          </Link>

          <Link to="/leaderboard" className="card hover:shadow-lg transition-shadow cursor-pointer">
            <div className="text-center">
              <div className="text-5xl mb-3">🏆</div>
              <h3 className="text-lg font-semibold text-gray-100 mb-2">Leaderboard</h3>
              <p className="text-sm text-gray-400">See top traders</p>
            </div>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
