import { useState, useEffect, useRef } from 'react';
import { formatDistanceToNow } from 'date-fns';
import Modal from '../common/Modal.jsx';
import Spinner from '../common/Spinner.jsx';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function PostModal({ post, onClose }) {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const [comments, setComments]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [text, setText]           = useState('');
  const [submitting, setSubmitting] = useState(false);
  const bottomRef = useRef();

  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??';

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/comments/post/${post._id}`);
        setComments(data);
      } catch { toast.error('Failed to load comments'); }
      finally { setLoading(false); }
    };
    load();
  }, [post._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/comments', { postId: post._id, content: text.trim() });
      setComments((prev) => [...prev, data]);
      setText('');
    } catch { toast.error('Failed to add comment'); }
    finally { setSubmitting(false); }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      toast.success('Comment deleted');
    } catch { toast.error('Failed to delete comment'); }
  };

  const author = post.author;
  const authorId = author?._id || author;

  return (
    <Modal title="Post" onClose={onClose}>
      {/* Post content */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <div style={{ cursor: 'pointer' }} onClick={() => { navigate(`/profile/${authorId}`); onClose(); }}>
          {author?.profilePic
            ? <img src={author.profilePic} alt={author?.username} className="avatar avatar-md" />
            : <div className="avatar avatar-md">{getInitials(author?.username)}</div>}
        </div>
        <div>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 14 }}>{author?.username}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          </div>
          {post.content && <p style={{ marginTop: 8, fontSize: 15, color: 'var(--text-primary)', lineHeight: 1.6 }}>{post.content}</p>}
        </div>
      </div>

      {post.image && (
        <img src={post.image} alt="Post" style={{ width: '100%', borderRadius: 14, marginBottom: 16, objectFit: 'cover', maxHeight: 320 }} loading="lazy" />
      )}

      <div className="divider" />

      {/* Comments list */}
      <div style={{ maxHeight: 300, overflowY: 'auto', marginBottom: 16, paddingRight: 4 }}>
        {loading ? (
          <div className="page-loading"><Spinner /></div>
        ) : comments.length === 0 ? (
          <div className="empty-state" style={{ padding: '24px 0' }}>
            <div className="empty-state-icon">💬</div>
            <p>No comments yet — be the first!</p>
          </div>
        ) : (
          comments.map((c) => (
            <div key={c._id} className="comment-item">
              <div style={{ cursor: 'pointer' }} onClick={() => { navigate(`/profile/${c.author?._id}`); onClose(); }}>
                {c.author?.profilePic
                  ? <img src={c.author.profilePic} alt={c.author?.username} className="avatar avatar-sm" />
                  : <div className="avatar avatar-sm">{getInitials(c.author?.username)}</div>}
              </div>
              <div className="comment-body">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="comment-author">{c.author?.username}</span>
                  <span className="comment-time">{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</span>
                </div>
                <p className="comment-text">{c.content}</p>
              </div>
              {c.author?._id === user?._id && (
                <button
                  style={{ color: 'var(--text-muted)', fontSize: 13, padding: 4, flexShrink: 0 }}
                  onClick={() => handleDeleteComment(c._id)}
                  title="Delete comment"
                >
                  🗑️
                </button>
              )}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Add comment */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        {user?.profilePic
          ? <img src={user.profilePic} alt={user.username} className="avatar avatar-sm" />
          : <div className="avatar avatar-sm">{getInitials(user?.username)}</div>}
        <input
          className="input-field"
          placeholder="Add a comment…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={300}
          style={{ borderRadius: 'var(--radius-full)' }}
        />
        <button
          type="submit"
          className="btn btn-primary btn-sm"
          disabled={!text.trim() || submitting}
        >
          {submitting ? '…' : 'Post'}
        </button>
      </form>
    </Modal>
  );
}
