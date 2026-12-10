import { useMemo, useState } from "react";
import { comboTrays, foodImage, menuItems } from "../data";
import type {
  AisleTag,
  Combo,
  FilterTag,
  FlavorSignals,
  ImageKey,
  MenuItem,
  MoodState,
} from "../types";
import { FoodCutout, PriceTag } from "./StickerUI";

const aisles: AisleTag[] = [
  "All",
  "Classic",
  "South Asian",
  "East Asian",
  "Middle Eastern",
  "Latin",
  "Healthy",
];

const filterTags: FilterTag[] = [
  "Halal",
  "Vegan",
  "Vegetarian",
  "Kosher-Friendly",
  "Pescatarian",
  "Gluten-Free",
  "Dairy-Free",
  "Real Heat",
  "Under $8",
];

type AdaptiveCard = {
  id: "comfort" | "protein" | "budget";
  title: string;
  description: string;
  key: keyof typeof comboTrays;
  whyPicked: string;
};

function pickAdaptive(mood: MoodState, signals: FlavorSignals): AdaptiveCard[] {
  const southAsian = signals.regions.includes("South Asian");
  const eastAsian = signals.regions.includes("East Asian");
  const healthy = signals.diets.includes("Healthy / Clean");

  const comfort: AdaptiveCard = {
    id: "comfort",
    title: "Comfort Combo",
    description: "Hearty, warm meals for cozy evenings.",
    key: southAsian ? "dal-comfort-combo" : eastAsian ? "protein-boost-meal" : "study-crunch-combo",
    whyPicked: southAsian
      ? "South Asian home palate active — Dhaka dal tray tuned to your Home Heat."
      : eastAsian
        ? "East Asian comfort region — Seoul protein tray at mild-fast-food calibration."
        : "Classic cozy pick — Study Crunch tray for a warm-enough baseline.",
  };

  const protein: AdaptiveCard = {
    id: "protein",
    title: "Protein Boost",
    description: "High-protein options for energy &amp; muscle.",
    key: healthy ? "healthy-reset-tray" : eastAsian ? "protein-boost-meal" : "protein-boost-meal",
    whyPicked: healthy
      ? "Healthy / Clean preference — green reset tray carries the protein without the grease."
      : "Gochujang tofu + egg hits 36g protein and respects Halal / Dairy-Free chips.",
  };

  const budget: AdaptiveCard = {
    id: "budget",
    title: "Budget Saver",
    description: "Affordable meals under $8.",
    key: mood.budget <= 5 ? "budget-saver-meal" : "budget-saver-meal",
    whyPicked: "Amman falafel tray clears $7.45 base — safe under your $8 budget line.",
  };

  return [comfort, protein, budget];
}

type Props = {
  mood: MoodState;
  signals: FlavorSignals;
  neutralMode: boolean;
  compareStandard: boolean;
  branchSurge: number;
  onToggleNeutral: () => void;
  onToggleCompare: () => void;
  onAddItem: (item: Combo) => void;
  onAskCraveBot: (prompt: string) => void;
};

export function MenuView({
  mood,
  signals,
  neutralMode,
  compareStandard,
  branchSurge,
  onToggleNeutral,
  onToggleCompare,
  onAddItem,
  onAskCraveBot,
}: Props) {
  const [aisle, setAisle] = useState<AisleTag>("All");
  const [filters, setFilters] = useState<FilterTag[]>([]);
  const [why, setWhy] = useState<AdaptiveCard | null>(null);

  const adaptive = useMemo(() => pickAdaptive(mood, signals), [mood, signals]);

  const toggleFilter = (filter: FilterTag) =>
    setFilters((current) =>
      current.includes(filter) ? current.filter((item) => item !== filter) : [...current, filter],
    );

  const filtered = useMemo(() => {
    return menuItems.filter((item) => {
      if (aisle !== "All" && item.aisle !== aisle) return false;
      for (const filter of filters) {
        if (!item.filters.includes(filter)) return false;
      }
      return true;
    });
  }, [aisle, filters]);

  const buildComboFromKey = (card: AdaptiveCard): Combo => {
    const tray = comboTrays[card.key];
    return {
      id: card.key,
      imageKey: card.key as ImageKey,
      title: tray.name,
      shortTitle: tray.name.replace(/\s+Tray$/i, "").replace(/\s+Combo$/i, ""),
      description: tray.description,
      price: tray.basePrice,
      tags: tray.tags,
      branchOrigin: tray.branchOrigin,
      approvalSticker: tray.approvalSticker,
      whyPicked: card.whyPicked,
    };
  };

  return (
    <div className="menu-page page-stage">
      <div className="sky-glow sky-glow-top" aria-hidden="true" />
      <div className="menu-wrap">
        <header className="menu-hero">
          <div>
            <h1>Adaptive Menu</h1>
            <p>CraveOS picks three trays for your current mood + Flavor Profile.</p>
          </div>
        </header>

        <div className="adaptive-grid">
          {adaptive.map((card) => {
            const tray = comboTrays[card.key];
            const priceWithSurge = tray.basePrice + (neutralMode ? 0 : branchSurge);
            return (
              <article key={card.id} className="adaptive-card">
                {!neutralMode && (
                  <span className="menu-sticker tone-yellow">{tray.approvalSticker}</span>
                )}
                <div className="adaptive-card-inner glass-panel">
                  <div className="adaptive-image">
                    <FoodCutout imageKey={card.key as ImageKey} alt={tray.name} />
                  </div>
                  <div className="adaptive-price">
                    <PriceTag price={priceWithSurge} compact />
                  </div>
                  <div className="adaptive-body">
                    <span className="eyebrow">{card.title.toUpperCase()}</span>
                    <h2>{tray.name}</h2>
                    <p>{card.description}</p>
                    {compareStandard && (
                      <div className="compare-row">
                        <span>Base ${tray.basePrice.toFixed(2)}</span>
                        <span>·</span>
                        <span>AI Surge ${(tray.basePrice + branchSurge).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="adaptive-actions">
                      <button
                        className="glass-pill ghost-cta"
                        onClick={() => setWhy(card)}
                      >
                        Why Picked
                      </button>
                      <button
                        className="orange-cta mini"
                        onClick={() => onAddItem(buildComboFromKey(card))}
                      >
                        Select Item
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <header className="menu-hero">
          <div>
            <h1>Crave Market</h1>
            <p>104-Country Inventory · synced live with your Flavor Profile.</p>
          </div>
        </header>

        <div className="filter-stack">
          <div className="filter-row">
            {aisles.map((item) => (
              <button
                key={item}
                className={`glass-pill filter-pill ${aisle === item ? "active" : ""}`}
                onClick={() => setAisle(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="filter-row">
            {filterTags.map((item) => (
              <button
                key={item}
                className={`glass-pill filter-pill mini ${filters.includes(item) ? "active" : ""}`}
                onClick={() => toggleFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="menu-grid">
          {filtered.map((item) => {
            const priceWithSurge = item.price + (neutralMode ? 0 : branchSurge);
            return <MarketCard
              key={item.id}
              item={item}
              priceWithSurge={priceWithSurge}
              branchSurge={branchSurge}
              neutralMode={neutralMode}
              compareStandard={compareStandard}
              onAdd={onAddItem}
            />;
          })}
          {filtered.length === 0 && (
            <div className="menu-empty glass-panel">
              Nothing matches those filters. Clear a few and try again — CraveBot has ideas.
            </div>
          )}
        </div>

        <section className="country-sync glass-panel">
          <div>
            <span className="eyebrow">104-COUNTRY KITCHEN SYNC</span>
            <p>
              Craving something from home? Biryani, jollof, pho, kosher wrap, extra-hot curry — the
              network can sync a branch recipe to Flushing in minutes.
            </p>
          </div>
          <button
            className="orange-cta mini"
            onClick={() =>
              onAskCraveBot("Sync a branch recipe to Flushing #0421 that matches my Flavor Profile.")
            }
          >
            Ask CraveBot to Sync <span>→</span>
          </button>
        </section>

        <section className="neutral-bar glass-panel">
          <div>
            <span className="eyebrow">NEUTRAL MODE</span>
            <p>Adjust menu to balance flavor intensity &mdash; remove surge, hype stickers and color pressure.</p>
          </div>
          <div className="neutral-controls">
            <label className={`switch ${neutralMode ? "on" : ""}`}>
              <input type="checkbox" checked={neutralMode} onChange={onToggleNeutral} />
              <span className="switch-track">
                <span className="switch-thumb" />
              </span>
              <span className="switch-label">{neutralMode ? "ON" : "OFF"}</span>
            </label>
            <button
              className={`glass-pill filter-pill ${compareStandard ? "active" : ""}`}
              onClick={onToggleCompare}
            >
              Compare Standard
            </button>
          </div>
        </section>
      </div>

      {why && (
        <div className="modal-scrim" role="dialog" aria-modal="true" onClick={() => setWhy(null)}>
          <div className="lore-card" onClick={(event) => event.stopPropagation()}>
            <button className="lore-close" onClick={() => setWhy(null)} aria-label="Close">
              ×
            </button>
            <h2>Why {comboTrays[why.key].name}?</h2>
            <p>{why.whyPicked}</p>
            <p>
              Flavor Profile check — diets: {signals.diets.length ? signals.diets.join(", ") : "none"} ·
              allergies: {signals.allergies.length ? signals.allergies.join(", ") : "none"} ·
              spice: {signals.spice}.
            </p>
            <button className="orange-cta" onClick={() => setWhy(null)}>
              Close <span>✓</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MarketCard({
  item,
  priceWithSurge,
  branchSurge,
  neutralMode,
  compareStandard,
  onAdd,
}: {
  item: MenuItem;
  priceWithSurge: number;
  branchSurge: number;
  neutralMode: boolean;
  compareStandard: boolean;
  onAdd: (item: Combo) => void;
}) {
  return (
    <article className="menu-card">
      {!(neutralMode && (item.badge === "SURGE" || item.badge === "BEST VALUE")) && (
        <span className={`menu-sticker tone-${item.badgeTone}`}>{item.badge}</span>
      )}
      <div className="menu-card-inner glass-panel">
        <div className="menu-card-image">
          <img
            src={foodImage(item.imageKey)}
            alt={item.title}
            onError={(event) => {
              const img = event.currentTarget;
              if (img.dataset.fallbackApplied === "1") return;
              img.dataset.fallbackApplied = "1";
              img.src = "./assets/crave-combo-v3.png";
            }}
          />
        </div>
        <div className="menu-price-float">
          <PriceTag price={priceWithSurge} compact />
        </div>
        {item.branchOrigin && (
          <span className="origin-stamp glass-pill">{item.branchOrigin}</span>
        )}
        <div className="menu-card-footer">
          <div>
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            {compareStandard && (
              <div className="compare-row small">
                <span>Base ${item.price.toFixed(2)}</span>
                <span>·</span>
                <span>Surge ${(item.price + branchSurge).toFixed(2)}</span>
              </div>
            )}
          </div>
          <button className="orange-cta mini" onClick={() => onAdd(item)}>
            + Add
          </button>
        </div>
      </div>
    </article>
  );
}
