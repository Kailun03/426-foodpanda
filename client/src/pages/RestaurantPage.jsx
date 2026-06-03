import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getRestaurantBySlug } from '../data/restaurants';
import { useSocket } from '../context/SocketContext';
import { useUser } from '../context/UserContext';

export default function RestaurantPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const restaurant = getRestaurantBySlug(slug);
  const { socket } = useSocket();
  const { user, USM_LOCATION } = useUser();

  const [cart, setCart] = useState({});
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState('USM Main Campus - Red Zone');
  const [estimatedDelivery, setEstimatedDelivery] = useState(restaurant?.deliveryTime ?? '30-45 min');
  const [notes, setNotes] = useState('');
  const [creating, setCreating] = useState(false);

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

  if (!restaurant) {
    return (
      <div className="page restaurant-page">
        <header className="restaurant-top-bar">
          <button type="button" className="back-btn" onClick={() => navigate('/')}>‹</button>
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

  const handleStartGroupOrder = () => {
    if (!socket || creating || cartCount === 0) return;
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

  return (
    <div className="page restaurant-page">
      <header className="restaurant-top-bar">
        <button type="button" className="back-btn" onClick={() => navigate(-1)} aria-label="Go back">‹</button>
        <span className="restaurant-top-title">{restaurant.name}</span>
        <button type="button" className="restaurant-share" aria-label="Share">⎙</button>
      </header>

      <div className="restaurant-hero">
        <div className="restaurant-hero-img">{restaurant.emoji}</div>
        <div className="restaurant-hero-info">
          <h1>{restaurant.name}</h1>
          <p className="restaurant-cuisine">{restaurant.cuisine}</p>
          <div className="restaurant-meta-row">
            <span>⭐ {restaurant.rating}</span>
            <span>({restaurant.reviews})</span>
            <span>·</span>
            <span>🕐 {restaurant.deliveryTime}</span>
          </div>
          <div className="restaurant-meta-row secondary">
            <span>Delivery {restaurant.deliveryFee}</span>
            <span>·</span>
            <span>Min. {restaurant.minOrder}</span>
          </div>
          {restaurant.promo && (
            <div className="restaurant-promo-tag">{restaurant.promo}</div>
          )}
        </div>
      </div>

      <div className="restaurant-group-hint">
        <span className="group-hint-icon">👥</span>
        <div>
          <strong>Ordering with friends nearby?</strong>
          <p>Add items below, then start a public group order — others at USM can join without a link.</p>
        </div>
      </div>

      <div className="restaurant-menu">
        {restaurant.categories.map((category) => (
          <section key={category.name} className="menu-category">
            <h2 className="menu-category-title">{category.name}</h2>
            {category.items.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <div key={item.id} className="menu-item">
                  <div className="menu-item-info">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                    <span className="menu-item-price">RM {item.price.toFixed(2)}</span>
                  </div>
                  <div className="menu-item-actions">
                    {qty === 0 ? (
                      <button type="button" className="menu-add-btn" onClick={() => updateQty(item.id, 1)}>
                        +
                      </button>
                    ) : (
                      <div className="menu-qty-control">
                        <button type="button" onClick={() => updateQty(item.id, -1)}>−</button>
                        <span>{qty}</span>
                        <button type="button" onClick={() => updateQty(item.id, 1)}>+</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        ))}
      </div>

      {cartCount > 0 && (
        <div className="restaurant-cart-bar">
          <div className="cart-bar-summary">
            <span className="cart-bar-count">{cartCount} item{cartCount > 1 ? 's' : ''}</span>
            <span className="cart-bar-total">RM {cartTotal.toFixed(2)}</span>
          </div>
          <button
            type="button"
            className="btn-primary cart-bar-btn"
            onClick={() => setShowGroupModal(true)}
          >
            Start public group order
          </button>
        </div>
      )}

      {showGroupModal && (
        <div className="modal-overlay" onClick={() => !creating && setShowGroupModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-handle" />
            <h2>Public group order</h2>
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
              disabled={creating}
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
