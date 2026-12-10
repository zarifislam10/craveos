import { foodImage, FOOD_FALLBACK } from "../data";
import type { Combo, MoodState } from "../types";
import { PriceTag, SurgeSticker } from "./StickerUI";

type Props = {
  approvalSticker: string;
  combo: Combo;
  price: number;
  surge: number;
  neutralMode: boolean;
  mood: MoodState;
  onAdd: () => void;
  onScanMood: () => void;
};

export function HomeStage({
  approvalSticker,
  combo,
  price,
  surge,
  neutralMode,
  mood,
  onAdd,
  onScanMood,
}: Props) {
  const underBudget = price < 8;
  const tags = combo.tags.filter((tag) => {
    if (tag === "Under $8") {
      return neutralMode ? combo.price < 8 : underBudget;
    }
    if (neutralMode && (tag === "Best Value" || tag === "SURGE")) return false;
    return true;
  });

  return (
    <div className="home-stage page-stage">
      <div className="sky-glow sky-glow-top" aria-hidden="true" />
      <div className="sky-glow sky-glow-bottom" aria-hidden="true" />
      {[
        ["eat", "eat-1"],
        ["eat", "eat-2"],
        ["eat", "eat-3"],
        ["eat", "eat-4"],
        ["eat", "eat-5"],
      ].map(([label, cls]) => (
        <span className={`eat-word ${cls}`} key={cls}>
          {label}
        </span>
      ))}

      <div className="home-content">
        <div className="mood-pill glass-pill">
          <span className="online-dot" />
          <span>
            Mood: <strong>{mood.descriptor}</strong> · Craving: <strong>{mood.cravingHint}</strong>
          </span>
          <button className="mood-pill-cta" onClick={onScanMood}>
            Scan My Mood →
          </button>
        </div>

        <div className="hero-wrap">
          <div className="hero-combo">
            <img
              src={foodImage(combo.imageKey)}
              alt={combo.title}
              onError={(event) => {
                const img = event.currentTarget;
                if (img.dataset.fallbackApplied === "1") return;
                img.dataset.fallbackApplied = "1";
                img.src = FOOD_FALLBACK;
              }}
            />
            <div className="price-position">
              <PriceTag price={price} />
            </div>
            {!neutralMode && (
              <div className="surge-position">
                <SurgeSticker surge={surge} />
              </div>
            )}
            {!neutralMode && <div className="approval-sticker">{approvalSticker}</div>}
            <span className="graphic-star star-one" aria-hidden="true" />
            <span className="graphic-star star-two" aria-hidden="true" />
          </div>
        </div>

        <div className="combo-card glass-panel">
          <div className="combo-card-body">
            <div className="eyebrow">CRAVEBOT PICK // 2035</div>
            <h1>{combo.title}</h1>
            <p>{combo.description}</p>
            {combo.branchOrigin && (
              <span className="origin-stamp glass-pill">{combo.branchOrigin}</span>
            )}
            {combo.whyPicked && <p className="why-picked">Why picked · {combo.whyPicked}</p>}
            <div className="tag-row">
              {tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
          <button className="orange-cta" onClick={onAdd}>
            Add to Bag <span>+</span>
          </button>
        </div>
      </div>
    </div>
  );
}
