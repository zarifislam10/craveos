import { useState } from "react";
import type { HeartPreset, MoodState, MoodTheme, TimePreset } from "../types";

const heartPresets: { id: HeartPreset; label: string; bpm: string }[] = [
  { id: "calm", label: "Calm", bpm: "68 BPM" },
  { id: "focused", label: "Focused", bpm: "78 BPM" },
  { id: "stress", label: "Study Stress", bpm: "104 BPM" },
  { id: "exhausted", label: "Exhausted / Sick", bpm: "88 BPM · irregular" },
];

const timePresets: { id: TimePreset; label: string }[] = [
  { id: "morning", label: "Morning 8 AM" },
  { id: "midday", label: "Midday Lunch" },
  { id: "latenight", label: "Late Night 2 AM" },
];

const budgets: (5 | 8 | 12)[] = [5, 8, 12];

const themeSwatches: { id: MoodTheme; label: string; stops: string[] }[] = [
  { id: "bright", label: "Bright Day", stops: ["#9ecbff", "#4da8ff", "#ffe94d"] },
  { id: "cozy", label: "Cozy Sunset", stops: ["#ffd7a1", "#ff9a7a", "#ff5a1f"] },
  { id: "stressed", label: "Twilight", stops: ["#2b2f6a", "#5a6ab0", "#8c6eff"] },
  { id: "neutral", label: "Overcast", stops: ["#c5cfd8", "#9fb0bf", "#e4ecf2"] },
];

type Props = {
  mood: MoodState;
  theme: MoodTheme;
  neutralMode: boolean;
  onScan: (next: MoodState) => void;
  onJumpToMenu: () => void;
};

export function MoodScanView({ mood, theme, neutralMode, onScan, onJumpToMenu }: Props) {
  const [heart, setHeart] = useState<HeartPreset>(mood.heart);
  const [time, setTime] = useState<TimePreset>(mood.time);
  const [budget, setBudget] = useState<5 | 8 | 12>(mood.budget);
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(mood.scanned);

  const previewTheme: MoodTheme = neutralMode
    ? "neutral"
    : heart === "exhausted" || time === "morning"
      ? "cozy"
      : heart === "stress" || time === "latenight"
        ? "stressed"
        : "bright";

  const runScan = () => {
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      setScanned(true);
      const descriptor =
        heart === "calm"
          ? "Calm, slightly tired"
          : heart === "focused"
            ? "Functional but hungry"
            : heart === "stress"
              ? "Study stress spike"
              : "Exhausted / Sick day";
      const cravingHint =
        heart === "exhausted"
          ? "Something warm and gentle"
          : heart === "stress"
            ? "Something crunchy under budget"
            : time === "morning"
              ? "Something to wake up with"
              : time === "latenight"
                ? "Something that holds you together"
                : "Something warm";
      onScan({
        heart,
        time,
        budget,
        descriptor,
        cravingHint,
        theme: previewTheme,
        scanned: true,
      });
    }, 1500);
  };

  return (
    <div className="mood-page page-stage">
      <div className="sky-glow sky-glow-top" aria-hidden="true" />
      <div className="mood-wrap">
        <section className="mood-banner glass-panel">
          <div>
            <h1>Scan My Mood</h1>
            <p>
              Snapshot your heart-rate, time window and budget. CraveBot calibrates the kitchen and
              shifts the sky to match.
            </p>
          </div>
          <button
            className={`orange-cta scan-cta ${scanning ? "scanning" : ""}`}
            onClick={runScan}
            disabled={scanning}
          >
            {scanning ? "Scanning…" : scanned ? "Rescan Mood" : "Scan My Mood"}
            <span>{scanning ? "⟳" : "➜"}</span>
          </button>
        </section>

        <div className="mood-cards">
          <section className="mood-card glass-panel">
            <span className="eyebrow">01 · Heart Rate &amp; Stress</span>
            <h2>How is the body?</h2>
            <div className="mood-options">
              {heartPresets.map((preset) => (
                <button
                  key={preset.id}
                  className={`mood-option ${heart === preset.id ? "active" : ""}`}
                  onClick={() => setHeart(preset.id)}
                >
                  <strong>{preset.label}</strong>
                  <span>{preset.bpm}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="mood-card glass-panel">
            <span className="eyebrow">02 · Time &amp; Budget</span>
            <h2>When &amp; how much?</h2>
            <div className="mood-options">
              {timePresets.map((preset) => (
                <button
                  key={preset.id}
                  className={`mood-option ${time === preset.id ? "active" : ""}`}
                  onClick={() => setTime(preset.id)}
                >
                  <strong>{preset.label}</strong>
                </button>
              ))}
            </div>
            <div className="budget-row">
              {budgets.map((amount) => (
                <button
                  key={amount}
                  className={`budget-pill ${budget === amount ? "active" : ""}`}
                  onClick={() => setBudget(amount)}
                >
                  Under ${amount}
                </button>
              ))}
            </div>
          </section>

          <section className="mood-card glass-panel">
            <span className="eyebrow">03 · Colors That Match Your Mood</span>
            <h2>Sky preview</h2>
            <div className="swatch-grid">
              {themeSwatches.map((swatch) => (
                <div
                  key={swatch.id}
                  className={`swatch ${theme === swatch.id ? "active" : ""} ${
                    previewTheme === swatch.id ? "preview" : ""
                  }`}
                >
                  <div
                    className="swatch-chip"
                    style={{
                      background: `linear-gradient(145deg, ${swatch.stops.join(", ")})`,
                    }}
                  />
                  <div className="swatch-label">
                    <strong>{swatch.label}</strong>
                    <span>
                      {theme === swatch.id ? "ACTIVE" : previewTheme === swatch.id ? "PREVIEW" : ""}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="mood-output glass-panel">
          <div>
            <span className="eyebrow">YOUR MOOD STATE</span>
            <h2>
              Mood: {heart === "stress" ? "Study stress" : heart === "exhausted" ? "Exhausted" : heart === "calm" ? "Calm" : "Focused"}
              {" · "}
              Craving:{" "}
              {heart === "exhausted"
                ? "something warm"
                : heart === "stress"
                  ? "crunch + protein"
                  : time === "morning"
                    ? "a soft start"
                    : time === "latenight"
                      ? "comfort carbs"
                      : "something warm"}
            </h2>
            <p>
              Sky theme: <strong>{previewTheme}</strong> · Budget: <strong>Under ${budget}</strong>
            </p>
          </div>
          <button className="glass-pill ghost-cta" onClick={onJumpToMenu}>
            Open Adaptive Menu <span>→</span>
          </button>
        </section>
      </div>
    </div>
  );
}
