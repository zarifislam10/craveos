import { useCallback, useEffect, useRef, useState } from "react";
import type { MascotState } from "../types";

export const MASCOT_SPRITES = {
  idle_neutral: "./images/mascot/idle_neutral.png",
  blinking: "./images/mascot/blinking.png",
  look_left: "./images/mascot/look_left.png",
  look_right: "./images/mascot/look_right.png",
  look_down: "./images/mascot/look_down.png",
  thinking: "./images/mascot/thinking.png",
  mindblown_hype: "./images/mascot/mindblown_hype.png",
  annoyed: "./images/mascot/annoyed.png",
  idle_bored: "./images/mascot/idle_bored.png",
  idle_nap: "./images/mascot/idle_nap.png",
} as const;

export const MASCOT_FALLBACK = MASCOT_SPRITES.idle_neutral;

type IdleMode = "neutral" | "blink" | "look-left" | "look-right" | "look-down" | "bored" | "nap";

const BORED_MS = 20_000;
const NAP_MS = 40_000;
const BETWEEN_ACTIONS_MIN_MS = 2800;
const BETWEEN_ACTIONS_RANGE_MS = 2800;
const BLINK_DURATION_MS = 220;
const LOOK_DURATION_MIN_MS = 1400;
const LOOK_DURATION_RANGE_MS = 700;
const LOOK_PROBABILITY = 0.4;
const CLICK_POP_MS = 1200;
const POP_ANIM_MS = 180;

export type MascotLife = {
  spriteUrl: string;
  popToken: number;
  popping: boolean;
  notifyActivity: () => void;
  notifyTyping: (typing: boolean) => void;
  popClick: () => void;
};

export function useMascotLife(mascotState: MascotState): MascotLife {
  const [idleMode, setIdleMode] = useState<IdleMode>("neutral");
  const [isTyping, setIsTyping] = useState(false);
  const [clickPop, setClickPop] = useState(false);
  const [popToken, setPopToken] = useState(0);
  const [popping, setPopping] = useState(false);
  const lastActivity = useRef(Date.now());

  // Preload every sprite once so swaps never flash white
  useEffect(() => {
    Object.values(MASCOT_SPRITES).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Compute current sprite. Idle loop (blink, look) always wins over the resting sprite,
  // so even while typing the mascot still blinks and glances around.
  let spriteUrl: string;
  if (mascotState === "thinking") spriteUrl = MASCOT_SPRITES.thinking;
  else if (mascotState === "happy") spriteUrl = MASCOT_SPRITES.mindblown_hype;
  else if (mascotState === "annoyed") spriteUrl = MASCOT_SPRITES.annoyed;
  else if (clickPop) spriteUrl = MASCOT_SPRITES.mindblown_hype;
  else if (idleMode === "nap") spriteUrl = MASCOT_SPRITES.idle_nap;
  else if (idleMode === "bored") spriteUrl = MASCOT_SPRITES.idle_bored;
  else if (idleMode === "blink") spriteUrl = MASCOT_SPRITES.blinking;
  else if (idleMode === "look-left") spriteUrl = MASCOT_SPRITES.look_left;
  else if (idleMode === "look-right") spriteUrl = MASCOT_SPRITES.look_right;
  else if (idleMode === "look-down") spriteUrl = MASCOT_SPRITES.look_down;
  else if (isTyping) spriteUrl = MASCOT_SPRITES.look_down;
  else spriteUrl = MASCOT_SPRITES.idle_neutral;

  // Fire pop animation on reactive state changes
  const prevMascotState = useRef<MascotState>(mascotState);
  useEffect(() => {
    const prev = prevMascotState.current;
    prevMascotState.current = mascotState;
    if (prev === mascotState) return;
    if (mascotState === "thinking" || mascotState === "happy" || mascotState === "annoyed") {
      setPopToken((n) => n + 1);
    }
  }, [mascotState]);

  useEffect(() => {
    if (clickPop) setPopToken((n) => n + 1);
  }, [clickPop]);

  const prevIdleMode = useRef<IdleMode>(idleMode);
  useEffect(() => {
    if (prevIdleMode.current === "nap" && idleMode !== "nap") {
      setPopToken((n) => n + 1);
    }
    prevIdleMode.current = idleMode;
  }, [idleMode]);

  // Drive the pop class for POP_ANIM_MS when popToken ticks
  useEffect(() => {
    if (popToken === 0) return;
    setPopping(true);
    const handle = window.setTimeout(() => setPopping(false), POP_ANIM_MS);
    return () => window.clearTimeout(handle);
  }, [popToken]);

  // Single-action idle orchestrator — one blink OR one look at a time
  useEffect(() => {
    if (idleMode === "nap") return;
    if (mascotState !== "idle") return;

    let cancelled = false;
    let timer: number | null = null;

    const restingMode = (): IdleMode => {
      const idleFor = Date.now() - lastActivity.current;
      if (idleFor > NAP_MS) return "nap";
      if (idleFor > BORED_MS) return "bored";
      return "neutral";
    };

    const runSequence = (
      steps: Array<[IdleMode, number]>,
      onDone: () => void,
    ) => {
      let i = 0;
      const playNext = () => {
        if (cancelled) return;
        if (i >= steps.length) {
          setIdleMode((m) => (m === "nap" ? m : restingMode()));
          onDone();
          return;
        }
        const [mode, ms] = steps[i++];
        setIdleMode((current) => (current === "nap" ? current : mode));
        timer = window.setTimeout(playNext, ms);
      };
      playNext();
    };

    const scheduleNext = () => {
      if (cancelled) return;
      const wait = BETWEEN_ACTIONS_MIN_MS + Math.random() * BETWEEN_ACTIONS_RANGE_MS;
      timer = window.setTimeout(() => {
        if (cancelled) return;
        const doLook = Math.random() < LOOK_PROBABILITY;
        if (doLook) {
          const directions: IdleMode[] = ["look-left", "look-right", "look-down"];
          const pick = directions[Math.floor(Math.random() * directions.length)];
          if (pick === "look-down") {
            // Full room scan: right → left → down → blink → neutral
            runSequence(
              [
                ["look-right", 900],
                ["look-left", 900],
                ["look-down", 1100],
                ["blink", BLINK_DURATION_MS],
              ],
              scheduleNext,
            );
          } else {
            const dur = LOOK_DURATION_MIN_MS + Math.random() * LOOK_DURATION_RANGE_MS;
            runSequence([[pick, dur]], scheduleNext);
          }
        } else {
          runSequence([["blink", BLINK_DURATION_MS]], scheduleNext);
        }
      }, wait);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      if (timer != null) window.clearTimeout(timer);
    };
  }, [idleMode === "nap", isTyping, mascotState]);

  // Bored → nap progression
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (mascotState !== "idle") return;
      if (isTyping) return;
      const idleFor = Date.now() - lastActivity.current;
      if (idleFor > NAP_MS) {
        setIdleMode((mode) => (mode !== "nap" ? "nap" : mode));
      } else if (idleFor > BORED_MS) {
        setIdleMode((mode) => {
          if (mode === "neutral" || mode === "blink" || mode === "look-left" || mode === "look-right" || mode === "look-down") {
            return "bored";
          }
          return mode;
        });
      }
    }, 2000);
    return () => window.clearInterval(interval);
  }, [mascotState, isTyping]);

  const bump = useCallback(() => {
    lastActivity.current = Date.now();
    setIdleMode((mode) => (mode === "nap" || mode === "bored" ? "neutral" : mode));
  }, []);

  const notifyActivity = useCallback(() => {
    bump();
  }, [bump]);

  const notifyTyping = useCallback(
    (typing: boolean) => {
      setIsTyping(typing);
      if (typing) bump();
    },
    [bump],
  );

  const popClick = useCallback(() => {
    bump();
    setClickPop(true);
    window.setTimeout(() => setClickPop(false), CLICK_POP_MS);
  }, [bump]);

  return {
    spriteUrl,
    popToken,
    popping,
    notifyActivity,
    notifyTyping,
    popClick,
  };
}
