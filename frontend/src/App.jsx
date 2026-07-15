import React, { useState, useEffect } from 'react';
import { LogOut, BookOpen, User, ShieldAlert, Award } from 'lucide-react';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import VideoPlayer from './components/VideoPlayer';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [currentView, setCurrentView] = useState('auth'); // auth, dashboard, watch
  const [activeVideoId, setActiveVideoId] = useState(null);
  const [notifications, setNotifications] = useState([]);

  // Load user session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
      setCurrentView('dashboard');
    }
  }, []);

  // Show floating notifications
  const addNotification = (message, type = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, message, type }]);
    
    // Automatically dismiss after 4 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  const handleLogin = (userData, tokenData) => {
    setUser(userData);
    setToken(tokenData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', tokenData);
    setCurrentView('dashboard');
    addNotification(`Welcome back, ${userData.username}!`, 'success');
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setActiveVideoId(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setCurrentView('auth');
    addNotification('Logged out successfully', 'info');
  };

  const navigateToVideo = (videoId) => {
    setActiveVideoId(videoId);
    setCurrentView('watch');
  };

  const navigateToDashboard = () => {
    setActiveVideoId(null);
    setCurrentView('dashboard');
  };

  // API Request helper with authorization token headers
  const apiRequest = async (endpoint, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers
    };

    try {
      const response = await fetch(endpoint, { ...options, headers });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }
      return data;
    } catch (error) {
      addNotification(error.message, 'error');
      throw error;
    }
  };

  return (
    <div className="app-container">
      {/* Header bar - visible when logged in */}
      {user && (
        <header className="app-header">
          <div className="header-brand" onClick={navigateToDashboard}>
            <BookOpen size={24} />
            <span>EduShield</span>
          </div>
          <div className="header-nav">
            <div className="user-badge">
              <div className="user-avatar">
                {user.username.substring(0, 2).toUpperCase()}
              </div>
              <span>{user.username}</span>
            </div>
            <button className="btn-logout" onClick={handleLogout} title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </header>
      )}

      {/* Main Content Area */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {currentView === 'auth' && (
          <Auth onAuthSuccess={handleLogin} addNotification={addNotification} />
        )}
        
        {currentView === 'dashboard' && (
          <Dashboard 
            user={user} 
            navigateToVideo={navigateToVideo} 
            apiRequest={apiRequest} 
          />
        )}

        {currentView === 'watch' && activeVideoId && (
          <VideoPlayer 
            user={user}
            videoId={activeVideoId} 
            onBack={navigateToDashboard} 
            apiRequest={apiRequest}
            addNotification={addNotification}
          />
        )}
      </main>

      {/* Toast Notifications System */}
      <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {notifications.map(n => (
          <div key={n.id} className={`notification-toast ${n.type}`}>
            <ShieldAlert size={16} />
            <span>{n.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
