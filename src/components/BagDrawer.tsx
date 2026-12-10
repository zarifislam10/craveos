import type { Branch, Combo } from "../types";

type Props = {
  branch: Branch;
  items: Combo[];
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
  onRemove: (index: number) => void;
};

export function BagDrawer({ branch, items, open, onClose, onCheckout, onRemove }: Props) {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  return (
    <>
      <button
        className={`drawer-scrim ${open ? "open" : ""}`}
        onClick={onClose}
        aria-label="Close bag"
      />
      <aside className={`bag-drawer ${open ? "open" : ""}`} aria-hidden={!open}>
        <div className="drawer-header">
          <div>
            <span className="eyebrow">ORDER BUFFER</span>
            <h2>YOUR BAG ({items.length})</h2>
          </div>
          <button onClick={onClose}>×</button>
        </div>
        <div className="bag-list">
          {items.length === 0 && (
            <div className="empty-bag">Your bag is experiencing a snack outage.</div>
          )}
          {items.map((item, index) => (
            <article key={`${item.id}-${index}`}>
              <div className="bag-thumbnail">
                <img src="/assets/crave-combo-v3.png" alt="" />
              </div>
              <div>
                <strong>{item.title}</strong>
                <span>{item.description}</span>
                <button onClick={() => onRemove(index)}>Remove</button>
              </div>
              <b>${item.price.toFixed(2)}</b>
            </article>
          ))}
        </div>
        <div className="bag-totals">
          <p>
            <span>Subtotal</span>
            <strong>${subtotal.toFixed(2)}</strong>
          </p>
          <p>
            <span>Live branch surge</span>
            <strong>${branch.surge.toFixed(2)}</strong>
          </p>
          <p className="total">
            <span>Total</span>
            <strong>${(subtotal + branch.surge).toFixed(2)}</strong>
          </p>
          <small>{branch.name}</small>
          <button className="orange-cta" disabled={!items.length} onClick={onCheckout}>
            Checkout <span>→</span>
          </button>
        </div>
      </aside>
    </>
  );
}
