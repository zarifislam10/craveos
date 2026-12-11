import { useEffect, useMemo, useRef, useState } from "react";
import { buildSwipeDeck } from "../data";
import type {
  Combo,
  FlavorSignals,
  HeartPreset,
  MoodState,
  MoodTheme,
  TimePreset,
} from "../types";
import { SwipeDeck } from "./SwipeDeck";

type Step = "intro" | "scanning" | "result";
type IntakeStep = 1 | 2 | 3;

const heartPresets: { id: HeartPreset; label: string; dot: string }[] = [
  { id: "calm", label: "Calm", dot: "#8fd6a0" },
  { id: "focused", label: "Focused", dot: "#9fd8ff" },
  { id: "stress", label: "Study Stress", dot: "#ffb3a0" },
  { id: "exhausted", label: "Exhausted", dot: "#c7b3ff" },
];

const timePresets: { id: TimePreset; label: string }[] = [
  { id: "morning", label: "Morning · 8 AM" },
  { id: "midday", label: "Midday · 1 PM" },
  { id: "latenight", label: "Late Night · 2 AM" },
];

const budgets: (5 | 8 | 12)[] = [5, 8, 12];

const API_URL = `${import.meta.env.VITE_API_URL || ""}/api/scan-mood`;
const SCAN_TIMEOUT_MS = 3500;
const SCAN_ANIMATION_MS = 3200;
const STEP_ADVANCE_MS = 220;

type Props = {
  mood: MoodState;
  neutralMode: boolean;
  signals: FlavorSignals;
  onScan: (next: MoodState) => void;
  onJumpToMenu: () => void;
  onAddItem: (combo: Combo) => void;
};

function categoriesFor(mood: MoodState, signals: FlavorSignals): string[] {
  const tags: string[] = [];
  if (mood.heart === "exhausted") tags.push("Comfort", "Warm");
  else if (mood.heart === "stress") tags.push("Crunch", "High Protein");
  else if (mood.heart === "calm") tags.push("Light", "Clean");
  else tags.push("Balanced");
  if (mood.time === "morning") tags.push("Breakfast");
  else if (mood.time === "latenight") tags.push("Late Night");
  if (mood.budget <= 5) tags.push("Under $5");
  else if (mood.budget <= 8) tags.push("Under $8");
  if (signals.diets.includes("Halal")) tags.push("Halal");
  if (signals.diets.includes("Vegan")) tags.push("Vegan");
  if (signals.diets.includes("Healthy / Clean")) tags.push("Clean");
  return Array.from(new Set(tags)).slice(0, 5);
}

export function MoodScanView({
  mood,
  neutralMode,
  signals,
  onScan,
  onJumpToMenu,
  onAddItem,
}: Props) {
  const [step, setStep] = useState<Step>("intro");
  const [intakeStep, setIntakeStep] = useState<IntakeStep>(1);
  const [heart, setHeart] = useState<HeartPreset>(mood.heart);
  const [time, setTime] = useState<TimePreset>(mood.time);
  const [budget, setBudget] = useState<5 | 8 | 12>(mood.budget);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraState, setCameraState] = useState<"idle" | "waiting" | "live" | "analysing">(
    "idle",
  );
  const [scanProgress, setScanProgress] = useState(0);
  const [resultMood, setResultMood] = useState<MoodState | null>(null);
  const [visionSource, setVisionSource] = useState<"vision" | "picks" | "camera-off" | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (step !== "scanning") return;

    let cancelled = false;
    let rafId: number | null = null;
    setCameraError(null);
    setCameraState("waiting");
    setScanProgress(0);

    const run = async () => {
      let base64: string | null = null;
      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 640, height: 480 },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => undefined);
          await new Promise<void>((resolve) => {
            if (video.readyState >= 2) return resolve();
            const onLoaded = () => {
              video.removeEventListener("loadeddata", onLoaded);
              resolve();
            };
            video.addEventListener("loadeddata", onLoaded);
          });
        }
        if (cancelled) return;
        setCameraState("live");

        // Animated progress 0 → 100 across SCAN_ANIMATION_MS
        const startTs = performance.now();
        const tick = (now: number) => {
          const p = Math.min(100, ((now - startTs) / SCAN_ANIMATION_MS) * 100);
          setScanProgress(p);
          if (p < 100 && !cancelled) {
            rafId = window.requestAnimationFrame(tick);
          }
        };
        rafId = window.requestAnimationFrame(tick);

        await wait(SCAN_ANIMATION_MS);
        if (cancelled) return;

        base64 = captureFrame(videoRef.current);
      } catch (error) {
        if (cancelled) return;
        const msg = error instanceof Error ? error.message : "camera unavailable";
        setCameraError(msg);
        setCameraState("idle");
        await wait(700);
      }

      stopStream();
      setCameraState("analysing");

      const detected = await classifyMood(base64, { heart, time, budget }, signals);
      if (cancelled) return;
      if (base64 == null) setVisionSource("camera-off");
      else setVisionSource(detected.source);

      const theme = neutralMode ? "neutral" : (detected.theme as MoodTheme);
      const next: MoodState = {
        heart: (detected.heart as HeartPreset) || heart,
        time: (detected.time as TimePreset) || time,
        budget,
        descriptor: detected.descriptor,
        cravingHint: detected.cravingHint,
        theme,
        scanned: true,
      };
      setResultMood(next);
      setCameraState("idle");
      setStep("result");
    };

    void run();

    return () => {
      cancelled = true;
      if (rafId != null) window.cancelAnimationFrame(rafId);
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const startScan = () => setStep("scanning");

  const pickVibe = (next: HeartPreset) => {
    setHeart(next);
    window.setTimeout(() => setIntakeStep(2), STEP_ADVANCE_MS);
  };
  const pickTime = (next: TimePreset) => {
    setTime(next);
    window.setTimeout(() => setIntakeStep(3), STEP_ADVANCE_MS);
  };

  const commitResult = () => {
    if (!resultMood) return;
    onScan(resultMood);
  };

  const commitAndOpenMenu = () => {
    if (resultMood) onScan(resultMood);
    onJumpToMenu();
  };

  const rescan = () => {
    setResultMood(null);
    setIntakeStep(1);
    setStep("intro");
  };

  const activeTheme = resultMood?.theme ?? mood.theme;
  const foodCategories = useMemo(
    () => (resultMood ? categoriesFor(resultMood, signals) : []),
    [resultMood, signals],
  );
  const swipeDeck = useMemo(
    () => (resultMood ? buildSwipeDeck(resultMood, signals) : []),
    [resultMood, signals],
  );

  return (
    <div className="mood-page page-stage">
      <div className="sky-glow sky-glow-top" aria-hidden="true" />
      <div className="mood-flow">
        <div className={`mood-step ${step === "intro" ? "on" : ""}`}>
          <section className="intake-card glass-panel">
            <div className="intake-step-head">
              <span className="step-indicator">{intakeStep} of 3</span>
              {intakeStep > 1 && (
                <button
                  className="back-link"
                  onClick={() => setIntakeStep((intakeStep - 1) as IntakeStep)}
                >
                  ← Back
                </button>
              )}
            </div>

            {intakeStep === 1 && (
              <div className="step-panel">
                <h2>How's your vibe right now?</h2>
                <div className="chip-grid">
                  {heartPresets.map((preset) => (
                    <button
                      key={preset.id}
                      className={`chip-tile large ${heart === preset.id ? "active" : ""}`}
                      onClick={() => pickVibe(preset.id)}
                    >
                      <span
                        className="chip-dot"
                        style={{ background: preset.dot }}
                        aria-hidden="true"
                      />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {intakeStep === 2 && (
              <div className="step-panel">
                <h2>What time are we working with?</h2>
                <div className="chip-stack">
                  {timePresets.map((preset) => (
                    <button
                      key={preset.id}
                      className={`chip-tile large wide ${time === preset.id ? "active" : ""}`}
                      onClick={() => pickTime(preset.id)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {intakeStep === 3 && (
              <div className="step-panel">
                <h2>Set your budget ceiling</h2>
                <div className="chip-stack">
                  {budgets.map((amount) => (
                    <button
                      key={amount}
                      className={`chip-tile large wide ${budget === amount ? "active" : ""}`}
                      onClick={() => setBudget(amount)}
                    >
                      Under ${amount}
                    </button>
                  ))}
                </div>
                <button className="orange-cta scan-cta big" onClick={startScan}>
                  Scan My Face <span>➜</span>
                </button>
              </div>
            )}

            <button className="skip-link" onClick={startScan}>
              Skip straight to camera →
            </button>
          </section>
          <small className="intake-fineprint">
            CraveOS captures a single frame locally and sends it to CraveBot's vision model. Nothing
            is stored. Toggle Neutral Mode in Flavor Profile to opt out entirely.
          </small>
        </div>

        <div className={`mood-step ${step === "scanning" ? "on" : ""}`}>
          <section className="camera-card glass-panel">
            <div className={`camera-frame state-${cameraState}`}>
              <video ref={videoRef} className="camera-video" playsInline muted />
              {cameraState === "waiting" && (
                <div className="camera-overlay">
                  <div className="camera-spinner" aria-hidden="true" />
                  <span className="camera-overlay-label">Waiting for camera…</span>
                  <small>Click Allow in your browser prompt to let CraveBot read your mood.</small>
                </div>
              )}
              {cameraState === "live" && (
                <>
                  <div className="scan-line" aria-hidden="true" />
                  <div className="scan-reticle" aria-hidden="true" />
                </>
              )}
              {cameraState === "analysing" && (
                <div className="camera-overlay">
                  <div className="camera-spinner" aria-hidden="true" />
                  <span className="camera-overlay-label">Reading your face…</span>
                </div>
              )}
              <div className="camera-corners" aria-hidden="true">
                <span /> <span /> <span /> <span />
              </div>
              <div className="camera-ticker">
                {cameraError
                  ? "CAMERA OFF · USING YOUR PICKS"
                  : cameraState === "waiting"
                    ? "AWAITING PERMISSION"
                    : cameraState === "analysing"
                      ? "ANALYSING BIOMETRICS"
                      : cameraState === "live"
                        ? `SCANNING · ${Math.round(scanProgress)}%`
                        : "READY"}
              </div>
            </div>
            <div className="camera-progress" aria-hidden="true">
              <div className="camera-progress-bar" style={{ width: `${scanProgress}%` }} />
            </div>
            <div className="camera-status">
              <span className="eyebrow">LIVE READ</span>
              <p>
                {cameraError
                  ? "Camera blocked — falling back to your picks."
                  : cameraState === "waiting"
                    ? "Browser is asking for camera permission. Click Allow to continue."
                    : cameraState === "live"
                      ? "Holding still while CraveBot scans your face + context."
                      : cameraState === "analysing"
                        ? "Sending frame to CraveBot's vision model…"
                        : "Opening your result."}
              </p>
            </div>
          </section>
        </div>

        <div className={`mood-step ${step === "result" ? "on" : ""}`}>
          {resultMood && (
            <section className="result-card glass-panel">
              <div className="result-head">
                <span className="eyebrow">MOOD DETECTED</span>
                {visionSource === "vision" && (
                  <span className="source-badge vision">📷 GEMINI VISION</span>
                )}
                {visionSource === "picks" && (
                  <span className="source-badge picks">⚡ PICK-BASED</span>
                )}
                {visionSource === "camera-off" && (
                  <span className="source-badge off">⚠ CAMERA OFF</span>
                )}
              </div>
              <h1 className="result-title">{resultMood.descriptor}</h1>
              <p className="result-sub">Craving: {resultMood.cravingHint}</p>

              {foodCategories.length > 0 && (
                <div className="result-categories">
                  {foodCategories.map((tag) => (
                    <span key={tag} className="category-chip">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {cameraError && (
                <p className="camera-note">
                  Camera was off — reading built from your picks. Allow camera in your browser to
                  rescan.
                </p>
              )}

              {swipeDeck.length > 0 && (
                <SwipeDeck
                  picks={swipeDeck}
                  signals={signals}
                  mood={resultMood}
                  neutralMode={neutralMode}
                  onAdd={(combo) => {
                    commitResult();
                    onAddItem(combo);
                  }}
                  onDone={commitAndOpenMenu}
                  onRescan={rescan}
                />
              )}

            </section>
          )}
        </div>
      </div>

      <div className={`theme-preview theme-${activeTheme}`} aria-hidden="true" />
    </div>
  );
}

async function classifyMood(
  image: string | null,
  picks: { heart: HeartPreset; time: TimePreset; budget: number },
  signals: FlavorSignals,
): Promise<{
  descriptor: string;
  cravingHint: string;
  heart: HeartPreset;
  time: TimePreset;
  theme: MoodTheme;
  source: "vision" | "picks";
}> {
  const fallback = {
    descriptor: describe(picks.heart),
    cravingHint: cravingHintFor(picks.heart, picks.time),
    heart: picks.heart,
    time: picks.time,
    theme: themeFor(picks.heart, picks.time),
    source: "picks" as const,
  };

  if (!image) return fallback;

  try {
    const res = await Promise.race([
      fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, picks, signals }),
      }),
      wait(SCAN_TIMEOUT_MS).then(() => {
        throw new Error("timeout");
      }),
    ]);
    if (!(res instanceof Response)) throw new Error("timeout");
    if (!res.ok) {
      console.warn("[scan-mood] non-OK response", res.status);
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as {
      descriptor?: string;
      cravingHint?: string;
      heart?: HeartPreset;
      time?: TimePreset;
      theme?: MoodTheme;
    };
    if (!data?.descriptor) throw new Error("bad shape");
    console.info("[scan-mood] vision classification", data);
    return {
      descriptor: data.descriptor,
      cravingHint: data.cravingHint ?? fallback.cravingHint,
      heart: (data.heart as HeartPreset) ?? picks.heart,
      time: (data.time as TimePreset) ?? picks.time,
      theme: (data.theme as MoodTheme) ?? fallback.theme,
      source: "vision" as const,
    };
  } catch (error) {
    console.warn("[scan-mood] fallback to picks:", error);
    return fallback;
  }
}

function captureFrame(video: HTMLVideoElement | null): string | null {
  if (!video) return null;
  const width = video.videoWidth || 480;
  const height = video.videoHeight || 360;
  if (width === 0 || height === 0) return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0, width, height);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
  return dataUrl.split(",")[1] ?? null;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function describe(heart: HeartPreset): string {
  switch (heart) {
    case "calm":
      return "Calm, slightly tired";
    case "focused":
      return "Functional but hungry";
    case "stress":
      return "Study stress spike";
    case "exhausted":
      return "Exhausted / sick day";
  }
}

function cravingHintFor(heart: HeartPreset, time: TimePreset): string {
  if (heart === "exhausted") return "Something warm and gentle";
  if (heart === "stress") return "Something crunchy under budget";
  if (time === "morning") return "Something to wake up with";
  if (time === "latenight") return "Something that holds you together";
  return "Something warm";
}

function themeFor(heart: HeartPreset, time: TimePreset): MoodTheme {
  if (heart === "exhausted" || time === "morning") return "cozy";
  if (heart === "stress" || time === "latenight") return "stressed";
  return "bright";
}
