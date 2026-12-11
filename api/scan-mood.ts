import { GoogleGenAI, Type } from "@google/genai";

type VercelRequest = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
};

type VercelResponse = {
  status(code: number): VercelResponse;
  json(body: unknown): VercelResponse;
  send(body: unknown): VercelResponse;
  setHeader(name: string, value: string): void;
  end(): VercelResponse;
};

const SYSTEM_INSTRUCTION = `You are CraveBot's biometric mood classifier for CraveOS 2035.

INPUT: One selfie-style photo of a person's face, plus the user's optional
self-reported vibe / time-of-day / budget picks and their Flavor Profile.

JOB: Return a single compact mood reading in strict JSON. No prose.

Rules:
  - heart is one of: "calm" | "focused" | "stress" | "exhausted".
    Heavy eye bags, droopy lids, pallor → "exhausted".
    Furrowed brow, tight jaw, tension → "stress".
    Relaxed smile, soft eyes → "calm".
    Alert eyes, forward posture → "focused".
    If face is ambiguous, defer to the user's self-reported vibe.
  - time is one of: "morning" | "midday" | "latenight".
    Respect what the user picked unless the face + lighting clearly says otherwise.
  - theme is the sky palette: "bright" (calm/midday), "cozy" (exhausted/morning/warm),
    "stressed" (stress/latenight), "neutral" (fallback).
  - descriptor: short all-caps-ish phrase like "Study stress spike" or
    "Calm but hungry" or "Exhausted / sick day".
  - cravingHint: one short phrase like "Something warm and gentle" or
    "Comfort carbs + protein".

Do NOT describe the person's appearance, identity, race, or gender. Only
return the mood fields.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    descriptor: { type: Type.STRING },
    cravingHint: { type: Type.STRING },
    heart: { type: Type.STRING, enum: ["calm", "focused", "stress", "exhausted"] },
    time: { type: Type.STRING, enum: ["morning", "midday", "latenight"] },
    theme: { type: Type.STRING, enum: ["bright", "cozy", "stressed", "neutral"] },
  },
  required: ["descriptor", "cravingHint", "heart", "time", "theme"],
};

function setCors(res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

type RequestBody = {
  image?: string; // base64 (no data URL prefix)
  picks?: {
    heart?: string;
    time?: string;
    budget?: number;
  };
  signals?: {
    diets?: string[];
    allergies?: string[];
    regions?: string[];
    spice?: string;
  };
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCors(res);

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "GEMINI_API_KEY not configured" });
    return;
  }

  const model = process.env.GEMINI_VISION_MODEL || "gemini-2.5-flash";

  const body = (typeof req.body === "string" ? JSON.parse(req.body) : req.body) as
    | RequestBody
    | undefined;

  const image = body?.image;
  if (!image) {
    res.status(400).json({ error: "image is required" });
    return;
  }

  const picks = body?.picks ?? {};
  const signals = body?.signals ?? {};
  const contextLine = [
    `Self-reported vibe: ${picks.heart ?? "unspecified"}`,
    `Self-reported time: ${picks.time ?? "unspecified"}`,
    `Budget under: $${picks.budget ?? "unspecified"}`,
    `Diets: ${(signals.diets ?? []).join(", ") || "none"}`,
    `Allergies: ${(signals.allergies ?? []).join(", ") || "none"}`,
    `Home regions: ${(signals.regions ?? []).join(", ") || "none"}`,
    `Spice: ${signals.spice ?? "unspecified"}`,
  ].join(" · ");

  try {
    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            { text: `${contextLine}\n\nClassify this face into a mood reading.` },
            { inlineData: { mimeType: "image/jpeg", data: image } },
          ],
        },
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.4,
      },
    });

    const text = result.text ?? "";
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = {
        descriptor: "Functional but hungry",
        cravingHint: "Something warm",
        heart: picks.heart ?? "focused",
        time: picks.time ?? "midday",
        theme: "bright",
      };
    }
    res.status(200).json(parsed);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: "Gemini vision failed", detail: message });
  }
}
