import { FOOD_FALLBACK, foodImage } from "../data";
import type { ImageKey } from "../types";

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

export function FoodCutout({
  imageKey,
  alt,
  className,
}: {
  imageKey: ImageKey;
  alt: string;
  className?: string;
}) {
  return (
    <img
      className={className}
      src={foodImage(imageKey)}
      alt={alt}
      onError={(event) => {
        const img = event.currentTarget;
        if (img.dataset.fallbackApplied === "1") return;
        img.dataset.fallbackApplied = "1";
        img.src = FOOD_FALLBACK;
      }}
    />
  );
}

export function TagRow({
  tags,
  priceWithSurge,
  neutralMode,
}: {
  tags: string[];
  priceWithSurge?: number;
  neutralMode?: boolean;
}) {
  return (
    <div className="tag-row">
      {tags
        .filter((tag) => {
          if (tag === "Under $8") {
            const threshold = priceWithSurge;
            if (threshold == null) return true;
            return threshold < 8;
          }
          if (neutralMode && (tag === "Best Value" || tag === "SURGE")) return false;
          return true;
        })
        .map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
    </div>
  );
}
