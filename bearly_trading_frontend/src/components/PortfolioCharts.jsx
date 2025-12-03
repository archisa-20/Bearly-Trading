import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function PortfolioCharts({ portfolioItems, trades }) {
  // Prepare data for sector allocation pie chart
  const getSectorData = () => {
    const sectorMap = {
      'AAPL': 'Technology',
      'MSFT': 'Technology',
      'GOOGL': 'Technology',
      'META': 'Technology',
      'NVDA': 'Technology',
      'TSLA': 'Automotive',
      'AMZN': 'E-Commerce',
      'JPM': 'Financial',
      'BAC': 'Financial',
      'WFC': 'Financial',
      'GS': 'Financial',
      'V': 'Financial',
      'MA': 'Financial',
      'JNJ': 'Healthcare',
      'UNH': 'Healthcare',
      'PFE': 'Healthcare',
      'XOM': 'Energy',
      'CVX': 'Energy',
      'WMT': 'Retail',
      'HD': 'Retail',
      'DIS': 'Entertainment',
      'NFLX': 'Entertainment'
    };

    const sectorTotals = {};
    
    portfolioItems?.forEach(item => {
      const sector = sectorMap[item.symbol] || 'Other';
      sectorTotals[sector] = (sectorTotals[sector] || 0) + item.total_value;
    });

    return Object.entries(sectorTotals).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2))
    }));
  };

  // Prepare data for portfolio value over time
  const getPortfolioHistory = () => {
    if (!trades || trades.length === 0) {
      return [{
        date: new Date().toLocaleDateString(),
        value: 100000
      }];
    }

    // Group trades by date and calculate cumulative portfolio value
    const history = [];
    let runningCash = 100000; // Starting balance
    const holdings = {}; // Track holdings over time

    // Sort trades by timestamp
    const sortedTrades = [...trades].sort((a, b) => 
      new Date(a.timestamp) - new Date(b.timestamp)
    );

    sortedTrades.forEach(trade => {
      const date = new Date(trade.timestamp).toLocaleDateString();
      
      if (trade.trade_type === 'buy') {
        runningCash -= trade.total_value;
        holdings[trade.symbol] = holdings[trade.symbol] || { quantity: 0, value: 0 };
        holdings[trade.symbol].quantity += trade.quantity;
      } else {
        runningCash += trade.total_value;
        if (holdings[trade.symbol]) {
          holdings[trade.symbol].quantity -= trade.quantity;
          if (holdings[trade.symbol].quantity <= 0) {
            delete holdings[trade.symbol];
          }
        }
      }

      // Calculate current holdings value (simplified - using trade prices)
      const holdingsValue = Object.values(holdings).reduce((sum, holding) => {
        return sum + (holding.quantity * trade.price); // Approximation
      }, 0);

      const totalValue = runningCash + holdingsValue;

      // Only add if date changed or first entry
      if (history.length === 0 || history[history.length - 1].date !== date) {
        history.push({
          date,
          value: parseFloat(totalValue.toFixed(2))
        });
      } else {
        // Update the last entry
        history[history.length - 1].value = parseFloat(totalValue.toFixed(2));
      }
    });

    // Limit to last 30 data points for readability
    return history.slice(-30);
  };

  // Prepare performance metrics
  const getPerformanceMetrics = () => {
    const currentValue = portfolioItems?.reduce((sum, item) => sum + item.total_value, 0) || 0;
    const startingValue = 100000;
    const totalReturn = ((currentValue / startingValue) - 1) * 100;
    
    // Calculate daily returns for volatility (simplified)
    const history = getPortfolioHistory();
    const returns = [];
    for (let i = 1; i < history.length; i++) {
      const dailyReturn = ((history[i].value / history[i-1].value) - 1);
      returns.push(dailyReturn);
    }
    
    const avgReturn = returns.reduce((a, b) => a + b, 0) / (returns.length || 1);
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - avgReturn, 2), 0) / (returns.length || 1);
    const volatility = Math.sqrt(variance) * Math.sqrt(252) * 100; // Annualized
    
    // Sharpe Ratio (simplified, assuming 2% risk-free rate)
    const sharpeRatio = volatility > 0 ? ((avgReturn * 252 - 0.02) / (volatility / 100)) : 0;
    
    // Max Drawdown
    let maxDrawdown = 0;
    let peak = history[0]?.value || startingValue;
    history.forEach(point => {
      if (point.value > peak) peak = point.value;
      const drawdown = ((peak - point.value) / peak) * 100;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    });

    return {
      totalReturn: totalReturn.toFixed(2),
      volatility: volatility.toFixed(2),
      sharpeRatio: sharpeRatio.toFixed(2),
      maxDrawdown: maxDrawdown.toFixed(2)
    };
  };

  const sectorData = getSectorData();
  const historyData = getPortfolioHistory();
  const metrics = getPerformanceMetrics();

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="text-gray-200 font-semibold">{payload[0].name}</p>
          <p className="text-green-400 font-bold">
            ${payload[0].value.toLocaleString()}
          </p>
          <p className="text-gray-400 text-sm">
            {((payload[0].value / sectorData.reduce((a, b) => a + b.value, 0)) * 100).toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  const LineTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="text-gray-400 text-sm mb-1">{payload[0].payload.date}</p>
          <p className="text-green-400 font-bold text-lg">
            ${payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <p className="text-sm text-gray-400 mb-1">Total Return</p>
          <p className={`text-2xl font-bold ${parseFloat(metrics.totalReturn) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {metrics.totalReturn >= 0 ? '+' : ''}{metrics.totalReturn}%
          </p>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <p className="text-sm text-gray-400 mb-1">Volatility</p>
          <p className="text-2xl font-bold text-blue-400">{metrics.volatility}%</p>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <p className="text-sm text-gray-400 mb-1">Sharpe Ratio</p>
          <p className="text-2xl font-bold text-purple-400">{metrics.sharpeRatio}</p>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <p className="text-sm text-gray-400 mb-1">Max Drawdown</p>
          <p className="text-2xl font-bold text-orange-400">-{metrics.maxDrawdown}%</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sector Allocation Pie Chart */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-xl font-bold text-gray-100 mb-4">Sector Allocation</h3>
          {sectorData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sectorData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {sectorData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <div className="text-4xl mb-2">📊</div>
                <p>No holdings yet</p>
              </div>
            </div>
          )}
        </div>

        {/* Portfolio Value Over Time */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-xl font-bold text-gray-100 mb-4">Portfolio Performance</h3>
          {historyData.length > 1 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={historyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  stroke="#9ca3af"
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis 
                  stroke="#9ca3af"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<LineTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  dot={{ fill: '#10b981', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <div className="text-4xl mb-2">📈</div>
                <p>Make some trades to see your performance</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
