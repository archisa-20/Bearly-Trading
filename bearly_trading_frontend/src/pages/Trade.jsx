import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { tradingAPI } from '../services/api';
import Layout from '../components/Layout';
import { getMarketStatus } from '../utils/marketHours';

export default function Trade() {
  const { user } = useAuth();
  const toast = useToast();
  
  const [symbol, setSymbol] = useState('');
  const [quantity, setQuantity] = useState('');
  const [quote, setQuote] = useState(null);
  const [tradeType, setTradeType] = useState('BUY');
  const [loading, setLoading] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [marketStatus, setMarketStatus] = useState(getMarketStatus());
  const [stockList, setStockList] = useState([]);
  const [stocksLoading, setStocksLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Popular stocks to fetch data for
  const availableStocks = [
    'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX',
    'AMD', 'INTC', 'CSCO', 'ORCL', 'IBM', 'CRM', 'ADBE', 'PYPL',
    'DIS', 'NFLX', 'BA', 'GE', 'CAT', 'MMM', 'HON', 'UPS',
    'JPM', 'BAC', 'WFC', 'GS', 'MS', 'C', 'V', 'MA',
    'JNJ', 'PFE', 'UNH', 'ABBV', 'TMO', 'ABT', 'DHR', 'BMY',
    'XOM', 'CVX', 'COP', 'SLB', 'EOG', 'PSX', 'VLO', 'MPC',
    'WMT', 'HD', 'COST', 'TGT', 'LOW', 'NKE', 'SBUX', 'MCD'
  ];

  useEffect(() => {
    // Update market status every minute
    const interval = setInterval(() => {
      setMarketStatus(getMarketStatus());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Fetch stock data for popular stocks
    const fetchStockData = async () => {
      setStocksLoading(true);
      try {
        const promises = availableStocks.map(async (sym) => {
          try {
            const response = await tradingAPI.getQuote(sym);
            return response.data;
          } catch (err) {
            return null;
          }
        });
        
        const results = await Promise.all(promises);
        const validStocks = results.filter(stock => stock !== null);
        setStockList(validStocks);
      } catch (err) {
        console.error('Error fetching stock data:', err);
      } finally {
        setStocksLoading(false);
      }
    };

    fetchStockData();
    
    // Refresh stock data every 30 seconds
    const interval = setInterval(fetchStockData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleGetQuote = async (e) => {
    e.preventDefault();
    if (!symbol) return;

    setQuoteLoading(true);
    setMessage(null);
    
    try {
      const response = await tradingAPI.getQuote(symbol.toUpperCase());
      const quoteData = response.data;
      setQuote({
        symbol: quoteData.symbol,
        name: quoteData.name,
        price: quoteData.current_price,
        change: quoteData.change,
        change_percent: quoteData.change_percent
      });
    } catch (err) {
      console.error('Error fetching quote:', err);
      toast.error(err.response?.data?.detail || 'Failed to get stock quote. Please check the symbol and try again.');
      setQuote(null);
    } finally {
      setQuoteLoading(false);
    }
  };

  const handleTrade = async (e) => {
    e.preventDefault();
    if (!quote || !quantity || quantity <= 0) return;

    // Check if user is authenticated
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('You are not logged in. Please log in and try again.');
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await tradingAPI.executeTrade({
        symbol: symbol.toUpperCase(),
        quantity: parseInt(quantity),
        trade_type: tradeType.toLowerCase()
      });
      
      toast.success(`Successfully ${tradeType === 'BUY' ? 'bought' : 'sold'} ${quantity} shares of ${symbol.toUpperCase()} at 🪙${quote.price.toFixed(2)}`, 4000);
      setQuantity('');
      setQuote(null);
      setSymbol('');
    } catch (err) {
      console.error('Error executing trade:', err);
      if (err.response?.status === 401) {
        toast.error('Session expired. Please log out and log back in.');
      } else {
        toast.error(err.response?.data?.detail || 'Failed to execute trade. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const totalCost = quote && quantity ? quote.price * parseInt(quantity) : 0;
  const canAfford = user?.balance >= totalCost;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-100">Trade Stocks</h1>
            <p className="text-gray-400 mt-2">Search for stocks and execute trades instantly</p>
          </div>
          <div className={`px-4 py-2 rounded-lg border-2 ${marketStatus.isOpen ? 'bg-green-900/20 border-green-600' : 'bg-gray-700 border-gray-600'}`}>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${marketStatus.isOpen ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></div>
              <span className={`text-sm font-semibold ${marketStatus.isOpen ? 'text-green-400' : 'text-gray-400'}`}>
                {marketStatus.message}
              </span>
            </div>
          </div>
        </div>

        {/* Stock Quote Search */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-100 mb-4">Get Stock Quote</h2>
          <form onSubmit={handleGetQuote} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Stock Symbol (e.g., AAPL, MSFT, GOOGL)
              </label>
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  className="input-field flex-1"
                  placeholder="Enter stock symbol"
                  required
                />
                <button
                  type="submit"
                  disabled={quoteLoading || !symbol}
                  className="btn-primary px-6"
                >
                  {quoteLoading ? 'Loading...' : 'Get Quote'}
                </button>
              </div>
            </div>
          </form>

          {/* Quote Display */}
          {quote && (
            <div className="mt-6 p-6 bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg border border-primary-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{quote.symbol}</h3>
                  <p className="text-gray-700">{quote.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-primary-700">
                    ${quote.price.toFixed(2)}
                  </p>
                  <p className={`text-sm font-medium ${
                    quote.change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {quote.change >= 0 ? '+' : ''}{quote.change.toFixed(2)} ({quote.change_percent >= 0 ? '+' : ''}{quote.change_percent.toFixed(2)}%)
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Trade Form */}
        {quote && (
          <div className="card">
            <h2 className="text-xl font-bold text-gray-100 mb-4">Execute Trade</h2>
            <form onSubmit={handleTrade} className="space-y-6">
              {/* Trade Type */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Trade Type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTradeType('BUY')}
                    className={`py-3 px-4 rounded-lg font-semibold transition-colors ${
                      tradeType === 'BUY'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    Buy
                  </button>
                  <button
                    type="button"
                    onClick={() => setTradeType('SELL')}
                    className={`py-3 px-4 rounded-lg font-semibold transition-colors ${
                      tradeType === 'SELL'
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    Sell
                  </button>
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Quantity (shares)
                </label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="input-field"
                  placeholder="Enter number of shares"
                  required
                />
              </div>

              {/* Order Summary */}
              {quantity && parseInt(quantity) > 0 && (
                <div className="bg-gray-700 p-4 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">Price per share:</span>
                    <span className="font-semibold">🪙{quote.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">Quantity:</span>
                    <span className="font-semibold text-gray-100">{quantity} shares</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">Trading Fee (0.1%):</span>
                    <span className="font-semibold text-gray-100">🪙{(totalCost * 0.001).toFixed(2)}</span>
                  </div>
                  <div className="border-t border-gray-600 pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="font-semibold text-gray-100">Total {tradeType === 'BUY' ? 'Cost' : 'Proceeds'}:</span>
                      <span className="text-xl font-bold text-yellow-500">
                        🪙{(totalCost + totalCost * 0.001).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm mt-2">
                    <span className="text-gray-300">Your Balance:</span>
                    <span className={`font-semibold ${canAfford ? 'text-green-600' : 'text-red-600'}`}>
                      🪙{user?.balance?.toFixed(2) || '0.00'}
                    </span>
                  </div>
                  {tradeType === 'BUY' && !canAfford && (
                    <p className="text-red-600 text-sm mt-2">Insufficient funds for this trade</p>
                  )}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || !quantity || parseInt(quantity) <= 0 || (tradeType === 'BUY' && !canAfford)}
                className={`w-full py-3 text-lg font-semibold rounded-lg transition-colors ${
                  tradeType === 'BUY'
                    ? 'btn-success'
                    : 'btn-danger'
                }`}
              >
                {loading ? 'Processing...' : `${tradeType === 'BUY' ? 'Buy' : 'Sell'} ${symbol}`}
              </button>
            </form>
          </div>
        )}

        {/* Popular Stocks Quick Actions */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-100 mb-4">Quick Trade</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX'].map((stock) => (
              <button
                key={stock}
                onClick={() => {
                  setSymbol(stock);
                  handleGetQuote({ preventDefault: () => {} });
                }}
                className="p-3 bg-gray-700 hover:bg-yellow-500 border border-gray-600 hover:border-yellow-400 rounded-lg text-center font-semibold text-gray-300 hover:text-gray-900 transition-colors"
              >
                {stock}
              </button>
            ))}
          </div>
        </div>

        {/* All Available Stocks Table */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-100">Available Stocks</h2>
              <p className="text-sm text-gray-400 mt-1">Click any row to get a quote and start trading</p>
            </div>
            {stocksLoading && (
              <div className="flex items-center space-x-2 text-yellow-500">
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-sm">Loading prices...</span>
              </div>
            )}
          </div>

          {/* Search Bar */}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Search stocks by symbol or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field"
            />
          </div>

          {/* Stocks Table */}
          {stockList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-600">
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Symbol</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Company</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-300">Price</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-300">Change</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-300">Change %</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-300">Volume</th>
                  </tr>
                </thead>
                <tbody>
                  {stockList
                    .filter(stock => 
                      searchTerm === '' || 
                      stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      stock.name.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((stock) => (
                      <tr 
                        key={stock.symbol} 
                        onClick={() => {
                          setSymbol(stock.symbol);
                          handleGetQuote({ preventDefault: () => {} });
                        }}
                        className="border-b border-gray-700 hover:bg-gray-700 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4">
                          <span className="font-bold text-yellow-500">{stock.symbol}</span>
                        </td>
                        <td className="py-3 px-4 text-gray-300">
                          <span className="text-sm">{stock.name}</span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="font-semibold text-gray-100">
                            🪙{stock.current_price.toFixed(2)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className={`font-semibold ${stock.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className={`font-semibold ${stock.change_percent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {stock.change_percent >= 0 ? '+' : ''}{stock.change_percent.toFixed(2)}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-gray-400 text-sm">
                          {(stock.volume / 1000000).toFixed(2)}M
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <div className="text-5xl mb-4">📊</div>
              <p>Loading stock data...</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
