import { useState, useEffect, useCallback } from 'react';
import PostCard   from '../components/post/PostCard.jsx';
import PostModal  from '../components/post/PostModal.jsx';
import Spinner    from '../components/common/Spinner.jsx';
import api        from '../api/axios.js';
import toast      from 'react-hot-toast';

export default function ExplorePage() {
  const [posts, setPosts]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [view, setView] = useState('grid'); // 'grid' | 'list'

  const fetchPosts = useCallback(async (pageNum = 1, append = false) => {
    try {
      const { data } = await api.get(`/posts/explore?page=${pageNum}&limit=12`);
      setPosts((prev) => append ? [...prev, ...data.posts] : data.posts);
      setHasMore(pageNum < data.pages);
    } catch { toast.error('Failed to load explore'); }
    finally { setLoading(false); setLoadingMore(false); }
  }, []);

  useEffect(() => { fetchPosts(1); }, [fetchPosts]);

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const next = page + 1;
    setPage(next);
    fetchPosts(next, true);
  };

  const handleDelete = (id) => setPosts((p) => p.filter((post) => post._id !== id));

  const imagePosts = posts.filter((p) => p.image);
  const allPosts   = posts;

  return (
    <section aria-label="Explore">
      <div className="flex-between" style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, background: 'var(--gradient-text)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
          Explore 🔭
        </h1>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className={`btn btn-ghost btn-sm${view === 'grid' ? '' : ''}`} onClick={() => setView('grid')}
            style={{ background: view === 'grid' ? 'var(--gradient-subtle)' : undefined, color: view === 'grid' ? 'var(--text-accent)' : undefined }}>
            ⊞ Grid
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setView('list')}
            style={{ background: view === 'list' ? 'var(--gradient-subtle)' : undefined, color: view === 'list' ? 'var(--text-accent)' : undefined }}>
            ☰ Feed
          </button>
        </div>
      </div>

      {loading ? (
        <div className="page-loading" style={{ minHeight: 300 }}><Spinner size="lg" /></div>
      ) : posts.length === 0 ? (
        <div className="empty-state glass-card" style={{ padding: 48 }}>
          <div className="empty-state-icon">🔭</div>
          <h3>Nothing to explore yet</h3>
          <p>Be the first to post something!</p>
        </div>
      ) : view === 'grid' ? (
        <>
          <div className="explore-grid" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            {imagePosts.map((post) => (
              <div key={post._id} className="explore-grid-item" onClick={() => setSelectedPost(post)}>
                <img src={post.image} alt="Explore post" loading="lazy" />
                <div className="explore-grid-item-overlay">
                  <span>❤️ {post.likes?.length || 0}</span>
                  <span>💬 {post.commentsCount || 0}</span>
                </div>
              </div>
            ))}
          </div>
          {imagePosts.length === 0 && (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 24 }}>No image posts yet — switch to Feed view to see all posts</p>
          )}
        </>
      ) : (
        allPosts.map((post) => (
          <PostCard key={post._id} post={post} onDelete={handleDelete} onOpenComments={setSelectedPost} />
        ))
      )}

      {hasMore && !loading && (
        <div style={{ textAlign: 'center', marginTop: 16, marginBottom: 24 }}>
          <button className="btn btn-ghost" onClick={handleLoadMore} disabled={loadingMore}>
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}

      {selectedPost && <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />}
    </section>
  );
}
