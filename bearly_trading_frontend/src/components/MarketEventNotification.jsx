import { useState, useEffect } from 'react';
import api from '../services/api';

export default function MarketEventNotification() {
  const [events, setEvents] = useState([]);
  const [news, setNews] = useState([]);
  const [showNews, setShowNews] = useState(false);

  useEffect(() => {
    fetchActiveEvents();
    fetchNews();

    // Check for new events every 30 seconds
    const eventInterval = setInterval(fetchActiveEvents, 30000);
    
    // Randomly trigger events every 2-5 minutes
    const triggerInterval = setInterval(() => {
      if (Math.random() > 0.5) {
        triggerEvent();
      }
    }, 120000 + Math.random() * 180000);

    // Refresh news every minute
    const newsInterval = setInterval(fetchNews, 60000);

    return () => {
      clearInterval(eventInterval);
      clearInterval(triggerInterval);
      clearInterval(newsInterval);
    };
  }, []);

  const fetchActiveEvents = async () => {
    try {
      const response = await api.get('/market-events/active');
      setEvents(response.data.active_events || []);
    } catch (err) {
      console.error('Error fetching market events:', err);
    }
  };

  const fetchNews = async () => {
    try {
      const response = await api.get('/market-events/news');
      setNews(response.data.news || []);
    } catch (err) {
      console.error('Error fetching news:', err);
    }
  };

  const triggerEvent = async () => {
    try {
      const response = await api.post('/market-events/trigger');
      if (response.data.event) {
        setEvents(response.data.active_events || []);
      }
    } catch (err) {
      console.error('Error triggering event:', err);
    }
  };

  const getEventColor = (effectPercent) => {
    if (effectPercent > 0) return 'from-green-500 to-emerald-500';
    if (effectPercent < 0) return 'from-red-500 to-rose-500';
    return 'from-blue-500 to-indigo-500';
  };

  const getSentimentColor = (sentiment) => {
    if (sentiment === 'bullish') return 'text-green-500';
    if (sentiment === 'bearish') return 'text-red-500';
    return 'text-gray-400';
  };

  const formatTimeAgo = (timestamp) => {
    const minutes = Math.floor((new Date() - new Date(timestamp)) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-md space-y-2">
      {/* Active Event Notifications */}
      {events.map((event) => (
        <div
          key={event.id}
          className={`bg-gradient-to-r ${getEventColor(event.effect_percent)} p-0.5 rounded-lg shadow-lg animate-slide-in-right`}
        >
          <div className="bg-gray-900 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="text-3xl">{event.icon}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-white">{event.name}</h4>
                  <span className={`text-lg font-bold ${event.effect_percent > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {event.effect_percent > 0 ? '+' : ''}{event.effect_percent}%
                  </span>
                </div>
                <p className="text-sm text-gray-300 mb-2">{event.description}</p>
                {event.sector && (
                  <span className="inline-block px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded">
                    {event.sector}
                  </span>
                )}
                <div className="mt-2 text-xs text-gray-400">
                  Active for {event.duration_minutes} minutes
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* News Ticker Toggle */}
      <button
        onClick={() => setShowNews(!showNews)}
        className="w-full bg-gray-800 hover:bg-gray-700 text-white rounded-lg p-3 shadow-lg transition-all flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">📰</span>
          <span className="font-semibold">Market News</span>
        </div>
        <svg 
          className={`w-5 h-5 transition-transform ${showNews ? 'rotate-180' : ''}`}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* News Ticker */}
      {showNews && (
        <div className="bg-gray-800 rounded-lg shadow-lg p-4 max-h-96 overflow-y-auto animate-slide-in-right">
          <div className="space-y-3">
            {news.map((item, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm text-gray-200 flex-1">{item.headline}</p>
                  <span className={`text-xs font-semibold ${getSentimentColor(item.sentiment)}`}>
                    {item.sentiment === 'bullish' ? '↑' : item.sentiment === 'bearish' ? '↓' : '→'}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-mono text-yellow-500">{item.symbol}</span>
                  <span className="text-xs text-gray-500">{formatTimeAgo(item.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
