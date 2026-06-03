import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import { useUser } from '../context/UserContext';

export default function AccountPage() {
  const navigate = useNavigate();
  const { user, switchRole, demoRoles } = useUser();

  return (
    <div className="page sub-page account-page">
      <Header showBack title="Account" onBack={() => navigate('/')} />

      <div className="account-content">
        <div className="account-profile">
          <div className="account-avatar">{user.name[0]}</div>
          <h2>Hi there, {user.name}</h2>
          <p className="account-address">📍 {user.address}</p>
        </div>

        <section className="account-section">
          <h3>Switch profile</h3>
          <p className="account-section-hint">
            For assignment demo: Chuck &amp; Lemon are at USM (see each other&apos;s public orders).
            Kit Seng is in KL and won&apos;t see USM orders.
          </p>
          <div className="role-list">
            {demoRoles.map((role) => {
              const active = role.id === user.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  className={`role-card ${active ? 'active' : ''}`}
                  onClick={() => !active && switchRole(role.id)}
                  disabled={active}
                >
                  <span className="role-avatar">{role.name[0]}</span>
                  <div className="role-info">
                    <strong>{role.name}</strong>
                    <span>{role.placeLabel}</span>
                  </div>
                  {active ? <span className="role-active-badge">Active</span> : <span className="role-switch">Use</span>}
                </button>
              );
            })}
          </div>
        </section>

        <section className="account-section account-menu">
          <button type="button" className="account-menu-item">Orders</button>
          <button type="button" className="account-menu-item">Favourites</button>
          <button type="button" className="account-menu-item">Vouchers</button>
          <button type="button" className="account-menu-item">Help centre</button>
        </section>
      </div>

      <BottomNav />
    </div>
  );
}
