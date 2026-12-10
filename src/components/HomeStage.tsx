import type { Combo } from "../types";
import { PriceTag, SurgeSticker } from "./StickerUI";

type Props = {
  approvalSticker: string;
  combo: Combo;
  price: number;
  surge: number;
  onAdd: () => void;
};

export function HomeStage({ approvalSticker, combo, price, surge, onAdd }: Props) {
  return (
    <div className="home-stage">
      <div className="cloud cloud-one" />
      <div className="cloud cloud-two" />
      <div className="hill hill-back" />
      <div className="hill hill-front" />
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

      <div className="hero-combo">
        <img src="/assets/crave-combo-v3.png" alt="Burger, fries, tenders, cola and cookie combo" />
        <div className="price-position">
          <PriceTag price={price} />
        </div>
        <div className="surge-position">
          <SurgeSticker surge={surge} />
        </div>
        <div className="approval-sticker">{approvalSticker}</div>
        <span className="graphic-star star-one" aria-hidden="true" />
        <span className="graphic-star star-two" aria-hidden="true" />
      </div>

      <div className="combo-card glass-panel">
        <div>
          <div className="eyebrow">CRAVEBOT PICK // 2035</div>
          <h1>{combo.title}</h1>
          <p>{combo.description}</p>
          <div className="tag-row">
            {combo.tags
              .filter((tag) => tag !== "Under $8" || price < 8)
              .map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
          </div>
        </div>
        <button className="orange-cta" onClick={onAdd}>
          Add to Bag <span>+</span>
        </button>
      </div>
    </div>
  );
}
