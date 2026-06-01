import { useState, useEffect, useRef } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSocket } from '../../context/SocketContext.jsx';
import Spinner from '../common/Spinner.jsx';
import toast from 'react-hot-toast';

export default function ChatWindow({ conversation, onNewMessage }) {
  const { user }   = useAuth();
  const { socket } = useSocket();
  const navigate   = useNavigate();

  const [messages, setMessages]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [text, setText]           = useState('');
  const [sending, setSending]     = useState(false);
  const [typing, setTyping]       = useState(false);
  const [typingUser, setTypingUser] = useState('');

  const bottomRef   = useRef();
  const typingTimer = useRef();

  const other = conversation?.participants?.find((p) => p._id !== user?._id);
  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??';

  // Load messages
  useEffect(() => {
    if (!conversation) return;
    setLoading(true);
    const load = async () => {
      try {
        const { data } = await api.get(`/messages/${conversation._id}`);
        setMessages(data);
      } catch { toast.error('Failed to load messages'); }
      finally { setLoading(false); }
    };
    load();

    // Join socket room
    socket?.emit('joinConversation', conversation._id);
    return () => socket?.emit('leaveConversation', conversation._id);
  }, [conversation?._id, socket]);

  // Real-time incoming messages
  useEffect(() => {
    if (!socket) return;
    const handler = ({ message, conversationId }) => {
      if (String(conversationId) === String(conversation?._id)) {
        setMessages((prev) => [...prev, message]);
        onNewMessage?.(conversationId, message);
      }
    };
    socket.on('newMessage', handler);
    return () => socket.off('newMessage', handler);
  }, [socket, conversation?._id]);

  // Typing events
  useEffect(() => {
    if (!socket || !conversation) return;
    const onTyping = ({ username }) => {
      setTyping(true);
      setTypingUser(username);
    };
    const onStop = () => { setTyping(false); setTypingUser(''); };
    socket.on('userTyping', onTyping);
    socket.on('userStopTyping', onStop);
    return () => { socket.off('userTyping', onTyping); socket.off('userStopTyping', onStop); };
  }, [socket, conversation?._id]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const handleInput = (e) => {
    setText(e.target.value);
    socket?.emit('typing', {
      conversationId: conversation._id,
      userId: user._id,
      username: user.username,
    });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socket?.emit('stopTyping', { conversationId: conversation._id, userId: user._id });
    }, 1500);
  };

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    const content = text.trim();
    setText('');
    socket?.emit('stopTyping', { conversationId: conversation._id, userId: user._id });
    setSending(true);
    try {
      const { data } = await api.post('/messages', {
        conversationId: conversation._id,
        content,
      });
      setMessages((prev) => [...prev, data.message]);
      onNewMessage?.(conversation._id, data.message);
    } catch { toast.error('Failed to send message'); setText(content); }
    finally { setSending(false); }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!conversation) {
    return (
      <div className="chat-window">
        <div className="chat-empty">
          <div className="chat-empty-icon">💬</div>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: 16, fontWeight: 600 }}>Select a conversation</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Choose someone from the list to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      {/* Header */}
      <div className="chat-header">
        <div
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
          onClick={() => navigate(`/profile/${other?._id}`)}
        >
          <div style={{ position: 'relative' }}>
            {other?.profilePic
              ? <img src={other.profilePic} alt={other?.username} className="avatar avatar-md" />
              : <div className="avatar avatar-md">{getInitials(other?.username)}</div>}
            {other?.isOnline && (
              <span style={{
                position: 'absolute', bottom: 1, right: 1,
                width: 10, height: 10, background: 'var(--success)',
                borderRadius: '50%', border: '2px solid var(--bg-base)',
              }} />
            )}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>{other?.username}</div>
            <div style={{ fontSize: 12, color: other?.isOnline ? 'var(--success)' : 'var(--text-muted)' }}>
              {other?.isOnline ? '● Online' : '○ Offline'}
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {loading ? (
          <div className="page-loading"><Spinner /></div>
        ) : messages.length === 0 ? (
          <div className="chat-empty" style={{ flex: 1, justifyContent: 'center' }}>
            <div className="chat-empty-icon">👋</div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Say hi to <strong style={{ color: 'var(--text-secondary)' }}>@{other?.username}</strong>!
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = String(msg.sender?._id || msg.sender) === String(user?._id);
            return (
              <div key={msg._id} className={`msg-bubble-wrap${isMine ? ' mine' : ''}`}>
                {!isMine && (
                  msg.sender?.profilePic
                    ? <img src={msg.sender.profilePic} alt={msg.sender?.username} className="avatar avatar-sm" />
                    : <div className="avatar avatar-sm">{getInitials(msg.sender?.username)}</div>
                )}
                <div>
                  <div className={`msg-bubble${isMine ? ' mine' : ' theirs'}`}>{msg.content}</div>
                  <span className={`msg-time${isMine ? ' mine' : ''}`}>
                    {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                    {isMine && msg.seen && ' · Seen'}
                  </span>
                </div>
              </div>
            );
          })
        )}

        {typing && (
          <div className="typing-indicator">
            <em>{typingUser} is typing…</em>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat-input-bar">
        <input
          className="chat-input"
          placeholder={`Message @${other?.username}…`}
          value={text}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          maxLength={1000}
          id="chat-message-input"
        />
        <button
          className="chat-send-btn"
          onClick={handleSend}
          disabled={!text.trim() || sending}
          aria-label="Send message"
        >
          {sending ? '…' : '➤'}
        </button>
      </div>
    </div>
  );
}
