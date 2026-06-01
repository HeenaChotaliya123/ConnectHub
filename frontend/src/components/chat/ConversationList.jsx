import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../../context/AuthContext.jsx';

export default function ConversationList({ conversations, activeId, onSelect }) {
  const { user } = useAuth();
  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??';

  if (conversations.length === 0) {
    return (
      <div className="conv-list">
        <div className="empty-state">
          <div className="empty-state-icon">💌</div>
          <h3>No conversations yet</h3>
          <p>Visit a profile and start chatting!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="conv-list glass-card" style={{ borderRadius: 'var(--radius-lg)', padding: '8px 0', overflow: 'hidden' }}>
      <div style={{ padding: '16px 16px 8px', fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
        💬 Messages
      </div>
      {conversations.map((conv) => {
        const other = conv.participants?.find((p) => p._id !== user?._id);
        const isActive = String(conv._id) === String(activeId);
        const isUnread = conv.lastMessage?.sender !== user?._id && !conv.lastMessage?.seen;

        return (
          <div
            key={conv._id}
            className={`conv-item${isActive ? ' active' : ''}`}
            onClick={() => onSelect(conv)}
          >
            <div style={{ position: 'relative', flexShrink: 0 }}>
              {other?.profilePic
                ? <img src={other.profilePic} alt={other?.username} className="avatar avatar-md" />
                : <div className="avatar avatar-md">{getInitials(other?.username)}</div>}
              {other?.isOnline && (
                <span style={{
                  position: 'absolute', bottom: 1, right: 1,
                  width: 9, height: 9, background: 'var(--success)',
                  borderRadius: '50%', border: '2px solid var(--bg-base)',
                }} />
              )}
            </div>

            <div className="conv-info">
              <div className="conv-name" style={{ fontWeight: isUnread ? 700 : 500 }}>
                {other?.username || 'Unknown'}
              </div>
              <div className="conv-last" style={{ color: isUnread ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                {conv.lastMessage?.text
                  ? (conv.lastMessage.sender === user?._id ? `You: ${conv.lastMessage.text}` : conv.lastMessage.text)
                  : 'No messages yet'}
              </div>
            </div>

            <div className="conv-meta">
              {conv.updatedAt && (
                <span className="conv-time">
                  {formatDistanceToNow(new Date(conv.updatedAt), { addSuffix: false })}
                </span>
              )}
              {isUnread && <span className="conv-unread-dot" />}
            </div>
          </div>
        );
      })}
    </div>
  );
}
