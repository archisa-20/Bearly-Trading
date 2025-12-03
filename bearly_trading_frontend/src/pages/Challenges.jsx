import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { challengesAPI } from '../services/api';

export default function Challenges() {
  const [dailyChallenges, setDailyChallenges] = useState([]);
  const [weeklyChallenges, setWeeklyChallenges] = useState([]);
  const [specialChallenges, setSpecialChallenges] = useState([]);
  const [stats, setStats] = useState({ streak_days: 0, total_completed: 0, total_points: 0 });
  const [loading, setLoading] = useState(true);
  const [dailyResetTime, setDailyResetTime] = useState('');
  const [weeklyResetTime, setWeeklyResetTime] = useState('');

  useEffect(() => {
    fetchChallenges();
    
    // Update countdown every second
    const interval = setInterval(() => {
      updateResetTimers();
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);
  
  const updateResetTimers = () => {
    const now = new Date();
    
    // Calculate time until midnight (daily reset)
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 0);
    const msUntilMidnight = tomorrow - now;
    const hoursDaily = Math.floor(msUntilMidnight / (1000 * 60 * 60));
    const minutesDaily = Math.floor((msUntilMidnight % (1000 * 60 * 60)) / (1000 * 60));
    setDailyResetTime(`${hoursDaily}h ${minutesDaily}m`);
    
    // Calculate time until Monday (weekly reset)
    const daysUntilMonday = (8 - now.getDay()) % 7 || 7;
    const nextMonday = new Date(now);
    nextMonday.setDate(now.getDate() + daysUntilMonday);
    nextMonday.setHours(0, 0, 0, 0);
    const msUntilMonday = nextMonday - now;
    const daysWeekly = Math.floor(msUntilMonday / (1000 * 60 * 60 * 24));
    const hoursWeekly = Math.floor((msUntilMonday % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    setWeeklyResetTime(`${daysWeekly}d ${hoursWeekly}h`);
  };

  const fetchChallenges = async () => {
    try {
      const response = await challengesAPI.getAllChallenges();
      const data = response.data;
      console.log('Challenges API Response:', data);
      console.log('Daily:', data.daily);
      console.log('Weekly:', data.weekly);
      console.log('Special:', data.special);
      setDailyChallenges(data.daily || []);
      setWeeklyChallenges(data.weekly || []);
      setSpecialChallenges(data.special || []);
      setStats(data.stats || { streak_days: 0, total_completed: 0, total_points: 0 });
    } catch (error) {
      console.error('Error fetching challenges:', error);
      console.error('Error details:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const ChallengeCard = ({ challenge }) => {
    const progressPercent = challenge.progress_percentage || 0;
    
    return (
      <div className={`card ${challenge.completed ? 'bg-gradient-to-br from-green-900/30 to-green-800/20 border-2 border-green-500' : ''}`}>
        <div className="flex items-start justify-between mb-4">
          <div className="text-4xl">{challenge.icon}</div>
          {challenge.completed && (
            <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
              ✓ Completed
            </span>
          )}
        </div>
        
        <h3 className="text-lg font-bold text-gray-100 mb-2">{challenge.title}</h3>
        <p className="text-gray-400 text-sm mb-4">{challenge.description}</p>
        
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Progress</span>
            <span className="font-semibold">
              {Math.floor(challenge.progress)} / {challenge.target}
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ${
                challenge.completed ? 'bg-green-500' : 'bg-yellow-500'
              }`}
              style={{ width: `${Math.min(progressPercent, 100)}%` }}
            ></div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-primary-600 font-bold text-lg">+{challenge.reward_points} pts</span>
          {!challenge.completed && (
            <Link to="/trade" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              Start Trading →
            </Link>
          )}
        </div>
      </div>
    );
  };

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
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-100 mb-2">🎯 Daily Challenges</h1>
          <p className="text-gray-400">Complete challenges to earn bonus points and rewards</p>
        </div>

        {/* Stats Banner */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl shadow-lg p-6 text-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl mb-2">🔥</div>
              <div className="text-2xl font-bold">{stats.streak_days}</div>
              <div className="text-primary-100 text-sm">Day Streak</div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">⭐</div>
              <div className="text-2xl font-bold">{stats.total_completed}</div>
              <div className="text-primary-100 text-sm">Challenges Completed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">💎</div>
              <div className="text-2xl font-bold">{stats.total_points.toLocaleString()}</div>
              <div className="text-primary-100 text-sm">Points Earned</div>
            </div>
          </div>
        </div>

        {/* Daily Challenges */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-100">📅 Daily Challenges</h2>
            <span className="text-sm text-gray-400">Resets in {dailyResetTime}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {dailyChallenges.length > 0 ? (
              dailyChallenges.map(challenge => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))
            ) : (
              <div className="col-span-3 text-center py-8 text-gray-400">
                No daily challenges available
              </div>
            )}
          </div>
        </div>

        {/* Weekly Challenges */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-100">📆 Weekly Challenges</h2>
            <span className="text-sm text-gray-400">Resets in {weeklyResetTime}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {weeklyChallenges.length > 0 ? (
              weeklyChallenges.map(challenge => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))
            ) : (
              <div className="col-span-3 text-center py-8 text-gray-400">
                No weekly challenges available
              </div>
            )}
          </div>
        </div>

        {/* Special Challenges */}
        <div>
          <h2 className="text-2xl font-bold text-gray-100 mb-4">⭐ Special Challenges</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {specialChallenges.length > 0 ? (
              specialChallenges.map(challenge => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))
            ) : (
              <div className="col-span-3 text-center py-8 text-gray-400">
                No special challenges available
              </div>
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="card bg-gradient-to-br from-yellow-900/30 to-yellow-800/20 border-2 border-yellow-500">
          <div className="text-center">
            <div className="text-5xl mb-4">🎁</div>
            <h3 className="text-xl font-bold text-gray-100 mb-2">Bonus Reward Available!</h3>
            <p className="text-gray-400 mb-4">
              Complete 3 daily challenges to unlock a mystery reward
            </p>
            <div className="inline-block bg-yellow-500 text-gray-900 px-6 py-3 rounded-lg font-bold">
              2 / 3 Completed
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
