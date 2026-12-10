import { FOOD_FALLBACK, foodImage } from "../data";
import type { BagItem, Branch } from "../types";

type Props = {
  branch: Branch;
  items: BagItem[];
  open: boolean;
  neutralMode: boolean;
  onClose: () => void;
  onCheckout: () => void;
  onRemove: (id: string) => void;
  onQuantity: (id: string, delta: number) => void;
};

export function BagDrawer({
  branch,
  items,
  open,
  neutralMode,
  onClose,
  onCheckout,
  onRemove,
  onQuantity,
}: Props) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const surge = items.length && !neutralMode ? branch.surge : 0;
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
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
            <h2>YOUR BAG ({itemCount})</h2>
          </div>
          <button onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="bag-list">
          {items.length === 0 && (
            <div className="empty-bag">Your bag is experiencing a snack outage.</div>
          )}
          {items.map((item) => (
            <article key={item.id}>
              <div className="bag-thumbnail">
                <img
                  src={foodImage(item.imageKey)}
                  alt=""
                  onError={(event) => {
                    const img = event.currentTarget;
                    if (img.dataset.fallbackApplied === "1") return;
                    img.dataset.fallbackApplied = "1";
                    img.src = FOOD_FALLBACK;
                  }}
                />
              </div>
              <div>
                <strong>{item.title}</strong>
                <span>{item.description}</span>
                <div className="qty-row">
                  <button
                    className="qty-btn"
                    onClick={() => onQuantity(item.id, -1)}
                    aria-label={`Decrease ${item.title}`}
                  >
                    −
                  </button>
                  <span className="qty-value">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => onQuantity(item.id, 1)}
                    aria-label={`Increase ${item.title}`}
                  >
                    +
                  </button>
                  <button className="remove-link" onClick={() => onRemove(item.id)}>
                    Remove
                  </button>
                </div>
              </div>
              <b>${(item.price * item.quantity).toFixed(2)}</b>
            </article>
          ))}
        </div>
        <div className="bag-totals">
          <p>
            <span>Subtotal</span>
            <strong>${subtotal.toFixed(2)}</strong>
          </p>
          <p>
            <span>{neutralMode ? "Surge (Neutral Mode)" : "Live branch surge"}</span>
            <strong>${surge.toFixed(2)}</strong>
          </p>
          <p className="total">
            <span>Total</span>
            <strong>${(subtotal + surge).toFixed(2)}</strong>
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
