import MenuItemImage from './MenuItemImage';

export default function MenuItemRow({ item, qty, onAdd, onRemove }) {
  return (
    <article className="fp-menu-item">
      <div className="fp-menu-item-text">
        <h3 className="fp-menu-item-name">{item.name}</h3>
        <p className="fp-menu-item-price">from RM {item.price.toFixed(2)}</p>
      </div>

      <div className="fp-menu-item-visual">
        <MenuItemImage item={item} />
        {item.isNew && <span className="fp-menu-badge-new">NEW</span>}
        <div className="fp-menu-add-wrap">
          {qty === 0 ? (
            <button type="button" className="fp-menu-add" onClick={onAdd} aria-label={`Add ${item.name}`}>
              +
            </button>
          ) : (
            <div className="fp-menu-qty">
              <button type="button" onClick={onRemove} aria-label="Decrease quantity">−</button>
              <span>{qty}</span>
              <button type="button" onClick={onAdd} aria-label="Increase quantity">+</button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
