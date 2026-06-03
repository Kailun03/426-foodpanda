import { useUser } from '../context/UserContext';

export default function Header({ showBack, onBack, title }) {
  const { user } = useUser();

  if (showBack) {
    return (
      <header className="fp-header fp-header--sub">
        <button type="button" className="back-btn" onClick={onBack} aria-label="Go back">
          ‹
        </button>
        <h1>{title}</h1>
        <div className="header-spacer" />
      </header>
    );
  }

  return (
    <header className="fp-header">
      <p className="home-greeting">Hi there, {user.name}</p>
      <div className="location-row">
        <span className="location-icon">📍</span>
        <span className="location-text">{user.address}</span>
        <span className="heart-icon">♡</span>
      </div>
      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input type="text" placeholder="Search for shops & restaurants" readOnly />
      </div>
    </header>
  );
}
