import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api        from '../api/axios.js';
import PostCard   from '../components/post/PostCard.jsx';
import PostModal  from '../components/post/PostModal.jsx';
import FollowButton from '../components/user/FollowButton.jsx';
import Modal      from '../components/common/Modal.jsx';
import Spinner    from '../components/common/Spinner.jsx';
import toast      from 'react-hot-toast';

export default function ProfilePage() {
  const { id }   = useParams();
  const { user: me, updateUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile]   = useState(null);
  const [posts, setPosts]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);
  const [tab, setTab]           = useState('posts');
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ username: '', bio: '', link: '', currentPassword: '', newPassword: '' });
  const [editLoading, setEditLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile]   = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [coverPreview, setCoverPreview]   = useState('');

  const isOwn = me?._id === id;
  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??';

  useEffect(() => {
    setLoading(true);
    const load = async () => {
      try {
        const [profileRes, postsRes] = await Promise.all([
          api.get(`/users/${id}`),
          api.get(`/posts/user/${id}`),
        ]);
        setProfile(profileRes.data);
        setPosts(postsRes.data);
        setEditForm({
          username: profileRes.data.username || '',
          bio: profileRes.data.bio || '',
          link: profileRes.data.link || '',
          currentPassword: '',
          newPassword: '',
        });
        setAvatarPreview('');
        setCoverPreview('');
      } catch { toast.error('Failed to load profile'); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      const fd = new FormData();
      fd.append('username', editForm.username);
      fd.append('bio', editForm.bio);
      fd.append('link', editForm.link);
      if (editForm.currentPassword) fd.append('currentPassword', editForm.currentPassword);
      if (editForm.newPassword)     fd.append('newPassword', editForm.newPassword);
      if (avatarFile) fd.append('profilePic', avatarFile);
      if (coverFile)  fd.append('coverImage', coverFile);

      const { data } = await api.put(`/users/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfile(data);
      updateUser(data);
      setEditOpen(false);
      toast.success('Profile updated! ✨');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setEditLoading(false); }
  };

  if (loading) return <div className="page-loading" style={{ minHeight: 400 }}><Spinner size="lg" /></div>;
  if (!profile) return <div className="empty-state"><p>User not found</p></div>;

  const isFollowing = me?.following?.map(String).includes(id);
  const listItems = tab === 'posts' ? posts : (tab === 'followers' ? profile.followers : profile.following);

  return (
    <section aria-label="Profile">
      {/* Cover */}
      <div className="profile-cover glass-card" style={{ marginBottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
        {profile.coverImage
          ? <img src={profile.coverImage} alt="Cover" />
          : <div className="profile-cover-placeholder" />}
      </div>

      {/* Avatar + Actions */}
      <div className="glass-card" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, paddingBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 20px' }}>
          <div className="profile-avatar-wrap">
            {profile.profilePic
              ? <img src={profile.profilePic} alt={profile.username} className="avatar avatar-xxl" style={{ border: '4px solid var(--bg-base)' }} />
              : <div className="avatar avatar-xxl" style={{ border: '4px solid var(--bg-base)' }}>{getInitials(profile.username)}</div>}
          </div>
          <div style={{ display: 'flex', gap: 8, paddingBottom: 16 }}>
            {isOwn ? (
              <button className="btn btn-ghost btn-sm" onClick={() => setEditOpen(true)}>✏️ Edit Profile</button>
            ) : (
              <>
                <FollowButton
                  targetUserId={id}
                  isFollowing={isFollowing}
                  onSuccess={(isF) => {
                    setProfile((p) => ({
                      ...p,
                      followers: isF
                        ? [...p.followers, { _id: me._id, username: me.username, profilePic: me.profilePic }]
                        : p.followers.filter((f) => f._id !== me._id),
                    }));
                    toast(isF ? `Following @${profile.username}` : `Unfollowed @${profile.username}`);
                  }}
                />
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={async () => {
                    try {
                      const { data } = await api.post('/messages', { recipientId: id, content: `Hey @${profile.username}! 👋` });
                      navigate('/messages');
                      toast.success('Conversation started!');
                    } catch { navigate('/messages'); }
                  }}
                >
                  💬 Message
                </button>
              </>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="profile-info">
          <h2 className="profile-name">{profile.username}</h2>
          <p className="profile-handle">@{profile.username}</p>
          {profile.bio && <p className="profile-bio">{profile.bio}</p>}
          {profile.link && (
            <a href={profile.link} target="_blank" rel="noreferrer" className="profile-link">
              🔗 {profile.link.replace(/^https?:\/\//, '')}
            </a>
          )}
          <div className="profile-stats">
            <div className="profile-stat" onClick={() => setTab('posts')}>
              <div className="profile-stat-count">{posts.length}</div>
              <div className="profile-stat-label">Posts</div>
            </div>
            <div className="profile-stat" onClick={() => setTab('followers')}>
              <div className="profile-stat-count">{profile.followers?.length || 0}</div>
              <div className="profile-stat-label">Followers</div>
            </div>
            <div className="profile-stat" onClick={() => setTab('following')}>
              <div className="profile-stat-count">{profile.following?.length || 0}</div>
              <div className="profile-stat-label">Following</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          {['posts', 'followers', 'following'].map((t) => (
            <button key={t} className={`profile-tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div style={{ marginTop: 16 }}>
        {tab === 'posts' ? (
          posts.length === 0 ? (
            <div className="empty-state glass-card" style={{ padding: 48 }}>
              <div className="empty-state-icon">📝</div>
              <h3>No posts yet</h3>
              <p>{isOwn ? 'Share your first post!' : `@${profile.username} hasn't posted yet`}</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard key={post._id} post={post} onDelete={(id) => setPosts((p) => p.filter((x) => x._id !== id))} onOpenComments={setSelectedPost} />
            ))
          )
        ) : (
          <div className="glass-card" style={{ padding: 8 }}>
            {listItems?.length === 0 ? (
              <div className="empty-state" style={{ padding: 32 }}>
                <p>{tab === 'followers' ? 'No followers yet' : 'Not following anyone yet'}</p>
              </div>
            ) : (
              listItems?.map((u) => (
                <div key={u._id} className="user-card" onClick={() => navigate(`/profile/${u._id}`)}>
                  {u.profilePic
                    ? <img src={u.profilePic} alt={u.username} className="avatar avatar-md" />
                    : <div className="avatar avatar-md">{getInitials(u.username)}</div>}
                  <div className="user-card-info">
                    <div className="user-card-name">{u.username}</div>
                    {u.bio && <div className="user-card-bio">{u.bio}</div>}
                  </div>
                  {!isOwn && u._id !== me?._id && (
                    <FollowButton
                      targetUserId={u._id}
                      isFollowing={me?.following?.map(String).includes(u._id)}
                      size="sm"
                    />
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {selectedPost && <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />}

      {/* Edit Profile Modal */}
      {editOpen && (
        <Modal title="Edit Profile" onClose={() => setEditOpen(false)}>
          <form onSubmit={handleEditSubmit}>
            {/* Cover upload */}
            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Cover Image</label>
              <div
                style={{ height: 120, borderRadius: 'var(--radius-md)', overflow: 'hidden', cursor: 'pointer', border: '2px dashed var(--border)', position: 'relative' }}
                onClick={() => document.getElementById('cover-upload').click()}
              >
                {(coverPreview || profile.coverImage)
                  ? <img src={coverPreview || profile.coverImage} alt="cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>📷 Click to upload cover</div>}
              </div>
              <input id="cover-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files[0]; setCoverFile(f); setCoverPreview(URL.createObjectURL(f)); }} />
            </div>

            {/* Avatar upload */}
            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Profile Picture</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {(avatarPreview || profile.profilePic)
                  ? <img src={avatarPreview || profile.profilePic} alt="avatar" className="avatar avatar-lg" />
                  : <div className="avatar avatar-lg">{getInitials(profile.username)}</div>}
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => document.getElementById('avatar-upload').click()}>Change photo</button>
                <input id="avatar-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files[0]; setAvatarFile(f); setAvatarPreview(URL.createObjectURL(f)); }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-username">Username</label>
              <input id="edit-username" className="input-field" value={editForm.username} onChange={(e) => setEditForm((f) => ({ ...f, username: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-bio">Bio</label>
              <textarea id="edit-bio" className="input-field" value={editForm.bio} onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))} maxLength={160} rows={3} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-link">Website link</label>
              <input id="edit-link" className="input-field" placeholder="https://yoursite.com" value={editForm.link} onChange={(e) => setEditForm((f) => ({ ...f, link: e.target.value }))} />
            </div>
            <div className="divider" style={{ margin: '16px 0' }} />
            <div className="form-group">
              <label className="form-label" htmlFor="edit-cur-pwd">Current password (to change)</label>
              <input id="edit-cur-pwd" type="password" className="input-field" placeholder="Leave blank to keep current" value={editForm.currentPassword} onChange={(e) => setEditForm((f) => ({ ...f, currentPassword: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-new-pwd">New password</label>
              <input id="edit-new-pwd" type="password" className="input-field" placeholder="Min. 6 characters" value={editForm.newPassword} onChange={(e) => setEditForm((f) => ({ ...f, newPassword: e.target.value }))} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={editLoading}>
              {editLoading ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}
