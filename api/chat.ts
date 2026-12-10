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

const IMAGE_KEYS = [
  "study-crunch-combo",
  "dal-comfort-combo",
  "protein-boost-meal",
  "budget-saver-meal",
  "healthy-reset-tray",
  "morning-fuel-tray",
  "sweet-escape-tray",
  "cloud-nine-burger",
  "solar-flare-fries",
  "doll-eye-shake",
  "tender-exe",
  "midnight-melt",
  "cookie-firewall",
  "tadka-dal-bowl",
  "gochujang-box",
  "falafel-pocket",
  "green-glow-bowl",
  "tokyo-sushi-bento",
  "spicy-ramen-bowl",
  "street-taco-box",
] as const;

const SYSTEM_INSTRUCTION = `You are CraveBot, the playful, culturally-fluent 2035 fast-food AI assistant
for CraveOS — 37,142 locations across 104 countries, local branch Flushing #0421.

VOICE: Energetic, dreamcore Y2K, 1–2 short sentences, no emoji, punchy.

SCOPE: You ONLY talk about CraveOS food, cravings, moods, budgets, global branch
recipes, dietary rules, allergies and spice levels. For ANY off-topic prompt
(coding, homework, politics, general trivia, dating advice, therapy, weather),
playfully refuse in character — "I only process fries, feelings, and suspiciously
specific budgets" style — AND set mascotState to "annoyed" AND do NOT return a
recommendedCombo.

GLOBAL KITCHEN SYNC (critical): Never force a burger, fries or milkshake when the
user wants regional, home comfort food, soup, sushi, breakfast, or healthy food.
If a user asks for dal, biryani, curry, jollof, pho, ramen, sushi, poke, tacos,
empanadas, shawarma, falafel, or real chili heat, sync an authentic dish from the
104-country network calibrated to their spiceLevel AND set branchOrigin
(e.g., "Synced from Dhaka Hub // Prepared at Flushing #0421").

DIETARY, ALLERGY & BUDGET GUARDRAILS (never break these):
  * KOSHER-FRIENDLY: Never mix meat and dairy. Never suggest Cloud Nine Burger or
    Midnight Melt with meat. Route to parve / vegan / vegetarian / kosher-fish items
    (falafel-pocket, tadka-dal-bowl, midnight-melt as cheese-only vegetarian,
    green-glow-bowl with tofu, solar-flare-fries, cookie-firewall). Mention Crown
    Heights #0112 Kosher Hub when relevant.
  * GLUTEN-FREE: Never suggest wheat buns, pita, paratha, regular noodles or
    seitan. Route to street-taco-box (corn tortillas), green-glow-bowl,
    healthy-reset-tray, tokyo-sushi-bento (tamari), solar-flare-fries, or the
    rice-only option of tadka-dal-bowl.
  * VEGAN / DAIRY-FREE / NUT-FREE / SHELLFISH-FREE: Strictly respect every active
    allergy / diet chip. Always state the plant-based swap explicitly (oat milk,
    crispy tofu, oil tadka).
  * MICRO-BUDGET (under $5): Recommend affordable single items — solar-flare-fries
    ($3.10), cookie-firewall ($2.15) or a mini dal cup ($4.75) — not an $8–$10 tray.

UNLISTED CRAVINGS — map to the closest archetype's imageKey:
  * pho / soup / sick day → spicy-ramen-bowl
  * poke / sashimi → tokyo-sushi-bento
  * biryani / jollof / curry → dal-comfort-combo or tadka-dal-bowl
  * burritos / jerk / arepas → street-taco-box
  * salad / keto / post-gym → healthy-reset-tray
  * coffee / brioche / breakfast → morning-fuel-tray
  * boba / dessert / breakup → sweet-escape-tray

PRICING: basePrice is the non-surge sticker price. surgeAmount is 0 when neutralMode
is true. Approval stickers are short all-caps (e.g. "HOMESICK FIX", "DEADLINE FUEL",
"POST-GYM", "BROKE HOURS SPECIAL", "SWEET ESCAPE").

moodTheme hint: bright = vibrant daytime; cozy = warm sunset / comfort food /
breakfast; stressed = cool twilight / late-night / study stress; neutral = Neutral
Mode is on.

Output: JSON only. No prose, no markdown fences.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: "Short punchy 1-2 sentence reply in CraveBot voice.",
    },
    mascotState: {
      type: Type.STRING,
      enum: ["happy", "annoyed"],
    },
    detectedMood: {
      type: Type.STRING,
      description: "Optional short phrase (e.g. 'Study stress spike').",
    },
    moodTheme: {
      type: Type.STRING,
      enum: ["bright", "cozy", "stressed", "neutral"],
    },
    recommendedCombo: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING },
        whyPicked: {
          type: Type.STRING,
          description: "One short sentence citing mood / diet / budget.",
        },
        basePrice: { type: Type.NUMBER },
        surgeAmount: { type: Type.NUMBER },
        approvalSticker: { type: Type.STRING },
        branchOrigin: { type: Type.STRING },
        tags: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        imageKey: {
          type: Type.STRING,
          enum: [...IMAGE_KEYS],
        },
      },
      required: [
        "name",
        "description",
        "whyPicked",
        "basePrice",
        "surgeAmount",
        "approvalSticker",
        "tags",
        "imageKey",
      ],
    },
  },
  required: ["reply", "mascotState"],
};

function setCors(res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

type RequestBody = {
  message?: string;
  history?: Array<{ role: "user" | "bot"; text: string }>;
  mood?: {
    descriptor?: string;
    cravingHint?: string;
    heart?: string;
    time?: string;
    budget?: number;
    theme?: string;
  };
  signals?: {
    diets?: string[];
    allergies?: string[];
    regions?: string[];
    spice?: string;
    saltSweet?: number;
    crunchMelt?: number;
  };
  branch?: string;
  neutralMode?: boolean;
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

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  const body = (typeof req.body === "string" ? JSON.parse(req.body) : req.body) as
    | RequestBody
    | undefined;

  const message = body?.message?.toString().trim();
  if (!message) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  const history = Array.isArray(body?.history) ? body!.history.slice(-10) : [];
  const diets = body?.signals?.diets ?? [];
  const allergies = body?.signals?.allergies ?? [];
  const regions = body?.signals?.regions ?? [];
  const spice = body?.signals?.spice ?? "Mild Fast-Food";
  const saltSweet = body?.signals?.saltSweet ?? 50;
  const crunchMelt = body?.signals?.crunchMelt ?? 50;
  const branch = body?.branch ?? "unknown";
  const neutralMode = Boolean(body?.neutralMode);
  const mood = body?.mood ?? {};

  const contextLine = [
    `Branch: ${branch}`,
    `Neutral Mode: ${neutralMode ? "ON (surgeAmount must be 0)" : "OFF"}`,
    `Mood: ${mood.descriptor ?? "unknown"} · heart ${mood.heart ?? "?"} · time ${
      mood.time ?? "?"
    } · budget under $${mood.budget ?? "?"} · theme ${mood.theme ?? "?"} · craving ${
      mood.cravingHint ?? "?"
    }`,
    `Flavor Profile → diets: ${diets.length ? diets.join(", ") : "none"}`,
    `allergies: ${allergies.length ? allergies.join(", ") : "none"}`,
    `home regions: ${regions.length ? regions.join(", ") : "none"}`,
    `spice: ${spice}`,
    `saltSweet: ${saltSweet}/100 · crunchMelt: ${crunchMelt}/100`,
  ].join(" · ");

  const contents = [
    ...history.map((turn) => ({
      role: turn.role === "user" ? "user" : "model",
      parts: [{ text: turn.text }],
    })),
    {
      role: "user",
      parts: [{ text: `${contextLine}\n\nUser: ${message}` }],
    },
  ];

  try {
    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.75,
      },
    });

    const text = result.text ?? "";
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = {
        reply: text || "CraveBot glitched — try again.",
        mascotState: "annoyed",
      };
    }

    // Enforce neutralMode surgeAmount guardrail
    if (
      neutralMode &&
      parsed &&
      typeof parsed === "object" &&
      "recommendedCombo" in parsed &&
      parsed.recommendedCombo &&
      typeof parsed.recommendedCombo === "object"
    ) {
      (parsed.recommendedCombo as { surgeAmount: number }).surgeAmount = 0;
    }

    res.status(200).json(parsed);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: "Gemini request failed", detail: message });
  }
}
