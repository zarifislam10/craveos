import type { Branch, Combo } from "../types";

export function ReceiptModal({
  branch,
  items,
  open,
  onClose,
}: {
  branch: Branch;
  items: Combo[];
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" aria-label="Order receipt">
      <div className="receipt">
        <button className="receipt-close" onClick={onClose}>
          ×
        </button>
        <div className="receipt-logo">CRAVEOS</div>
        <p>AI KIOSK ORDER CONFIRMATION</p>
        <div className="receipt-rule">********************************</div>
        <strong>{branch.name}</strong>
        <span>LOCATION ID: {branch.code}</span>
        <div className="receipt-rule">--------------------------------</div>
        {items.map((item, index) => (
          <p className="receipt-line" key={index}>
            <span>1x {item.shortTitle}</span>
            <b>${item.price.toFixed(2)}</b>
          </p>
        ))}
        <p className="receipt-line">
          <span>BRANCH SURGE</span>
          <b>${branch.surge.toFixed(2)}</b>
        </p>
        <p className="receipt-line">
          <span>MOOD TAX APPLIED</span>
          <b>$0.00</b>
        </p>
        <div className="receipt-rule">--------------------------------</div>
        <p className="receipt-line receipt-total">
          <span>TOTAL</span>
          <b>${(subtotal + branch.surge).toFixed(2)}</b>
        </p>
        <div className="pickup-code">
          KIOSK #04
          <br />
          <strong>READY IN 90 SEC</strong>
        </div>
        <div className="barcode">|||| || | |||| | | ||| || ||||</div>
        <small>THANK YOU FOR OUTSOURCING YOUR CRAVINGS</small>
      </div>
    </div>
  );
}
