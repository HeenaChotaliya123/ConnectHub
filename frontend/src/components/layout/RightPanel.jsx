import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import FollowButton from '../user/FollowButton.jsx';
import toast from 'react-hot-toast';

export default function RightPanel() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [suggested, setSuggested] = useState([]);
  const [trends, setTrends]       = useState([]);

  useEffect(() => {
    const fetchSuggested = async () => {
      try {
        const { data } = await api.get('/users/suggested');
        setSuggested(data);
      } catch {}
    };
    fetchSuggested();

    // Mock trending topics
    setTrends([
      { tag: '#ReactJS',    posts: '12.4K' },
      { tag: '#WebDev',     posts: '9.1K'  },
      { tag: '#NodeJS',     posts: '7.8K'  },
      { tag: '#OpenSource', posts: '6.2K'  },
      { tag: '#MongoDB',    posts: '4.9K'  },
    ]);
  }, []);

  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??';

  return (
    <aside className="right-panel">
      {/* Suggested Users */}
      <div className="panel-section">
        <div className="section-header">
          <h3 className="panel-title">✨ Suggested for you</h3>
        </div>
        {suggested.length === 0 ? (
          <p className="text-muted text-sm">No suggestions right now</p>
        ) : (
          suggested.map((su) => (
            <div key={su._id} className="user-card" style={{ padding: '10px 8px' }}>
              <div
                style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', flex: 1 }}
                onClick={() => navigate(`/profile/${su._id}`)}
              >
                {su.profilePic
                  ? <img src={su.profilePic} alt={su.username} className="avatar avatar-md" />
                  : <div className="avatar avatar-md">{getInitials(su.username)}</div>}
                <div className="user-card-info">
                  <div className="user-card-name">{su.username}</div>
                  <div className="user-card-bio">{su.followers?.length || 0} followers</div>
                </div>
              </div>
              <FollowButton
                targetUserId={su._id}
                isFollowing={user?.following?.map(String)?.includes(su._id)}
                size="sm"
                onSuccess={(isF) => {
                  if (isF) toast.success(`Following @${su.username}`);
                  else toast(`Unfollowed @${su.username}`);
                }}
              />
            </div>
          ))
        )}
      </div>

      {/* Trending */}
      <div className="panel-section">
        <h3 className="panel-title">🔥 Trending</h3>
        {trends.map((t) => (
          <div
            key={t.tag}
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              transition: 'background var(--transition)',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-card-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-accent)' }}>{t.tag}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{t.posts} posts</div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6 }}>
        <p>© 2025 ConnectHub</p>
        <p style={{ marginTop: 4 }}>Built with React · Node.js · MongoDB · Socket.io</p>
      </div>
    </aside>
  );
}
