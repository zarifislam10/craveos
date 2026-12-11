import { useEffect, useImperativeHandle, useRef, useState, type FormEvent, forwardRef } from "react";
import type { Branch, MascotState } from "../types";

export type ChatMessage = { id: number; role: "user" | "bot"; text: string };

export type CraveBotHandle = {
  focusInput: () => void;
  prefill: (text: string) => void;
};

type Props = {
  branches: Branch[];
  branch: Branch;
  messages: ChatMessage[];
  mascotState: MascotState;
  mobileOpen: boolean;
  onBranchChange: (branch: Branch) => void;
  onCloseMobile: () => void;
  onSend: (message: string) => void;
};

const MASCOT_FALLBACK = "./assets/cravebot.png";
const mascotSources: Record<MascotState, string> = {
  idle: "./images/mascot/idle.png",
  thinking: "./images/mascot/thinking.png",
  happy: "./images/mascot/happy.png",
  annoyed: "./images/mascot/annoyed.png",
};

function MascotDisplay({ state }: { state: MascotState }) {
  return (
    <div className={`mascot-display mood-${state}`}>
      <img
        key={state}
        src={mascotSources[state]}
        alt={`CraveBot is ${state}`}
        onError={(event) => {
          const img = event.currentTarget;
          if (img.dataset.fallbackApplied === "1") return;
          img.dataset.fallbackApplied = "1";
          img.src = MASCOT_FALLBACK;
        }}
      />
      {state === "thinking" && <div className="thought-dots">•••</div>}
      {state === "annoyed" && <div className="flat-mouth" />}
    </div>
  );
}

const prompts = ["$8 & study stress", "2 AM & broke", "Spicy under $10", "Sync dal to Flushing"];

export const CraveBotSidebar = forwardRef<CraveBotHandle, Props>(function CraveBotSidebar(
  props,
  ref,
) {
  const [input, setInput] = useState("");
  const feedRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    focusInput: () => inputRef.current?.focus(),
    prefill: (text: string) => {
      setInput(text);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    },
  }));

  useEffect(() => {
    const feed = feedRef.current;
    if (!feed) return;
    feed.scrollTo({ top: feed.scrollHeight, behavior: "smooth" });
  }, [props.messages, props.mobileOpen, props.mascotState]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSend(input);
    setInput("");
  };

  return (
    <aside className={`chat-sidebar ${props.mobileOpen ? "mobile-open" : ""}`}>
      <div className="checker-strip" />
      <div className="chat-header">
        <strong>CRAVEBOT</strong>
        <span>
          <i className="online-dot" /> ONLINE
        </span>
        <button onClick={props.onCloseMobile} aria-label="Close chat">
          ×
        </button>
      </div>
      <MascotDisplay state={props.mascotState} />
      <div
        className="chat-feed"
        ref={feedRef}
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0px, black 48px, black 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0px, black 48px, black 100%)",
        }}
      >
        <div className="chat-feed-inner">
          {props.messages.map((message) => (
            <div className={`message-row ${message.role}`} key={message.id}>
              {message.role === "bot" && (
                <img
                  src={MASCOT_FALLBACK}
                  alt=""
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              )}
              <div className="message-bubble">{message.text}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="chat-controls">
        <div className="prompt-chips">
          {prompts.map((prompt) => (
            <button onClick={() => props.onSend(prompt)} key={prompt}>
              {prompt}
            </button>
          ))}
        </div>
        <form className="chat-input" onSubmit={submit}>
          <input
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask CraveBot anything..."
          />
          <button aria-label="Send message" type="submit">
            ➜
          </button>
        </form>
      </div>
      <footer className="sidebar-footer">
        <span>CRAVEOS • 37,142 LOCATIONS IN 104 COUNTRIES</span>
        <label>
          <span className="sr-only">Branch</span>
          <select
            value={props.branch.code}
            onChange={(event) =>
              props.onBranchChange(
                props.branches.find((branch) => branch.code === event.target.value) ?? props.branch,
              )
            }
          >
            {props.branches.map((branch) => (
              <option value={branch.code} key={branch.code}>
                {branch.name}
              </option>
            ))}
          </select>
        </label>
      </footer>
    </aside>
  );
});
