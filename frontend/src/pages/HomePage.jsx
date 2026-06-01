import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import api from '../api/axios.js';
import CreatePost from '../components/post/CreatePost.jsx';
import PostCard   from '../components/post/PostCard.jsx';
import PostModal  from '../components/post/PostModal.jsx';
import Spinner    from '../components/common/Spinner.jsx';
import toast      from 'react-hot-toast';

export default function HomePage() {
  const { socket }  = useSocket();
  const [posts, setPosts]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [hasMore, setHasMore]       = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);

  const fetchPosts = useCallback(async (pageNum = 1, append = false) => {
    try {
      const { data } = await api.get(`/posts/feed?page=${pageNum}&limit=10`);
      setPosts((prev) => append ? [...prev, ...data.posts] : data.posts);
      setHasMore(pageNum < data.pages);
    } catch { toast.error('Failed to load feed'); }
    finally { setLoading(false); setLoadingMore(false); }
  }, []);

  useEffect(() => { fetchPosts(1); }, [fetchPosts]);

  // Real-time: prepend new posts from socket
  useEffect(() => {
    if (!socket) return;
    const handler = (newPost) => {
      setPosts((prev) => [newPost, ...prev]);
      toast('New post from @' + newPost.author?.username, { icon: '✨' });
    };
    socket.on('newPost', handler);
    return () => socket.off('newPost', handler);
  }, [socket]);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    setPage(nextPage);
    await fetchPosts(nextPage, true);
  };

  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  return (
    <section aria-label="Home feed">
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20, background: 'var(--gradient-text)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
        Home
      </h1>

      <CreatePost onPostCreated={handlePostCreated} />

      {loading ? (
        <div className="page-loading" style={{ minHeight: 300 }}><Spinner size="lg" /></div>
      ) : posts.length === 0 ? (
        <div className="empty-state glass-card" style={{ padding: 48 }}>
          <div className="empty-state-icon">🌱</div>
          <h3>Your feed is empty</h3>
          <p>Follow some people to see their posts here, or share your first post above!</p>
        </div>
      ) : (
        <>
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onDelete={handlePostDeleted}
              onOpenComments={setSelectedPost}
            />
          ))}

          {hasMore && (
            <div style={{ textAlign: 'center', marginTop: 8, marginBottom: 24 }}>
              <button
                className="btn btn-ghost"
                onClick={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Loading…</> : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}

      {selectedPost && (
        <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
    </section>
  );
}
