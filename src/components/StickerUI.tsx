export function PriceTag({ price, compact = false }: { price: number; compact?: boolean }) {
  return (
    <div className={`price-tag ${compact ? "compact" : ""}`}>
      <span className="price-currency">$</span>
      <span className="price-amount">{price.toFixed(2)}</span>
    </div>
  );
}

export function SurgeSticker({ surge }: { surge: number }) {
  return (
    <div className="surge-sticker">
      <strong>{surge ? `+$${surge.toFixed(2)}` : "SURGE"}</strong>
      <span>{surge ? "SURGE" : "FREE"}</span>
    </div>
  );
}
