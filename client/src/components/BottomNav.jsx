import { useNavigate, useLocation } from 'react-router-dom';

const tabs = [
  { id: 'food', label: 'Food', icon: '🍴', path: '/' },
  { id: 'grocery', label: 'Grocery', icon: '🏪', path: '/' },
  { id: 'search', label: 'Search', icon: '🔍', path: '/' },
  { id: 'public', label: 'Public', icon: '👥', path: '/public-group-orders', highlight: true },
  { id: 'account', label: 'Account', icon: '👤', path: '/account' },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="bottom-nav">
      {tabs.map((tab) => {
        let active = false;
        if (tab.id === 'food') {
          active = location.pathname === '/';
        } else if (tab.id === 'public') {
          active =
            location.pathname.startsWith('/public') ||
            location.pathname.startsWith('/group-order');
        } else if (tab.id === 'account') {
          active = location.pathname === '/account';
        }

        return (
          <button
            key={tab.id}
            type="button"
            className={`bottom-nav-item ${active ? 'active' : ''} ${tab.highlight ? 'highlight' : ''}`}
            onClick={() => navigate(tab.path)}
          >
            <span className="bottom-nav-icon">
              {tab.icon}
              {tab.id === 'public' && <span className="nav-dot" />}
            </span>
            <span className="bottom-nav-label">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
