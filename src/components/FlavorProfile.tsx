import { useState } from "react";
import type {
  AllergyTag,
  Branch,
  DietTag,
  FlavorSignals,
  MoodState,
  RegionTag,
  SpiceLevel,
} from "../types";

const diets: DietTag[] = [
  "Halal",
  "Vegan",
  "Vegetarian",
  "Kosher-Friendly",
  "Pescatarian",
  "Healthy / Clean",
  "Under $10",
];
const allergies: AllergyTag[] = ["Gluten-Free", "Dairy-Free", "Nut-Free", "Shellfish-Free"];
const regions: RegionTag[] = [
  "Classic",
  "South Asian",
  "East Asian",
  "Middle Eastern",
  "Latin / Caribbean",
  "West African",
];
const spiceLevels: SpiceLevel[] = ["None", "Mild Fast-Food", "Home Heat", "Extra Chili"];

const orderTimes = [
  { label: "8 AM", height: 54 },
  { label: "10 AM", height: 32 },
  { label: "1 PM", height: 88 },
  { label: "4 PM", height: 46 },
  { label: "7 PM", height: 92 },
  { label: "11 PM", height: 58 },
  { label: "2 AM", height: 74 },
];

type Props = {
  branch: Branch;
  mood: MoodState;
  signals: FlavorSignals;
  neutralMode: boolean;
  onToggleDiet: (diet: DietTag) => void;
  onToggleAllergy: (allergy: AllergyTag) => void;
  onToggleRegion: (region: RegionTag) => void;
  onSpice: (spice: SpiceLevel) => void;
  onSaltSweet: (value: number) => void;
  onCrunchMelt: (value: number) => void;
  onToggleNeutral: () => void;
  onSendToBot: () => void;
  onResetData: () => void;
};

export function FlavorProfile({
  branch,
  mood,
  signals,
  neutralMode,
  onToggleDiet,
  onToggleAllergy,
  onToggleRegion,
  onSpice,
  onSaltSweet,
  onCrunchMelt,
  onToggleNeutral,
  onSendToBot,
  onResetData,
}: Props) {
  const [influences, setInfluences] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="profile-page page-stage">
      <div className="sky-glow sky-glow-top" aria-hidden="true" />
      <div className="profile-wrap">
        <header className="menu-hero">
          <div>
            <h1>Flavor Profile</h1>
            <p>Your Crave Habits Over Time — synced live with the Adaptive Menu.</p>
          </div>
        </header>

        <div className="habit-grid">
          <section className="habit-card glass-panel">
            <span className="eyebrow">SALT vs SWEET</span>
            <h2>Taste balance</h2>
            <div className="slider-labels">
              <span>Salt</span>
              <span>Sweet</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={signals.saltSweet}
              onChange={(event) => onSaltSweet(Number(event.target.value))}
              className="taste-slider"
            />
            <div className="slider-readout">{signals.saltSweet}% sweet</div>
          </section>

          <section className="habit-card glass-panel">
            <span className="eyebrow">CRUNCH vs MELT</span>
            <h2>Texture balance</h2>
            <div className="slider-labels">
              <span>Crunch</span>
              <span>Melt</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={signals.crunchMelt}
              onChange={(event) => onCrunchMelt(Number(event.target.value))}
              className="taste-slider"
            />
            <div className="slider-readout">{signals.crunchMelt}% melt</div>
          </section>

          <section className="habit-card glass-panel">
            <span className="eyebrow">ORDER TIMES</span>
            <h2>Peak craving windows</h2>
            <div className="habit-chart">
              {orderTimes.map((bar) => (
                <div key={bar.label} className="habit-bar">
                  <span style={{ height: `${bar.height}%` }} />
                  <small>{bar.label}</small>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="club-pass">
          <div className="club-pass-sheen" aria-hidden="true" />
          <div className="club-pass-inner">
            <div className="club-pass-head">
              <div>
                <span className="eyebrow">CRAVEOS CLUB PASS // 2035</span>
                <h2>FLAVOR PROFILE</h2>
              </div>
              <span className="club-chip">v14.7</span>
            </div>

            <div className="club-top">
              <div className="club-mood">
                <span className="eyebrow">CURRENT DETECTED MOOD</span>
                <div className="club-mood-readout">{mood.descriptor}</div>
                <span className="club-confidence">CRAVING · {mood.cravingHint}</span>
              </div>
              <div className="club-branch">
                <span className="eyebrow">ACTIVE BRANCH</span>
                <strong>{branch.name}</strong>
              </div>
            </div>

            <div className="club-section">
              <span className="eyebrow">DIETARY SIGNALS</span>
              <div className="club-toggles compact">
                {diets.map((pref) => {
                  const active = signals.diets.includes(pref);
                  return (
                    <button
                      key={pref}
                      className={`club-toggle ${active ? "active" : ""}`}
                      onClick={() => onToggleDiet(pref)}
                    >
                      <span className="club-toggle-dot" />
                      {pref}
                      <span className="club-toggle-state">{active ? "ON" : "OFF"}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="club-section">
              <span className="eyebrow">ALLERGY GUARDRAILS</span>
              <div className="club-toggles compact">
                {allergies.map((pref) => {
                  const active = signals.allergies.includes(pref);
                  return (
                    <button
                      key={pref}
                      className={`club-toggle ${active ? "active" : ""}`}
                      onClick={() => onToggleAllergy(pref)}
                    >
                      <span className="club-toggle-dot" />
                      {pref}
                      <span className="club-toggle-state">{active ? "ON" : "OFF"}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="club-section">
              <span className="eyebrow">HOME PALATE / COMFORT REGION</span>
              <div className="club-toggles compact three-up">
                {regions.map((pref) => {
                  const active = signals.regions.includes(pref);
                  return (
                    <button
                      key={pref}
                      className={`club-toggle ${active ? "active" : ""}`}
                      onClick={() => onToggleRegion(pref)}
                    >
                      <span className="club-toggle-dot" />
                      {pref}
                      <span className="club-toggle-state">{active ? "ON" : "OFF"}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="club-section">
              <span className="eyebrow">REAL SPICE CALIBRATION</span>
              <div className="spice-row">
                {spiceLevels.map((level) => (
                  <button
                    key={level}
                    className={`spice-pill ${signals.spice === level ? "active" : ""}`}
                    onClick={() => onSpice(level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="club-actions">
              <button className="orange-cta" onClick={onSendToBot}>
                Send Profile to CraveBot <span>➜</span>
              </button>
            </div>

            <div className="club-footer">
              <span>MEMBER · {branch.code}</span>
              <span>VALID THRU 2035</span>
            </div>
          </div>
        </section>

        <section className="influence-bar glass-panel">
          <div>
            <span className="eyebrow">CONVENIENCE vs MANIPULATION</span>
            <p>Examine factors influencing your food choices. Flip Neutral Mode to kill surge & hype.</p>
          </div>
          <div className="influence-controls">
            <button className="glass-pill filter-pill" onClick={() => setInfluences(true)}>
              See What Influences Me
            </button>
            <button
              className={`glass-pill filter-pill ${neutralMode ? "active" : ""}`}
              onClick={onToggleNeutral}
            >
              Neutral Mode {neutralMode ? "· ON" : "· OFF"}
            </button>
            <button
              className="glass-pill filter-pill danger"
              onClick={() => setConfirmReset(true)}
            >
              Reset Data
            </button>
          </div>
        </section>
      </div>

      {influences && (
        <InfluencesReceipt
          neutralMode={neutralMode}
          branchSurge={branch.surge}
          onClose={() => setInfluences(false)}
          onToggleNeutral={onToggleNeutral}
        />
      )}

      {confirmReset && (
        <div
          className="modal-scrim"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmReset(false)}
        >
          <div className="lore-card" onClick={(event) => event.stopPropagation()}>
            <button
              className="lore-close"
              onClick={() => setConfirmReset(false)}
              aria-label="Close"
            >
              ×
            </button>
            <h2>Reset CraveOS Data?</h2>
            <p>
              This clears your mood scan, Flavor Profile, Neutral Mode, bag and CraveBot chat on this
              device. Nothing is deleted from the kitchen — it is only the local state.
            </p>
            <div className="reset-actions">
              <button
                className="glass-pill filter-pill"
                onClick={() => setConfirmReset(false)}
              >
                Keep My Data
              </button>
              <button
                className="orange-cta"
                onClick={() => {
                  setConfirmReset(false);
                  onResetData();
                }}
              >
                Reset Everything <span>⌫</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfluencesReceipt({
  neutralMode,
  branchSurge,
  onClose,
  onToggleNeutral,
}: {
  neutralMode: boolean;
  branchSurge: number;
  onClose: () => void;
  onToggleNeutral: () => void;
}) {
  const items: { label: string; status: string }[] = [
    {
      label: "DYNAMIC SURGE",
      status: neutralMode ? "OFF (Neutral Mode)" : `+$${branchSurge.toFixed(2)} on every tray`,
    },
    {
      label: "MOOD COLOR SHIFTING",
      status: neutralMode ? "OFF — flat overcast sky" : "ON — sky tint follows heart-rate class",
    },
    {
      label: "STRESS-STATE UPSELLING",
      status: neutralMode ? "OFF" : "ON — study stress pushes Study Crunch tray first",
    },
    {
      label: "STICKER URGENCY",
      status: neutralMode ? "OFF" : "ON — CRAZY / BEST VALUE / SURGE badges visible",
    },
  ];

  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="influence-receipt" onClick={(event) => event.stopPropagation()}>
        <div className="receipt-serration top" aria-hidden="true" />
        <div className="receipt-body">
          <button className="receipt-close" onClick={onClose} aria-label="Close">
            ×
          </button>
          <div className="receipt-logo">CRAVEOS</div>
          <p className="receipt-sub">INFLUENCE AUDIT // 2035</p>
          <div className="receipt-rule">********************************</div>
          <p className="receipt-sub">
            Below is every algorithmic nudge currently acting on your menu. Flip Neutral Mode to
            disable them in one tap.
          </p>
          <div className="receipt-rule">--------------------------------</div>
          {items.map((item) => (
            <div className="receipt-row" key={item.label}>
              <span>{item.label}</span>
              <b>{item.status}</b>
            </div>
          ))}
          <div className="receipt-rule">--------------------------------</div>
          <button className="orange-cta" onClick={onToggleNeutral}>
            {neutralMode ? "Turn Neutral Mode OFF" : "Turn Neutral Mode ON"} <span>↺</span>
          </button>
          <div className="barcode">|||| || | |||| | | ||| || ||||</div>
          <small>THANK YOU FOR AUDITING YOUR OWN APPETITE</small>
        </div>
        <div className="receipt-serration bottom" aria-hidden="true" />
      </div>
    </div>
  );
}
