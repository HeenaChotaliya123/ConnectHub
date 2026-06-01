import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { useSocket } from '../context/SocketContext.jsx';
import api     from '../api/axios.js';
import Spinner from '../components/common/Spinner.jsx';
import toast   from 'react-hot-toast';

const NOTIF_ICONS = { like: '❤️', comment: '💬', follow: '👥' };
const NOTIF_LABELS = {
  like:    'liked your post',
  comment: 'commented on your post',
  follow:  'started following you',
};

export default function NotificationsPage() {
  const { socket }  = useSocket();
  const navigate    = useNavigate();
  const [notifs, setNotifs]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/notifications');
        setNotifs(data);
        // Mark as read
        if (data.some((n) => !n.read)) {
          await api.put('/notifications/read');
          setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
        }
      } catch { toast.error('Failed to load notifications'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  // Real-time new notification
  useEffect(() => {
    if (!socket) return;
    const handler = (notif) => {
      setNotifs((prev) => [notif, ...prev]);
      toast(`${notif.sender?.username} ${NOTIF_LABELS[notif.type]}`, { icon: NOTIF_ICONS[notif.type] });
    };
    socket.on('newNotification', handler);
    return () => socket.off('newNotification', handler);
  }, [socket]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifs((prev) => prev.filter((n) => n._id !== id));
    } catch { toast.error('Failed to delete notification'); }
  };

  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??';

  return (
    <section aria-label="Notifications">
      <div className="flex-between" style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, background: 'var(--gradient-text)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
          Notifications 🔔
        </h1>
        {notifs.length > 0 && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={async () => {
              try {
                await Promise.all(notifs.map((n) => api.delete(`/notifications/${n._id}`)));
                setNotifs([]);
                toast.success('Cleared all notifications');
              } catch { toast.error('Failed to clear'); }
            }}
          >
            Clear all
          </button>
        )}
      </div>

      {loading ? (
        <div className="page-loading" style={{ minHeight: 300 }}><Spinner size="lg" /></div>
      ) : notifs.length === 0 ? (
        <div className="empty-state glass-card" style={{ padding: 56 }}>
          <div className="empty-state-icon">🔔</div>
          <h3>All caught up!</h3>
          <p>No notifications yet. Interact with people to get started.</p>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '8px 0' }}>
          {notifs.map((n) => (
            <div
              key={n._id}
              className={`notif-item${!n.read ? ' unread' : ''}`}
              style={{ cursor: n.post ? 'pointer' : 'default' }}
              onClick={() => { if (n.post) navigate(`/profile/${n.sender?._id}`); }}
            >
              {/* Sender avatar */}
              <div
                style={{ cursor: 'pointer' }}
                onClick={(e) => { e.stopPropagation(); navigate(`/profile/${n.sender?._id}`); }}
              >
                {n.sender?.profilePic
                  ? <img src={n.sender.profilePic} alt={n.sender?.username} className="avatar avatar-md" />
                  : <div className="avatar avatar-md">{getInitials(n.sender?.username)}</div>}
              </div>

              {/* Icon badge */}
              <div className={`notif-icon ${n.type}`}>{NOTIF_ICONS[n.type]}</div>

              {/* Text */}
              <div style={{ flex: 1 }}>
                <p className="notif-text">
                  <strong
                    style={{ cursor: 'pointer' }}
                    onClick={(e) => { e.stopPropagation(); navigate(`/profile/${n.sender?._id}`); }}
                  >
                    @{n.sender?.username}
                  </strong>{' '}
                  {NOTIF_LABELS[n.type]}
                </p>
                {n.post?.content && (
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3, fontStyle: 'italic' }}>
                    "{n.post.content.slice(0, 60)}{n.post.content.length > 60 ? '…' : ''}"
                  </p>
                )}
                <p className="notif-time">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</p>
              </div>

              {/* Post thumbnail */}
              {n.post?.image && (
                <img src={n.post.image} alt="Post" style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
              )}

              {/* Delete */}
              <button
                style={{ color: 'var(--text-muted)', padding: 4, flexShrink: 0 }}
                onClick={(e) => { e.stopPropagation(); handleDelete(n._id); }}
                title="Remove"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
