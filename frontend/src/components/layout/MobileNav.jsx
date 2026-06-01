import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function MobileNav() {
  const { user } = useAuth();

  const items = [
    { to: '/',             icon: '🏠', label: 'Home'    },
    { to: '/explore',      icon: '🔭', label: 'Explore' },
    { to: '/notifications',icon: '🔔', label: 'Notifs'  },
    { to: '/messages',     icon: '💬', label: 'Messages'},
    { to: `/profile/${user?._id}`, icon: '👤', label: 'Profile' },
  ];

  return (
    <nav className="mobile-nav" role="navigation" aria-label="Mobile navigation">
      <div className="mobile-nav-inner">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `mobile-nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
