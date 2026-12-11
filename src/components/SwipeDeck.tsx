import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Combo, FlavorSignals, MoodState } from "../types";
import { FoodCutout } from "./StickerUI";

type Props = {
  picks: Combo[];
  signals: FlavorSignals;
  mood: MoodState;
  neutralMode: boolean;
  onAdd: (combo: Combo) => void;
  onDone: () => void;
  onRescan: () => void;
};

const SWIPE_THRESHOLD = 90;
const EXIT_MS = 280;

export function SwipeDeck({ picks, mood, neutralMode, onAdd, onDone, onRescan }: Props) {
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState<{ x: number; active: boolean }>({ x: 0, active: false });
  const [exitDir, setExitDir] = useState<"left" | "right" | null>(null);
  const [addedCount, setAddedCount] = useState(0);
  const startX = useRef(0);
  const draggingRef = useRef(false);
  const dragXRef = useRef(0);

  const current = picks[index];
  const visible = picks.slice(index, index + 3);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (exitDir) return;
      if (event.key === "ArrowLeft") swipe("left");
      else if (event.key === "ArrowRight" || event.key === "Enter") swipe("right");
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, exitDir]);

  const swipe = (dir: "left" | "right") => {
    if (!current || exitDir) return;
    setExitDir(dir);
    if (dir === "right") {
      onAdd(current);
      setAddedCount((c) => c + 1);
    }
    window.setTimeout(() => {
      setExitDir(null);
      setDrag({ x: 0, active: false });
      setIndex((i) => i + 1);
    }, EXIT_MS);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (exitDir) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.preventDefault();
    startX.current = event.clientX;
    dragXRef.current = 0;
    draggingRef.current = true;
    setDrag({ x: 0, active: true });
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!draggingRef.current || exitDir) return;
    const delta = event.clientX - startX.current;
    dragXRef.current = delta;
    setDrag({ x: delta, active: true });
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    const finalX = dragXRef.current;
    if (finalX > SWIPE_THRESHOLD) swipe("right");
    else if (finalX < -SWIPE_THRESHOLD) swipe("left");
    else setDrag({ x: 0, active: false });
  };

  if (!current) {
    return (
      <section className="swipe-summary glass-panel">
        <span className="eyebrow">SWIPE SESSION DONE</span>
        <h2>
          {addedCount} {addedCount === 1 ? "pick" : "picks"} added to your bag
        </h2>
        <p className="result-sub">
          Based on your {mood.descriptor.toLowerCase()} mood{" "}
          {mood.cravingHint ? `· craving ${mood.cravingHint.toLowerCase()}` : ""}.
        </p>
        <div className="result-actions">
          <button className="glass-pill ghost-cta" onClick={onRescan}>
            Scan Again
          </button>
          <button className="orange-cta" onClick={onDone}>
            Open Menu <span>➜</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="swipe-deck-card">
      <div className="swipe-head">
        <span className="step-indicator">
          {index + 1} of {picks.length}
        </span>
        <span className="swipe-added-chip">♥ {addedCount}</span>
      </div>

      <div className="swipe-stack">
        {visible.map((pick, i) => {
          const isTop = i === 0;
          const depth = i;
          const scale = 1 - depth * 0.05;
          const offsetY = depth * 12;

          let transform = `translateY(${offsetY}px) scale(${scale})`;
          let transition: string | undefined = "transform 0.28s ease";
          if (isTop) {
            if (exitDir === "right") {
              transform = "translate(140%, -10%) rotate(22deg)";
              transition = `transform ${EXIT_MS}ms ease-out`;
            } else if (exitDir === "left") {
              transform = "translate(-140%, -10%) rotate(-22deg)";
              transition = `transform ${EXIT_MS}ms ease-out`;
            } else if (drag.active) {
              transform = `translate(${drag.x}px, 0) rotate(${drag.x * 0.08}deg)`;
              transition = undefined;
            }
          }

          const showAdd = isTop && drag.x > 24 && !exitDir;
          const showSkip = isTop && drag.x < -24 && !exitDir;
          const priceWithSurge =
            pick.price + (neutralMode ? 0 : pick.surgeAmount ?? 1.1);

          return (
            <article
              key={`${pick.id}-${index}-${i}`}
              className={`swipe-card ${isTop ? "top" : ""}`}
              style={{
                transform,
                transition,
                zIndex: visible.length - i,
                touchAction: "none",
              }}
              onPointerDown={isTop ? onPointerDown : undefined}
              onPointerMove={isTop ? onPointerMove : undefined}
              onPointerUp={isTop ? onPointerUp : undefined}
              onPointerCancel={isTop ? onPointerUp : undefined}
            >
              {showAdd && <div className="swipe-badge add">ADD</div>}
              {showSkip && <div className="swipe-badge skip">SKIP</div>}
              <div className="swipe-card-image">
                <FoodCutout imageKey={pick.imageKey} alt={pick.title} />
              </div>
              <div className="swipe-card-body">
                <h3>{pick.title}</h3>
                <p>{pick.description}</p>
                {pick.branchOrigin && <span className="origin-stamp glass-pill">{pick.branchOrigin}</span>}
                <div className="swipe-tags">
                  {pick.tags.slice(0, 3).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <div className="swipe-price">${priceWithSurge.toFixed(2)}</div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="swipe-footer">
        <button
          className="swipe-btn skip"
          onClick={() => swipe("left")}
          aria-label="Skip this pick"
        >
          <span className="swipe-btn-glyph">×</span>
        </button>
        <div className="swipe-hint">Drag · Arrow keys · Tap buttons</div>
        <button
          className="swipe-btn add"
          onClick={() => swipe("right")}
          aria-label="Add this pick to bag"
        >
          <span className="swipe-btn-glyph heart">♥</span>
        </button>
      </div>
    </section>
  );
}
