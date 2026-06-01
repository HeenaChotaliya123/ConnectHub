import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import toast from 'react-hot-toast';

export default function PostCard({ post: initialPost, onDelete, onOpenComments }) {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const [post, setPost]         = useState(initialPost);
  const [deleting, setDeleting] = useState(false);

  const isLiked  = post.likes?.map(String).includes(user?._id);
  const isOwn    = post.author?._id === user?._id || post.author === user?._id;
  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??';

  const handleLike = async () => {
    try {
      const { data } = await api.put(`/posts/${post._id}/like`);
      setPost((p) => ({
        ...p,
        likes: data.liked
          ? [...(p.likes || []), user._id]
          : (p.likes || []).filter((id) => String(id) !== user._id),
      }));
    } catch { toast.error('Failed to like post'); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    setDeleting(true);
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete?.(post._id);
      toast.success('Post deleted');
    } catch { toast.error('Failed to delete post'); }
    finally { setDeleting(false); }
  };

  const authorId = post.author?._id || post.author;
  const author   = post.author;

  return (
    <article className="post-card glass-card">
      {/* Header */}
      <div className="post-header">
        <div
          style={{ cursor: 'pointer' }}
          onClick={() => navigate(`/profile/${authorId}`)}
        >
          {author?.profilePic
            ? <img src={author.profilePic} alt={author.username} className="avatar avatar-md" />
            : <div className="avatar avatar-md">{getInitials(author?.username)}</div>}
        </div>

        <div className="post-author-info">
          <div
            className="post-author-name"
            style={{ cursor: 'pointer' }}
            onClick={() => navigate(`/profile/${authorId}`)}
          >
            {author?.username || 'Unknown'}
          </div>
          <div className="post-author-handle">
            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          </div>
        </div>

        {isOwn && (
          <button
            className="post-delete-btn"
            onClick={handleDelete}
            disabled={deleting}
            title="Delete post"
            aria-label="Delete post"
          >
            {deleting ? '…' : '🗑️'}
          </button>
        )}
      </div>

      {/* Content */}
      {post.content && <p className="post-content">{post.content}</p>}

      {/* Image */}
      {post.image && (
        <img
          src={post.image}
          alt="Post"
          className="post-image"
          onClick={() => onOpenComments?.(post)}
          style={{ cursor: 'pointer' }}
          loading="lazy"
        />
      )}

      {/* Actions */}
      <div className="post-actions">
        <button
          className={`post-action-btn${isLiked ? ' liked' : ''}`}
          onClick={handleLike}
          aria-label={isLiked ? 'Unlike' : 'Like'}
        >
          <span className="icon">{isLiked ? '❤️' : '🤍'}</span>
          <span>{post.likes?.length || 0}</span>
        </button>

        <button
          className="post-action-btn"
          onClick={() => onOpenComments?.(post)}
          aria-label="Comments"
        >
          <span className="icon">💬</span>
          <span>{post.commentsCount || 0}</span>
        </button>

        <button
          className="post-action-btn"
          onClick={() => {
            navigator.clipboard?.writeText(window.location.origin + `/profile/${authorId}`);
            toast.success('Link copied!');
          }}
          aria-label="Share"
        >
          <span className="icon">🔗</span>
          <span>Share</span>
        </button>
      </div>
    </article>
  );
}
