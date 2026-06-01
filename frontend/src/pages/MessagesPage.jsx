import { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import api from '../api/axios.js';
import ConversationList from '../components/chat/ConversationList.jsx';
import ChatWindow       from '../components/chat/ChatWindow.jsx';
import Spinner          from '../components/common/Spinner.jsx';
import toast            from 'react-hot-toast';

export default function MessagesPage() {
  const { socket }  = useSocket();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv]       = useState(null);
  const [loading, setLoading]             = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/messages/conversations');
        setConversations(data);
      } catch { toast.error('Failed to load conversations'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  // Real-time: update last message in conversation list
  useEffect(() => {
    if (!socket) return;
    const handler = ({ message, conversationId }) => {
      setConversations((prev) => {
        const updated = prev.map((c) =>
          String(c._id) === String(conversationId)
            ? { ...c, lastMessage: { text: message.content, sender: message.sender?._id, seen: false }, updatedAt: new Date().toISOString() }
            : c
        );
        // Sort by most recent
        return [...updated].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      });
    };
    socket.on('newMessage', handler);
    return () => socket.off('newMessage', handler);
  }, [socket]);

  if (loading) return <div className="page-loading" style={{ minHeight: 400 }}><Spinner size="lg" /></div>;

  return (
    <section aria-label="Messages" style={{ height: 'calc(100vh - 48px)' }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 16, background: 'var(--gradient-text)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
        Messages 💬
      </h1>

      <div className="messages-layout" style={{ height: 'calc(100vh - 120px)' }}>
        <ConversationList
          conversations={conversations}
          activeId={activeConv?._id}
          onSelect={setActiveConv}
        />
        <ChatWindow
          conversation={activeConv}
          onNewMessage={(convId, msg) => {
            setConversations((prev) => {
              const updated = prev.map((c) =>
                String(c._id) === String(convId)
                  ? { ...c, lastMessage: { text: msg.content, sender: msg.sender?._id, seen: false }, updatedAt: new Date().toISOString() }
                  : c
              );
              return [...updated].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
            });
          }}
        />
      </div>
    </section>
  );
}
