import { useState, useEffect } from 'react';
import { leaderboardAPI } from '../services/api';
import Layout from '../components/Layout';

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const response = await leaderboardAPI.getLeaderboard();
        setLeaderboard(response.data);
        setError('');
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
        setError('Failed to load leaderboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const getMedalEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <img src="/bear-logo.png" alt="Loading" className="w-24 h-24 mx-auto mb-4 animate-pulse" />
            <p className="text-xl text-gray-400">Loading leaderboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {error && (
          <div className="bg-red-900/20 border border-red-600 text-red-300 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-100 mb-2">🏆 Leaderboard</h1>
          <p className="text-gray-400">Top traders by net worth</p>
        </div>

        {/* Leaderboard */}
        <div className="card">
          {leaderboard.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-600">
                    <th className="text-left py-4 px-4 font-semibold text-gray-300">Rank</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-300">Trader</th>
                    <th className="text-right py-4 px-4 font-semibold text-gray-300">Net Worth</th>
                    <th className="text-right py-4 px-4 font-semibold text-gray-300">P/L</th>
                    <th className="text-right py-4 px-4 font-semibold text-gray-300">Return %</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((entry) => (
                    <tr 
                      key={entry.rank} 
                      className={`border-b border-gray-700 hover:bg-gray-700 ${
                        entry.rank <= 3 ? 'bg-gradient-to-r from-yellow-900/20 to-transparent' : ''
                      }`}
                    >
                      <td className="py-4 px-4">
                        <span className={`text-2xl ${entry.rank <= 3 ? 'font-bold' : 'font-semibold text-gray-400'}`}>
                          {getMedalEmoji(entry.rank)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-semibold text-gray-100">{entry.username}</span>
                      </td>
                      <td className="py-4 px-4 text-right font-semibold text-yellow-500">
                        🪙{entry.net_worth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className={`py-4 px-4 text-right font-semibold ${
                        entry.profit_loss >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        🪙{entry.profit_loss >= 0 ? '+' : ''}{entry.profit_loss.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className={`py-4 px-4 text-right font-semibold ${
                        entry.profit_loss_percentage >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {entry.profit_loss_percentage >= 0 ? '+' : ''}{entry.profit_loss_percentage.toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <div className="text-6xl mb-4">🏆</div>
              <p className="text-lg">No traders on leaderboard yet</p>
            </div>
          )}
        </div>

        {/* Info Card */}
        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 border border-yellow-400 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">How Rankings Work</h3>
          <ul className="space-y-2 text-sm text-gray-900">
            <li>• Rankings are based on total net worth (cash + portfolio value)</li>
            <li>• Everyone starts with $100,000 virtual cash</li>
            <li>• Profit/Loss shows performance vs. starting balance</li>
            <li>• Rankings update in real-time as you trade</li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
