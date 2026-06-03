import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import { useNearbyOrders } from '../hooks/useOrders';
import { useSocket } from '../context/SocketContext';
import { useUser } from '../context/UserContext';

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export default function PublicGroupOrders() {
  const navigate = useNavigate();
  const { orders, loading } = useNearbyOrders();
  const { connected } = useSocket();
  const { user } = useUser();
  const openOrders = orders.filter((o) => o.status === 'open');
  const isFarAway = user.id === 'role_kit_seng';

  return (
    <div className="page sub-page">
      <Header
        showBack
        title="Public Group Orders"
        onBack={() => navigate('/')}
      />

      <div className="public-orders-page">
        <div className="status-bar">
          <span className={`connection-dot ${connected ? 'online' : 'offline'}`} />
          <span>
            {connected
              ? isFarAway
                ? `Live feed · ${user.placeLabel} (no USM orders in range)`
                : `Live feed active · ${user.placeLabel} · 2km radius`
              : 'Connecting...'}
          </span>
        </div>

        <div className="feature-desc">
          <h3>Public Proximity Group Ordering</h3>
          <p>
            Open orders started from nearby restaurants. Join to add items and chat
            with the group in real time.
          </p>
        </div>

        <h2 className="feed-title">
          Live Public Orders
          <span className="feed-count">{openOrders.length}</span>
        </h2>

        {loading ? (
          <div className="loading-state">Loading nearby orders...</div>
        ) : openOrders.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p>No public orders nearby yet.</p>
            <p className="empty-hint">
              {isFarAway
                ? 'You are in Kuala Lumpur — USM campus orders are outside your 2km range.'
                : 'Open a restaurant on the Food tab, add items, then tap Start public group order. Try Chuck → Lemon in another tab.'}
            </p>
          </div>
        ) : (
          <div className="orders-feed">
            {openOrders.map((order) => (
              <button
                key={order.id}
                type="button"
                className="order-feed-card"
                onClick={() => navigate(`/group-order/${order.id}`)}
              >
                <div className="order-feed-header">
                  <span className="live-pulse">LIVE</span>
                  <span className="order-time">{timeAgo(order.createdAt)}</span>
                </div>
                <h3>{order.restaurant}</h3>
                <div className="order-feed-meta">
                  <span>📍 {order.deliveryLocation}</span>
                  <span>⏱ {order.estimatedDelivery}</span>
                </div>
                <div className="order-feed-items">
                  {order.itemProgress?.slice(0, 3).map((item, i) => (
                    <span key={i} className="item-tag">{item.name}</span>
                  ))}
                  {order.itemProgress?.length > 3 && (
                    <span className="item-tag">+{order.itemProgress.length - 3} more</span>
                  )}
                </div>
                <div className="order-feed-footer">
                  <div className="participants">
                    <span className="participant-avatars">
                      {order.participants.slice(0, 4).map((p, i) => (
                        <span key={i} className="avatar" title={p.userName}>
                          {p.userName[0]}
                        </span>
                      ))}
                    </span>
                    <span>{order.participants.length} joined</span>
                  </div>
                  <span className="join-btn-label">Join ›</span>
                </div>
                <div className="order-creator">Started by {order.creatorName}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
