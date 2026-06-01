import { useState, useRef } from 'react';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import toast from 'react-hot-toast';

export default function CreatePost({ onPostCreated }) {
  const { user } = useAuth();
  const [content, setContent]       = useState('');
  const [imageFile, setImageFile]   = useState(null);
  const [preview, setPreview]       = useState('');
  const [loading, setLoading]       = useState(false);
  const fileRef = useRef();

  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??';

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImageFile(null);
    setPreview('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!content.trim() && !imageFile) {
      toast.error('Write something or add an image');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('content', content.trim());
      if (imageFile) fd.append('image', imageFile);

      const { data } = await api.post('/posts', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setContent('');
      removeImage();
      onPostCreated?.(data);
      toast.success('Post created! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-post glass-card">
      <div className="create-post-body">
        {/* Avatar */}
        {user?.profilePic
          ? <img src={user.profilePic} alt={user.username} className="avatar avatar-md" style={{ flexShrink: 0 }} />
          : <div className="avatar avatar-md" style={{ flexShrink: 0 }}>{getInitials(user?.username)}</div>}

        <div className="create-post-input-wrap">
          <textarea
            className="create-post-textarea"
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={content.length > 80 ? 4 : 2}
            maxLength={500}
          />

          {/* Image preview */}
          {preview && (
            <div className="create-post-image-preview">
              <img src={preview} alt="preview" />
              <button className="create-post-image-remove" onClick={removeImage}>✕</button>
            </div>
          )}

          {/* Footer */}
          <div className="create-post-footer">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              id="post-image-input"
              onChange={handleImage}
            />
            <button
              className="create-post-media-btn"
              onClick={() => fileRef.current?.click()}
              title="Add image"
            >
              🖼️
            </button>

            {content.length > 0 && (
              <span style={{ fontSize: 12, color: content.length > 450 ? 'var(--danger)' : 'var(--text-muted)', marginLeft: 'auto', marginRight: 8 }}>
                {content.length}/500
              </span>
            )}

            <button
              className="btn btn-primary btn-sm"
              style={{ marginLeft: content.length > 0 ? 0 : 'auto' }}
              onClick={handleSubmit}
              disabled={loading || (!content.trim() && !imageFile)}
            >
              {loading ? '…' : 'Post ✦'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
