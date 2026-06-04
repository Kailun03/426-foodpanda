import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getRestaurantBySlug } from '../data/restaurants';
import MenuItemRow from '../components/MenuItemRow';
import { useSocket } from '../context/SocketContext';
import { useUser } from '../context/UserContext';
import {
  getMenuTabs,
  getItemsForTab,
  TAB_POPULAR,
} from '../utils/restaurantMenu';

export default function RestaurantPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const restaurant = getRestaurantBySlug(slug);
  const { socket } = useSocket();
  const { user, USM_LOCATION } = useUser();

  const [cart, setCart] = useState({});
  const [activeTab, setActiveTab] = useState(TAB_POPULAR);
  const [searchQuery, setSearchQuery] = useState('');
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState('USM Main Campus - Red Zone');
  const [estimatedDelivery, setEstimatedDelivery] = useState(restaurant?.deliveryTime ?? '30-45 min');
  const [notes, setNotes] = useState('');
  const [creating, setCreating] = useState(false);

  const menuTabs = useMemo(() => (restaurant ? getMenuTabs(restaurant) : []), [restaurant]);

  const displayedItems = useMemo(() => {
    if (!restaurant) return [];
    return getItemsForTab(restaurant, activeTab, searchQuery);
  }, [restaurant, activeTab, searchQuery]);

  const cartLines = useMemo(() => {
    if (!restaurant) return [];
    const lines = [];
    for (const cat of restaurant.categories) {
      for (const item of cat.items) {
        const qty = cart[item.id] || 0;
        if (qty > 0) lines.push({ ...item, qty });
      }
    }
    return lines;
  }, [cart, restaurant]);

  const cartTotal = cartLines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const cartCount = cartLines.reduce((sum, line) => sum + line.qty, 0);
  const canStartGroup = cartCount > 0;

  if (!restaurant) {
    return (
      <div className="page restaurant-page">
        <header className="fp-restaurant-header">
          <button type="button" className="fp-header-back" onClick={() => navigate('/')}>‹</button>
          <span>Restaurant not found</span>
        </header>
        <div className="empty-state">
          <button type="button" className="btn-primary" onClick={() => navigate('/')}>Back to Food</button>
        </div>
      </div>
    );
  }

  const updateQty = (itemId, delta) => {
    setCart((prev) => {
      const next = { ...prev };
      const qty = (next[itemId] || 0) + delta;
      if (qty <= 0) delete next[itemId];
      else next[itemId] = qty;
      return next;
    });
  };

  const openGroupModal = () => {
    if (!canStartGroup) return;
    setShowGroupModal(true);
  };

  const handleStartGroupOrder = () => {
    if (!socket || creating || !canStartGroup) return;
    setCreating(true);

    const items = cartLines.map((line) => ({
      name: line.name,
      price: line.price,
      qty: line.qty,
    }));

    socket.emit(
      'create_public_order',
      {
        userId: user.id,
        userName: user.name,
        restaurant: restaurant.name,
        items,
        deliveryLocation,
        estimatedDelivery,
        notes,
        location: user.location || USM_LOCATION,
        radiusKm: 2,
      },
      (res) => {
        setCreating(false);
        if (res?.success) {
          setShowGroupModal(false);
          navigate(`/group-order/${res.order.id}`);
        }
      }
    );
  };

  const searchPlaceholder = `Search ${restaurant.name}...`;

  return (
    <div className="page restaurant-page restaurant-page--fp-menu">
      <header className="fp-restaurant-header">
        <button type="button" className="fp-header-back" onClick={() => navigate(-1)} aria-label="Go back">
          ‹
        </button>
        <div className="fp-restaurant-search">
          <span className="fp-search-icon" aria-hidden="true">🔍</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
          />
        </div>
        <button type="button" className="fp-header-menu" aria-label="More options">⋮</button>
      </header>

      <div className="fp-restaurant-meta">
        <span>⭐ {restaurant.rating}</span>
        <span>·</span>
        <span>{restaurant.deliveryTime}</span>
        <span>·</span>
        <span>{restaurant.deliveryFee}</span>
      </div>

      {!searchQuery && (
        <nav className="fp-menu-tabs" aria-label="Menu categories">
          {menuTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`fp-menu-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      )}

      <div className="restaurant-group-hint restaurant-group-hint--compact">
        <div className="group-hint-body">
          <strong>Ordering with friends nearby?</strong>
          <p>Add items to your basket, then start a public group order from this card.</p>
          <button
            type="button"
            className="btn-primary group-hint-btn"
            onClick={openGroupModal}
            disabled={!canStartGroup}
          >
            Start public group order
          </button>
          {!canStartGroup && (
            <span className="group-hint-note">Add at least 1 item to your basket first</span>
          )}
        </div>
      </div>

      <div className={`fp-menu-list ${cartCount > 0 ? 'has-cart' : ''}`}>
        {searchQuery && (
          <p className="fp-menu-search-hint">
            {displayedItems.length} result{displayedItems.length !== 1 ? 's' : ''} for &quot;{searchQuery}&quot;
          </p>
        )}
        {displayedItems.length === 0 ? (
          <div className="fp-menu-empty">No items found. Try another category or search.</div>
        ) : (
          displayedItems.map((item) => (
            <MenuItemRow
              key={item.id}
              item={item}
              qty={cart[item.id] || 0}
              onAdd={() => updateQty(item.id, 1)}
              onRemove={() => updateQty(item.id, -1)}
            />
          ))
        )}
      </div>

      {cartCount > 0 && (
        <div className="restaurant-cart-bar restaurant-cart-bar--basket">
          <div className="cart-bar-summary">
            <span className="cart-bar-label">Your basket</span>
            <span className="cart-bar-count">{cartCount} item{cartCount > 1 ? 's' : ''}</span>
            <span className="cart-bar-total">RM {cartTotal.toFixed(2)}</span>
          </div>
        </div>
      )}

      {showGroupModal && (
        <div className="modal-overlay" onClick={() => !creating && setShowGroupModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-handle" />
            <h2>Start public group order</h2>
            <p className="modal-subtitle">{restaurant.name} · {cartCount} items · RM {cartTotal.toFixed(2)}</p>

            <div className="modal-order-preview">
              {cartLines.map((line) => (
                <div key={line.id} className="modal-order-line">
                  <span>{line.qty}× {line.name}</span>
                  <span>RM {(line.price * line.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="form-group">
              <label>Deliver to</label>
              <input
                type="text"
                value={deliveryLocation}
                onChange={(e) => setDeliveryLocation(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Estimated delivery</label>
              <select value={estimatedDelivery} onChange={(e) => setEstimatedDelivery(e.target.value)}>
                <option value={restaurant.deliveryTime}>{restaurant.deliveryTime}</option>
                <option value="20-30 min">20-30 min</option>
                <option value="30-45 min">30-45 min</option>
                <option value="45-60 min">45-60 min</option>
              </select>
            </div>
            <div className="form-group">
              <label>Notes for group (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Meet at hostel lobby, split via TnG..."
                rows={2}
              />
            </div>

            <button
              type="button"
              className="btn-primary btn-full"
              onClick={handleStartGroupOrder}
              disabled={creating || !canStartGroup}
            >
              {creating ? 'Publishing...' : 'Publish to nearby users'}
            </button>
            <button
              type="button"
              className="btn-text"
              onClick={() => setShowGroupModal(false)}
              disabled={creating}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
