import { useEffect, useImperativeHandle, useRef, useState, type FormEvent, forwardRef } from "react";
import { MASCOT_FALLBACK } from "../hooks/useMascotLife";
import type { Branch } from "../types";

export type ChatMessage = { id: number; role: "user" | "bot"; text: string };

export type CraveBotHandle = {
  focusInput: () => void;
  prefill: (text: string) => void;
};

type Props = {
  branches: Branch[];
  branch: Branch;
  messages: ChatMessage[];
  mobileOpen: boolean;
  minimized: boolean;
  spriteUrl: string;
  popping: boolean;
  onMascotClick: () => void;
  onInputTyping: (typing: boolean) => void;
  onActivity: () => void;
  onBranchChange: (branch: Branch) => void;
  onCloseMobile: () => void;
  onMinimize: () => void;
  onSend: (message: string) => void;
};

function spriteModifier(spriteUrl: string): string {
  const filename = spriteUrl.split("/").pop() ?? "";
  const stem = filename.replace(/\.png$/, "");
  return stem;
}

function MascotDisplay({
  spriteUrl,
  popping,
  onClick,
}: {
  spriteUrl: string;
  popping: boolean;
  onClick: () => void;
}) {
  const mod = spriteModifier(spriteUrl);
  return (
    <div
      className={`mascot-display ${popping ? "pop" : ""} sprite-${mod}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onClick();
      }}
      aria-label="CraveBot — tap for a reaction"
    >
      <img
        src={spriteUrl}
        alt="CraveBot"
        draggable={false}
        onError={(event) => {
          const img = event.currentTarget;
          if (img.dataset.fallbackApplied === "1") return;
          img.dataset.fallbackApplied = "1";
          img.src = MASCOT_FALLBACK;
        }}
      />
      {mod === "thinking" && (
        <div className="thought-dots" aria-label="CraveBot is thinking">
          <span />
          <span />
          <span />
        </div>
      )}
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
  }, [props.messages, props.mobileOpen]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onActivity();
    props.onSend(input);
    setInput("");
  };

  return (
    <aside
      className={`chat-sidebar ${props.mobileOpen ? "mobile-open" : ""} ${
        props.minimized ? "minimized" : ""
      }`}
      aria-hidden={props.minimized}
    >
      <div className="checker-strip" />
      <div className="chat-header">
        <strong>CRAVEBOT</strong>
        <span>
          <i className="online-dot" /> ONLINE
        </span>
        <button
          className="chat-minimize-btn"
          onClick={props.onMinimize}
          aria-label="Minimize chat"
          title="Minimize chat"
        >
          −
        </button>
        <button
          className="chat-close-btn"
          onClick={props.onCloseMobile}
          aria-label="Close chat"
        >
          ×
        </button>
      </div>
      <MascotDisplay
        spriteUrl={props.spriteUrl}
        popping={props.popping}
        onClick={props.onMascotClick}
      />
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
            <button
              onClick={() => {
                props.onActivity();
                props.onSend(prompt);
              }}
              key={prompt}
            >
              {prompt}
            </button>
          ))}
        </div>
        <form className="chat-input" onSubmit={submit}>
          <input
            ref={inputRef}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              props.onActivity();
            }}
            onFocus={() => props.onInputTyping(true)}
            onBlur={() => props.onInputTyping(false)}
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
