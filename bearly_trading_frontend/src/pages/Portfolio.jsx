import { useState, useEffect } from 'react';
import { portfolioAPI, tradingAPI } from '../services/api';
import Layout from '../components/Layout';
import { getMarketStatus } from '../utils/marketHours';
import StreakDisplay from '../components/StreakDisplay';
import PortfolioCharts from '../components/PortfolioCharts';
import api from '../services/api';

export default function Portfolio() {
  const [portfolio, setPortfolio] = useState(null);
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('holdings');
  const [showCharts, setShowCharts] = useState(false);
  const [marketStatus, setMarketStatus] = useState(getMarketStatus());
  const [tradingStreak, setTradingStreak] = useState(0);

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
        
        const [portfolioResponse, tradesResponse, gamificationResponse] = await Promise.all([
          portfolioAPI.getPortfolio(),
          tradingAPI.getTradeHistory(),
          api.get('/gamification/stats')
        ]);
        setPortfolio(portfolioResponse.data);
        setTrades(tradesResponse.data);
        setTradingStreak(gamificationResponse.data.trading_streak || 0);
        setError('');
        retryCount = 0; // Reset retry count on success
      } catch (err) {
        console.error('Error fetching portfolio data:', err);
        
        // Retry with exponential backoff
        if (retryCount < maxRetries) {
          retryCount++;
          const delay = Math.min(1000 * Math.pow(2, retryCount), 10000);
          console.log(`Retrying in ${delay}ms (attempt ${retryCount}/${maxRetries})`);
          setTimeout(() => fetchData(isRefresh), delay);
          return;
        }
        
        setError('Failed to load portfolio data');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };

    fetchData(false);
    
    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      fetchData(true);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Update market status every minute
    const statusInterval = setInterval(() => {
      setMarketStatus(getMarketStatus());
    }, 60000);
    return () => clearInterval(statusInterval);
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <img src="/bear-logo.png" alt="Loading" className="w-24 h-24 mx-auto mb-4 animate-pulse" />
            <p className="text-xl text-gray-400">Loading your portfolio...</p>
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-100">My Portfolio</h1>
            <p className="text-gray-400 mt-2">Track your investments and trading history</p>
          </div>
          <div className="flex items-center space-x-4">
            {tradingStreak > 0 && (
              <div className="group relative">
                <StreakDisplay streak={tradingStreak} type="trading" />
              </div>
            )}
            <div className={`px-4 py-2 rounded-lg border-2 ${marketStatus.isOpen ? 'bg-green-900/20 border-green-600' : 'bg-gray-700 border-gray-600'}`}>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${marketStatus.isOpen ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></div>
                <span className={`text-sm font-semibold ${marketStatus.isOpen ? 'text-green-400' : 'text-gray-400'}`}>
                  {marketStatus.message}
                </span>
              </div>
            </div>
            {refreshing && (
              <div className="flex items-center space-x-2 text-yellow-500">
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-sm">Updating...</span>
              </div>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card">
            <p className="text-sm text-gray-400 mb-1">Total Value</p>
            <p className="text-2xl font-bold text-yellow-500">
              🪙{portfolio?.current_value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-400 mb-1">Total Invested</p>
            <p className="text-2xl font-bold text-gray-100">
              🪙{portfolio?.total_invested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-400 mb-1">Profit/Loss</p>
            <p className={`text-2xl font-bold ${portfolio?.total_profit_loss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              🪙{portfolio?.total_profit_loss >= 0 ? '+' : ''}{portfolio?.total_profit_loss.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-400 mb-1">Return</p>
            <p className={`text-2xl font-bold ${portfolio?.total_profit_loss_percentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {portfolio?.total_profit_loss_percentage >= 0 ? '+' : ''}{portfolio?.total_profit_loss_percentage.toFixed(2)}%
            </p>
          </div>
        </div>

        {/* Charts Section */}
        {showCharts && portfolio?.portfolio_items && (
          <div className="animate-fade-in">
            <PortfolioCharts 
              portfolioItems={portfolio.portfolio_items} 
              trades={trades}
            />
          </div>
        )}

        {/* Toggle Charts Button */}
        <div className="flex justify-center">
          <button
            onClick={() => setShowCharts(!showCharts)}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg transition-all flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            {showCharts ? 'Hide Analytics' : 'Show Analytics'}
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-gray-800 rounded-lg shadow-md border border-gray-700">
          <div className="border-b border-gray-700">
            <div className="flex">
              <button
                onClick={() => setActiveTab('holdings')}
                className={`px-6 py-4 font-medium ${
                  activeTab === 'holdings'
                    ? 'text-yellow-500 border-b-2 border-yellow-500'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Holdings ({portfolio?.portfolio_items?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-6 py-4 font-medium ${
                  activeTab === 'history'
                    ? 'text-yellow-500 border-b-2 border-yellow-500'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Trade History ({trades.length})
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Holdings Tab */}
            {activeTab === 'holdings' && (
              <div>
                {portfolio && portfolio.portfolio_items && portfolio.portfolio_items.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-gray-600">
                          <th className="text-left py-3 px-4 font-semibold text-gray-300">Symbol</th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-300">Quantity</th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-300">Avg. Cost</th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-300">Current Price</th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-300">Total Value</th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-300">P/L</th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-300">Return %</th>
                        </tr>
                      </thead>
                      <tbody>
                        {portfolio.portfolio_items.map((holding) => (
                          <tr key={holding.symbol} className="border-b border-gray-700 hover:bg-gray-700">
                            <td className="py-4 px-4">
                              <span className="font-semibold text-gray-100">{holding.symbol}</span>
                            </td>
                            <td className="py-4 px-4 text-right text-gray-300">{holding.quantity}</td>
                            <td className="py-4 px-4 text-right">
                              🪙{holding.average_price.toFixed(2)}
                            </td>
                            <td className="py-4 px-4 text-right">
                              🪙{holding.current_price.toFixed(2)}
                            </td>
                            <td className="py-4 px-4 text-right font-semibold">
                              🪙{holding.total_value.toFixed(2)}
                            </td>
                            <td className={`py-4 px-4 text-right font-semibold ${
                              holding.profit_loss >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              🪙{holding.profit_loss >= 0 ? '+' : ''}{holding.profit_loss.toFixed(2)}
                            </td>
                            <td className={`py-4 px-4 text-right font-semibold ${
                              holding.profit_loss_percentage >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {holding.profit_loss_percentage >= 0 ? '+' : ''}{holding.profit_loss_percentage.toFixed(2)}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400">
                    <div className="text-6xl mb-4">📊</div>
                    <p className="text-lg mb-2">No holdings yet</p>
                    <p className="text-sm">Start trading to build your portfolio</p>
                  </div>
                )}
              </div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
              <div>
                {trades.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-gray-600">
                          <th className="text-left py-3 px-4 font-semibold text-gray-300">Date</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-300">Type</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-300">Symbol</th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-300">Quantity</th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-300">Price</th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-300">Total</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-300">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trades.map((trade) => (
                          <tr key={trade.id} className="border-b border-gray-700 hover:bg-gray-700">
                            <td className="py-4 px-4 text-gray-300">
                              {new Date(trade.timestamp).toLocaleString()}
                            </td>
                            <td className="py-4 px-4">
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                trade.trade_type === 'buy' 
                                  ? 'bg-green-100 text-green-700' 
                                  : 'bg-red-100 text-red-700'
                              }`}>
                                {trade.trade_type.toUpperCase()}
                              </span>
                            </td>
                            <td className="py-4 px-4 font-semibold text-gray-100">{trade.symbol}</td>
                            <td className="py-4 px-4 text-right text-gray-300">{trade.quantity}</td>
                            <td className="py-4 px-4 text-right text-gray-300">
                              ${trade.price.toFixed(2)}
                            </td>
                            <td className="py-4 px-4 text-right font-semibold text-gray-100">
                              ${trade.total_value.toFixed(2)}
                            </td>
                            <td className="py-4 px-4">
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                trade.status === 'completed' 
                                  ? 'bg-blue-100 text-blue-700' 
                                  : 'bg-gray-100 text-gray-700'
                              }`}>
                                {trade.status.toUpperCase()}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <div className="text-6xl mb-4">📜</div>
                    <p className="text-lg mb-2">No trade history</p>
                    <p className="text-sm">Your completed trades will appear here</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
