import { useState } from 'react';
import api from '../../api/axios.js';

export default function FollowButton({ targetUserId, isFollowing: initFollowing, size = 'md', onSuccess }) {
  const [following, setFollowing] = useState(initFollowing);
  const [loading, setLoading]     = useState(false);
  const [hover, setHover]         = useState(false);

  const handleFollow = async (e) => {
    e.stopPropagation();
    if (loading) return;
    setLoading(true);
    try {
      const { data } = await api.post(`/users/${targetUserId}/follow`);
      setFollowing(data.isFollowing);
      onSuccess?.(data.isFollowing);
    } catch {}
    finally { setLoading(false); }
  };

  const label = loading
    ? '…'
    : following
      ? hover ? 'Unfollow' : 'Following ✓'
      : 'Follow';

  return (
    <button
      className={`follow-btn ${following ? 'following' : 'follow'} ${size === 'sm' ? 'btn-sm' : ''}`}
      onClick={handleFollow}
      disabled={loading}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {label}
    </button>
  );
}
