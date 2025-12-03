import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isNavOpen, setIsNavOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/trade', label: 'Trade', icon: '💰' },
    { path: '/portfolio', label: 'Portfolio', icon: '💼' },
    { path: '/challenges', label: 'Challenges', icon: '🎯' },
    { path: '/achievements', label: 'Achievements', icon: '🏅' },
    { path: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
    { path: '/learn', label: 'Learn', icon: '📚' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Collapsible Side Navigation */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 shadow-xl transform transition-transform duration-300 ease-in-out ${
        isNavOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-gray-900 to-gray-800">
            <Link to="/dashboard" className="flex items-center space-x-2">
              <img src="/bear-logo.png" alt="Bearly Trading" className="w-10 h-10" />
              <span className="text-xl font-bold" style={{ color: '#F2C97D' }}>Bearly Trading</span>
            </Link>
            <button
              onClick={() => setIsNavOpen(false)}
              className="text-xl"
              style={{ color: '#F2C97D' }}
              onMouseEnter={(e) => e.target.style.color = '#E0B76B'}
              onMouseLeave={(e) => e.target.style.color = '#F2C97D'}
            >
              ✕
            </button>
          </div>
          
          <nav className="flex-1 overflow-y-auto p-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsNavOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive(item.path)
                    ? 'text-gray-900'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
                style={isActive(item.path) ? { backgroundColor: '#F2C97D' } : {}}
                onMouseEnter={(e) => !isActive(item.path) && (e.currentTarget.style.color = '#F2C97D')}
                onMouseLeave={(e) => !isActive(item.path) && (e.currentTarget.style.color = '')}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-700">
            <div className="mb-3 p-3 bg-gray-800 rounded-lg border" style={{ borderColor: 'rgba(242, 201, 125, 0.3)' }}>
              <p className="text-sm font-medium" style={{ color: '#F2C97D' }}>{user?.username || 'Demo User'}</p>
              <p className="text-xs" style={{ color: '#E0B76B' }}>
                🪙{(user?.balance || 100000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 rounded-lg font-medium transition-colors"
              onMouseEnter={(e) => e.target.style.color = '#F2C97D'}
              onMouseLeave={(e) => e.target.style.color = ''}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Overlay */}
      {isNavOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsNavOpen(false)}
        ></div>
      )}

      {/* Top Bar */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 shadow-lg border-b border-gray-700 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <button
              onClick={() => setIsNavOpen(true)}
              className="flex items-center space-x-2"
              style={{ color: '#F2C97D' }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#E0B76B'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#F2C97D'}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <img src="/bear-logo.png" alt="Logo" className="w-8 h-8" />
              <span className="font-bold" style={{ color: '#F2C97D' }}>Bearly Trading</span>
            </button>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium" style={{ color: '#F2C97D' }}>{user?.username || 'Demo User'}</p>
                <p className="text-xs" style={{ color: '#E0B76B' }}>
                  🪙{(user?.balance || 100000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-gray-100">
          {children}
        </div>
      </main>
    </div>
  );
}
