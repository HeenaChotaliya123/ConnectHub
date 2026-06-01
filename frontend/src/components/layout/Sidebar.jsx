import { NavLink, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../api/axios.js';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { to: '/',             icon: '🏠', label: 'Home' },
  { to: '/explore',      icon: '🔭', label: 'Explore' },
  { to: '/notifications',icon: '🔔', label: 'Notifications', badge: true },
  { to: '/messages',     icon: '💬', label: 'Messages', badge: true },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch]   = useState('');
  const [results, setResults] = useState([]);
  const searchRef = useRef(null);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch unread notifications count
  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const { data } = await api.get('/notifications');
        setUnreadCount(data.filter((n) => !n.read).length);
      } catch {}
    };
    fetchNotifs();
  }, []);

  // Search debounce
  useEffect(() => {
    if (!search.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get(`/users/search?q=${encodeURIComponent(search)}`);
        setResults(data);
      } catch {}
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Close search on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!searchRef.current?.contains(e.target)) setResults([]);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??';

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🌐</div>
        <span className="sidebar-logo-text">ConnectHub</span>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 8 }} ref={searchRef}>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 15 }}>🔍</span>
          <input
            className="input-field"
            style={{ paddingLeft: 36, borderRadius: 'var(--radius-full)' }}
            placeholder="Search people…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            id="sidebar-search"
          />
        </div>
        {results.length > 0 && (
          <div className="search-results">
            {results.map((u) => (
              <div
                key={u._id}
                className="user-card"
                onClick={() => { navigate(`/profile/${u._id}`); setSearch(''); setResults([]); }}
              >
                {u.profilePic
                  ? <img src={u.profilePic} alt={u.username} className="avatar avatar-md" />
                  : <div className="avatar avatar-md">{getInitials(u.username)}</div>}
                <div className="user-card-info">
                  <div className="user-card-name">{u.username}</div>
                  {u.bio && <div className="user-card-bio">{u.bio}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `sidebar-nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge && item.to === '/notifications' && unreadCount > 0 && (
              <span className="sidebar-nav-badge">{unreadCount}</span>
            )}
          </NavLink>
        ))}

        <NavLink
          to={`/profile/${user?._id}`}
          className={({ isActive }) => `sidebar-nav-item${isActive ? ' active' : ''}`}
        >
          <span className="nav-icon">👤</span>
          <span>Profile</span>
        </NavLink>
      </nav>

      {/* New Post button */}
      <button className="sidebar-post-btn" onClick={() => navigate('/')}>
        ✦ New Post
      </button>

      {/* Current user */}
      <div className="sidebar-user" onClick={() => navigate(`/profile/${user?._id}`)}>
        {user?.profilePic
          ? <img src={user.profilePic} alt={user.username} className="avatar avatar-md" />
          : <div className="avatar avatar-md">{getInitials(user?.username)}</div>}
        <div className="sidebar-user-info">
          <div className="sidebar-user-name truncate">{user?.username}</div>
          <div className="sidebar-user-handle truncate">{user?.email}</div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); handleLogout(); }}
          style={{ color: 'var(--text-muted)', fontSize: 16, padding: 4 }}
          title="Logout"
        >
          ↩
        </button>
      </div>
    </aside>
  );
}
