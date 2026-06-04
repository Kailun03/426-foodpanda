import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import BrandLogo from '../components/BrandLogo';
import { RESTAURANTS } from '../data/restaurants';
import { PROMO_BANNER_LOGOS } from '../data/logos';

const services = [
  { icon: '🏷️', label: 'Offers', color: '#ffeef4' },
  { icon: '🛒', label: 'pandamart', color: '#ffeef4' },
  { icon: '✨', label: 'New restaurants', color: '#f5f5f5' },
  { icon: '🛍️', label: 'Pick-up', color: '#ffeef4' },
  { icon: '🏅', label: 'Super Restaura...', color: '#ffeef4' },
];

const categories = [
  { name: 'Burgers', emoji: '🍔' },
  { name: 'Fried Chicken', emoji: '🍗' },
  { name: 'Halal Resto', emoji: '🍖' },
  { name: 'Malaysian', emoji: '🍛' },
  { name: 'Nasi Lemak', emoji: '🍚' },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="page home-page">
      <Header />

      <div className="home-content">
        <section className="promo-banner">
          <div className="promo-text">
            <p>Easy savings. Epic eats.</p>
            <p className="promo-highlight">
              Get <strong>RM10 off</strong> with code <strong>SYOK10</strong>. Order now ›
            </p>
          </div>
          <div className="promo-logos">
            {PROMO_BANNER_LOGOS.map((brand) => (
              <div key={brand.key} className="promo-logo-cell">
                <BrandLogo
                  logoKey={brand.key}
                  alt={brand.alt}
                  className="promo-logo-img"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="services-row">
          {services.map((s) => (
            <button key={s.label} type="button" className="service-item">
              <div className="service-icon" style={{ background: s.color }}>
                {s.icon}
              </div>
              <span>{s.label}</span>
            </button>
          ))}
        </section>

        <section className="categories-row">
          {categories.map((c) => (
            <div key={c.name} className="category-item">
              <div className="category-img">{c.emoji}</div>
              <span>{c.name}</span>
            </div>
          ))}
        </section>

        <section className="deal-cards">
          <button type="button" className="deal-card deal-card--1" onClick={() => navigate('/restaurant/mcdonalds-usm')}>
            <div className="deal-content">
              <span className="deal-brands">Ai-CHA · Marrybrown · Kenangan</span>
              <h3>RM10 OFF</h3>
              <p>code SYOK10</p>
            </div>
            <BrandLogo logoKey="mcdonalds" alt="McDonald's" className="deal-logo-img" emoji="🐼" />
          </button>
          <button type="button" className="deal-card deal-card--2" onClick={() => navigate('/restaurant/kfc-gelugor')}>
            <div className="deal-content">
              <span className="deal-brands">KFC</span>
              <h3>RM10 OFF</h3>
              <p>code SYOK10</p>
            </div>
            <BrandLogo logoKey="kfc" alt="KFC" className="deal-logo-img" emoji="🍗" />
          </button>
          <button type="button" className="deal-card deal-card--3" onClick={() => navigate('/restaurant/tealive-bukit-gambir')}>
            <div className="deal-content">
              <h3>20% off yummy deals</h3>
              <span className="deal-btn">Order now</span>
            </div>
            <BrandLogo logoKey="tealive" alt="Tealive" className="deal-logo-img" emoji="🧋" />
          </button>
        </section>

        <section className="restaurants-section">
          <h2>Popular near you</h2>
          <div className="restaurant-list">
            {RESTAURANTS.map((r) => (
              <button
                key={r.slug}
                type="button"
                className="restaurant-card"
                onClick={() => navigate(`/restaurant/${r.slug}`)}
              >
                <div className="restaurant-card-img">
                  <BrandLogo
                    logoKey={r.logoKey}
                    alt={r.name}
                    emoji={r.emoji}
                    className="restaurant-logo-img"
                  />
                </div>
                <div className="restaurant-card-body">
                  <h3>{r.name}</h3>
                  <p className="restaurant-card-cuisine">{r.cuisine}</p>
                  <div className="restaurant-card-meta">
                    <span>⭐ {r.rating}</span>
                    <span>·</span>
                    <span>{r.deliveryTime}</span>
                    <span>·</span>
                    <span>{r.deliveryFee}</span>
                  </div>
                  {r.promo && <span className="restaurant-card-promo">{r.promo}</span>}
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="order-again">
          <h2>Order again</h2>
          <button
            type="button"
            className="order-again-card"
            onClick={() => navigate('/restaurant/mcdonalds-usm')}
          >
            <div className="order-again-img">
              <BrandLogo logoKey="mcdonalds" alt="McDonald's" className="order-again-logo" emoji="🍔" />
            </div>
            <div className="order-again-overlay">
              <span className="order-again-heart">♡</span>
              <span className="order-again-name">Burger Mekdi</span>
            </div>
          </button>
        </section>
      </div>

      <BottomNav />
    </div>
  );
}
