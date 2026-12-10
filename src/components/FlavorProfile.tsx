import { useState } from "react";
import type { Branch } from "../types";
import { SurgeSticker } from "./StickerUI";

const prefs = ["Halal", "Vegetarian", "High Protein", "Under $10"];

export function FlavorProfile({ branch }: { branch: Branch }) {
  const [active, setActive] = useState(["Halal", "High Protein", "Under $10"]);
  const toggle = (pref: string) =>
    setActive((current) =>
      current.includes(pref) ? current.filter((item) => item !== pref) : [...current, pref],
    );

  return (
    <div className="profile-page">
      <div className="checker-header">
        <span className="eyebrow">PERSONAL MODEL // VERSION 14.7</span>
        <h1>AI CRAVING TELEMETRY</h1>
        <p>Your appetite has been converted into actionable shareholder value.</p>
      </div>
      <div className="profile-grid">
        <section className="dash-card preference-card">
          <span className="card-index">01</span>
          <h2>Active dietary signals</h2>
          <p>Tap to retrain your lunch model.</p>
          <div className="preference-toggles">
            {prefs.map((pref) => (
              <button
                className={active.includes(pref) ? "active" : ""}
                onClick={() => toggle(pref)}
                key={pref}
              >
                <span>{active.includes(pref) ? "ON" : "OFF"}</span>
                {pref}
              </button>
            ))}
          </div>
        </section>
        <section className="dash-card mood-card">
          <span className="card-index">02</span>
          <span className="eyebrow">CURRENT DETECTED MOOD</span>
          <div className="mood-readout">
            FUNCTIONAL
            <br />
            BUT HUNGRY
          </div>
          <div className="confidence">
            CONFIDENCE <strong>92.4%</strong>
          </div>
        </section>
        <section className="dash-card surge-card">
          <span className="card-index">03</span>
          <div className="surge-card-copy">
            <span className="eyebrow">GLOBAL PRICING PULSE</span>
            <h2>Surge Index</h2>
            <p>
              {branch.name} is currently {branch.surge ? "above" : "at"} global baseline.
            </p>
          </div>
          <SurgeSticker surge={branch.surge} />
          <div className="bar-chart">
            {[62, 85, 44, 72, 54, 96, 68, 38, 74, 58].map((height, i) => (
              <span key={i} style={{ height: `${height}%` }} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
