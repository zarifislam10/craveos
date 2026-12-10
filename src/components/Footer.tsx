import { useState } from "react";

type DocKey = "privacy" | "terms" | null;

const COPY = {
  privacy: {
    title: "CRAVEOS PRIVACY NOTICE // 2035",
    body: [
      "CraveOS reads anonymized biometric telemetry — heart rate class, time-of-day bucket, and local branch surge — to recommend a meal. It does NOT upload raw video, DNA, or location history.",
      "Your Flavor Profile (diets, allergies, home palate, spice level) stays on-device in localStorage unless you tap 'Send Profile to CraveBot'. Payloads sent to the Gemini kitchen model are stripped of PII and auto-expire in 72 hours.",
      "Neutral Mode disables mood-color shifting, surge pricing, and stress-state upselling. Use it any time. 'See What Influences Me' lists every active nudge in plain text.",
      "To delete everything, tap Reset Data on the Flavor Profile. All CraveOS state clears from this device immediately.",
    ],
  },
  terms: {
    title: "CRAVEOS TERMS OF SERVICE // 2035",
    body: [
      "CraveOS operates 37,142 locations across 104 countries. Menu availability, surge amount, and branch sync depend on live kitchen capacity. All pricing is estimated at order time — the receipt is authoritative.",
      "CraveBot is an entertainment interface, not a dietitian. Always verify allergy and halal / kosher claims with the branch window before ordering if the stakes are high.",
      "Neutral Mode may raise estimated wait times by 15–40 seconds because it bypasses surge routing.",
      "You retain the right to refuse any recommended combo. The 'Why Picked' popover must always be readable from the main pane.",
    ],
  },
} as const;

export function Footer() {
  const [open, setOpen] = useState<DocKey>(null);
  return (
    <>
      <footer className="site-footer">
        <span>CRAVEOS 2035 · 37,142 KITCHENS</span>
        <span className="footer-links">
          <button onClick={() => setOpen("privacy")}>PRIVACY</button>
          <span aria-hidden="true">|</span>
          <button onClick={() => setOpen("terms")}>TERMS</button>
        </span>
      </footer>
      {open && (
        <div className="modal-scrim" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <div className="lore-card" onClick={(event) => event.stopPropagation()}>
            <button className="lore-close" onClick={() => setOpen(null)} aria-label="Close">
              ×
            </button>
            <h2>{COPY[open].title}</h2>
            {COPY[open].body.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
            <button className="orange-cta" onClick={() => setOpen(null)}>
              Got it <span>✓</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
