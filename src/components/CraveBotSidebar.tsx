import { FormEvent, useLayoutEffect, useRef, useState } from "react";
import type { Branch } from "../types";

export type MascotMood = "idle" | "thinking" | "happy" | "unimpressed";
export type ChatMessage = { id: number; role: "user" | "bot"; text: string };

type Props = {
  branches: Branch[];
  branch: Branch;
  messages: ChatMessage[];
  mood: MascotMood;
  mobileOpen: boolean;
  onBranchChange: (branch: Branch) => void;
  onCloseMobile: () => void;
  onSend: (message: string) => void;
};

function MascotDisplay({ mood }: { mood: MascotMood }) {
  return (
    <div className={`mascot-display mood-${mood}`}>
      <div className="mascot-state">{mood}</div>
      <img src="/assets/cravebot.png" alt={`CraveBot is ${mood}`} />
      {mood === "thinking" && <div className="thought-dots">•••</div>}
      {mood === "unimpressed" && <div className="flat-mouth" />}
    </div>
  );
}

const prompts = ["$8 & study stress", "2 AM & broke", "Spicy under $10"];

export function CraveBotSidebar(props: Props) {
  const [input, setInput] = useState("");
  const feedRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const feed = feedRef.current;
    if (feed) feed.scrollTop = feed.scrollHeight;
  }, [props.messages, props.mobileOpen]);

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
      <MascotDisplay mood={props.mood} />
      <div className="chat-feed" ref={feedRef}>
        {props.messages.map((message) => (
          <div className={`message-row ${message.role}`} key={message.id}>
            {message.role === "bot" && <img src="/assets/cravebot.png" alt="" />}
            <div className="message-bubble">{message.text}</div>
          </div>
        ))}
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
}
