import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

export default function Achievements() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/achievements/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAchievements(response.data || []);
    } catch (error) {
      console.error('Error fetching achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAchievements = achievements.filter(achievement => {
    const statusMatch = filter === 'all' || 
                       (filter === 'unlocked' && achievement.unlocked) ||
                       (filter === 'locked' && !achievement.unlocked);
    
    const categoryMatch = categoryFilter === 'all' || 
                          achievement.achievement.category.toLowerCase() === categoryFilter.toLowerCase();
    
    return statusMatch && categoryMatch;
  });

  const totalPoints = achievements
    .filter(a => a.unlocked)
    .reduce((sum, a) => sum + a.achievement.points, 0);
  
  const maxPoints = achievements.reduce((sum, a) => sum + a.achievement.points, 0);
  const progress = maxPoints > 0 ? (totalPoints / maxPoints) * 100 : 0;
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  const categories = [
    { value: 'all', label: 'All', icon: '🎯' },
    { value: 'trading', label: 'Trading', icon: '📊' },
    { value: 'profit', label: 'Profit', icon: '💰' },
    { value: 'portfolio', label: 'Portfolio', icon: '📈' },
    { value: 'social', label: 'Social', icon: '🏆' }
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-100 mb-2">🏅 Achievements</h1>
          <p className="text-gray-400">Unlock rewards and level up your trading skills</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="card bg-gradient-to-br from-yellow-600 to-yellow-800">
            <div className="text-white">
              <div className="text-sm opacity-80">Total Points</div>
              <div className="text-4xl font-bold">{totalPoints}</div>
            </div>
          </div>
          <div className="card bg-gradient-to-br from-green-600 to-green-800">
            <div className="text-white">
              <div className="text-sm opacity-80">Achievements Unlocked</div>
              <div className="text-4xl font-bold">{unlockedCount} / {achievements.length}</div>
            </div>
          </div>
          <div className="card bg-gradient-to-br from-blue-600 to-blue-800">
            <div className="text-white">
              <div className="text-sm opacity-80">Completion</div>
              <div className="text-4xl font-bold">{Math.round(progress)}%</div>
            </div>
          </div>
        </div>

        {/* Progress Card */}
        <div className="card bg-gradient-to-br from-primary-500 to-primary-700 text-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold">Achievement Progress</h2>
              <p className="text-primary-100">Keep trading to unlock more rewards!</p>
            </div>
            <div className="text-5xl">🎮</div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{totalPoints} / {maxPoints} points</span>
              <span>{Math.round(progress)}% complete</span>
            </div>
            <div className="w-full bg-primary-800 rounded-full h-4">
              <div 
                className="bg-white rounded-full h-4 transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="space-y-4">
          <div className="flex justify-center space-x-3">
            <button
              onClick={() => setFilter('all')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all' 
                  ? 'bg-yellow-500 text-gray-900' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              All ({achievements.length})
            </button>
            <button
              onClick={() => setFilter('unlocked')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                filter === 'unlocked' 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Unlocked ({unlockedCount})
            </button>
            <button
              onClick={() => setFilter('locked')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                filter === 'locked' 
                  ? 'bg-red-600 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Locked ({achievements.length - unlockedCount})
            </button>
          </div>

          {/* Category Filters */}
          <div className="flex justify-center flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat.value}
                onClick={() => setCategoryFilter(cat.value)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  categoryFilter === cat.value
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {cat.icon} {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Achievement Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAchievements.map((item) => {
            const achievement = item.achievement;
            const isUnlocked = item.unlocked;
            const progressPct = item.progress;

            return (
              <div
                key={achievement.id}
                className={`card transition-all duration-300 ${
                  isUnlocked 
                    ? 'border-2 border-green-500 bg-gradient-to-br from-green-900/30 to-green-800/20' 
                    : 'opacity-60'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-5xl">{achievement.icon}</div>
                  {isUnlocked && (
                    <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                      ✓ Unlocked
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-gray-100 mb-2">{achievement.name}</h3>
                <p className="text-gray-400 text-sm mb-4">{achievement.description}</p>
                
                {/* Category and Points */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs px-2 py-1 rounded bg-gray-700 text-gray-300 capitalize">
                    {achievement.category}
                  </span>
                  <span className="text-yellow-500 font-bold">{achievement.points} pts</span>
                </div>

                {/* Progress Bar for Locked Achievements */}
                {!isUnlocked && (
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                      <span>Progress</span>
                      <span>{Math.round(progressPct)}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Unlock Date */}
                {isUnlocked && item.unlocked_at && (
                  <div className="text-xs text-gray-500">
                    Unlocked: {new Date(item.unlocked_at).toLocaleDateString()}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredAchievements.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎯</div>
            <p className="text-gray-400">No achievements found with current filters</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
