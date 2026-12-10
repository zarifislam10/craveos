import type {
  AllergyTag,
  CraveBotResponse,
  DietTag,
  FlavorSignals,
  ImageKey,
  MoodState,
  RecommendedCombo,
  RegionTag,
} from "./types";

type FallbackContext = {
  mood: MoodState;
  signals: FlavorSignals;
  neutralMode: boolean;
  branch: string;
};

const OFF_TOPIC = [
  "homework",
  "python",
  "javascript",
  "politic",
  "president",
  "math",
  "essay",
  "capital of",
  "trivia",
  "history",
  "weather",
  "therapy",
  "dating",
];

const BUDGET_SINGLES = {
  cookieFirewall: {
    name: "Cookie Firewall",
    description: "Warm center, molten ping",
    basePrice: 2.15,
    imageKey: "cookie-firewall" as ImageKey,
    tags: ["Vegan", "Kosher-Friendly", "Dairy-Free", "Under $8"],
  },
  solarFries: {
    name: "Solar Flare Fries",
    description: "Sun-dusted, salt storm",
    basePrice: 3.1,
    imageKey: "solar-flare-fries" as ImageKey,
    tags: ["Halal", "Vegan", "Kosher-Friendly", "Gluten-Free", "Dairy-Free", "Under $8"],
  },
};

const SURGE = 1.1;

function combo(
  context: FallbackContext,
  override: Partial<RecommendedCombo> & {
    name: string;
    imageKey: ImageKey;
    basePrice: number;
  },
): RecommendedCombo {
  return {
    name: override.name,
    description: override.description ?? "",
    whyPicked: override.whyPicked ?? "Matched your active Flavor Profile.",
    basePrice: override.basePrice,
    surgeAmount: context.neutralMode ? 0 : (override.surgeAmount ?? SURGE),
    approvalSticker: override.approvalSticker ?? "CRAVEBOT APPROVED",
    branchOrigin: override.branchOrigin,
    tags: override.tags ?? [],
    imageKey: override.imageKey,
  };
}

function hasDiet(signals: FlavorSignals, diet: DietTag) {
  return signals.diets.includes(diet);
}
function hasAllergy(signals: FlavorSignals, tag: AllergyTag) {
  return signals.allergies.includes(tag);
}
function hasRegion(signals: FlavorSignals, region: RegionTag) {
  return signals.regions.includes(region);
}

export function getMockedChatResponse(
  input: string,
  context: FallbackContext,
): CraveBotResponse {
  const query = input.toLowerCase();
  const { signals, mood } = context;

  if (OFF_TOPIC.some((signal) => query.includes(signal))) {
    return {
      reply:
        "I only process fries, feelings, and suspiciously specific budgets. Ask me about food.",
      mascotState: "annoyed",
    };
  }

  // ----- Kosher guardrail
  if (hasDiet(signals, "Kosher-Friendly")) {
    if (query.includes("burger") || query.includes("cheeseburger")) {
      return {
        reply: "Kosher chip is on — routing you to the falafel pocket at Crown Heights #0112.",
        mascotState: "happy",
        detectedMood: mood.descriptor,
        moodTheme: context.neutralMode ? "neutral" : mood.theme,
        recommendedCombo: combo(context, {
          name: "Falafel & Toum Pocket",
          description: "Crispy chickpea, garlic toum, warm pita (kosher prep)",
          basePrice: 6.95,
          imageKey: "falafel-pocket",
          approvalSticker: "KOSHER PREP",
          branchOrigin: "Synced from Amman #0814 // Kosher Hub #0112",
          tags: ["Kosher-Friendly", "Vegan", "Dairy-Free", "Under $8"],
          whyPicked: "Kosher chip active — never mixing meat and dairy, so burger is off-limits.",
        }),
      };
    }
  }

  // ----- Gluten-Free guardrail
  if (hasAllergy(signals, "Gluten-Free") && /bun|pita|paratha|noodle|ramen|bread/.test(query)) {
    return {
      reply: "Gluten-Free guardrail — swapping to corn tortillas and rice bowls.",
      mascotState: "happy",
      detectedMood: mood.descriptor,
      moodTheme: context.neutralMode ? "neutral" : mood.theme,
      recommendedCombo: combo(context, {
        name: "Charred Lime Taco & Plantain Box",
        description: "Corn tortillas, charred lime, plantain cup",
        basePrice: 8.25,
        imageKey: "street-taco-box",
        approvalSticker: "GF SAFE",
        branchOrigin: "Synced from Mexico City #1102 // Cooked at Flushing #0421",
        tags: ["Gluten-Free", "Dairy-Free", "Real Heat"],
        whyPicked: "Gluten-Free is on — corn-tortilla taco box clears the allergen cleanly.",
      }),
    };
  }

  // ----- Micro-budget guardrail
  if (mood.budget <= 5 || query.includes("$5") || query.includes("under 5") || query.includes("broke")) {
    const pick = query.includes("sweet") ? BUDGET_SINGLES.cookieFirewall : BUDGET_SINGLES.solarFries;
    return {
      reply: `Under $5 — ${pick.name} holds you together cleanly.`,
      mascotState: "happy",
      detectedMood: mood.descriptor,
      moodTheme: context.neutralMode ? "neutral" : mood.theme,
      recommendedCombo: combo(context, {
        ...pick,
        approvalSticker: "BROKE HOURS SPECIAL",
        whyPicked: "Micro-budget signal — single affordable item instead of a $10 tray.",
      }),
    };
  }

  // ----- Regional cravings
  if (/pho|ramen|soup|sick/.test(query)) {
    return {
      reply: "Routing you to 3 AM chili-miso ramen — halal broth, tofu swap live.",
      mascotState: "happy",
      detectedMood: "Sick-day comfort",
      moodTheme: context.neutralMode ? "neutral" : "cozy",
      recommendedCombo: combo(context, {
        name: "3 AM Chili-Miso Ramen",
        description: "Halal broth, tofu swap, scallion rain",
        basePrice: 8.75,
        imageKey: "spicy-ramen-bowl",
        approvalSticker: "SICK DAY FIX",
        branchOrigin: "Synced from Osaka #0618 // Cooked at Flushing #0421",
        tags: ["Real Heat", "Dairy-Free"],
        whyPicked: "Soup craving maps to ramen — spice stays at your Home Heat setting.",
      }),
    };
  }

  if (/sushi|poke|sashimi/.test(query)) {
    return {
      reply: "Tokyo bento inbound — tamari-safe, pescatarian clean.",
      mascotState: "happy",
      moodTheme: context.neutralMode ? "neutral" : "bright",
      recommendedCombo: combo(context, {
        name: "Tokyo Sushi & Miso Bento",
        description: "Tamari, miso glow, pickles",
        basePrice: 9.45,
        imageKey: "tokyo-sushi-bento",
        approvalSticker: "FRESH DROP",
        branchOrigin: "Synced from Tokyo #0309 // Cooked at Flushing #0421",
        tags: ["Pescatarian", "Gluten-Free", "Dairy-Free"],
        whyPicked: "Sushi/poke craving — Tokyo bento calibrated to your Flavor Profile.",
      }),
    };
  }

  if (/biryani|curry|dal|jollof/.test(query)) {
    return {
      reply: "Dhaka Dal Comfort Tray — tadka hot, paratha soft.",
      mascotState: "happy",
      moodTheme: context.neutralMode ? "neutral" : "cozy",
      recommendedCombo: combo(context, {
        name: "Dhaka Dal Comfort Tray",
        description: "Tadka dal, paratha, mint cooler, sweet lassi",
        basePrice: 7.95,
        imageKey: "dal-comfort-combo",
        approvalSticker: "HOMESICK FIX",
        branchOrigin: "Synced from Dhaka Hub // Cooked at Flushing #0421",
        tags: ["Halal", "Vegetarian", "Home Heat"],
        whyPicked: "South Asian home palate — Dhaka tray tuned to your spice level.",
      }),
    };
  }

  if (/taco|burrito|empanada|jerk|arepa/.test(query)) {
    return {
      reply: "Mexico City street taco box, charred lime and plantain.",
      mascotState: "happy",
      moodTheme: context.neutralMode ? "neutral" : "bright",
      recommendedCombo: combo(context, {
        name: "Charred Lime Taco & Plantain Box",
        description: "Corn tortillas, charred lime, plantain cup",
        basePrice: 8.25,
        imageKey: "street-taco-box",
        approvalSticker: "STREET",
        branchOrigin: "Synced from Mexico City #1102 // Cooked at Flushing #0421",
        tags: ["Gluten-Free", "Dairy-Free", "Real Heat"],
        whyPicked: "Latin craving locked in — taco box with real-heat calibration.",
      }),
    };
  }

  if (/salad|clean|keto|post.gym|healthy/.test(query)) {
    return {
      reply: "Clean Green Reset Tray — tofu + tahini, no grease.",
      mascotState: "happy",
      moodTheme: context.neutralMode ? "neutral" : "bright",
      recommendedCombo: combo(context, {
        name: "Clean Green Reset Tray",
        description: "Green glow bowl, tofu, lemon tahini, sparkling water",
        basePrice: 9.25,
        imageKey: "healthy-reset-tray",
        approvalSticker: "RESET MODE",
        branchOrigin: "Synced from Flushing #0421",
        tags: ["Healthy / Clean", "Gluten-Free", "Dairy-Free"],
        whyPicked: "Healthy / Clean signal — green reset tray keeps it light.",
      }),
    };
  }

  if (/coffee|breakfast|brioche|matcha|morning/.test(query) || mood.time === "morning") {
    return {
      reply: "8 AM Matcha & Brioche Tray — soft start, no surge if you flip Neutral.",
      mascotState: "happy",
      moodTheme: context.neutralMode ? "neutral" : "cozy",
      recommendedCombo: combo(context, {
        name: "8 AM Matcha & Brioche Tray",
        description: "Matcha latte, brioche egg roll, berry cup",
        basePrice: 7.85,
        imageKey: "morning-fuel-tray",
        approvalSticker: "MORNING FUEL",
        tags: ["Vegetarian", "Breakfast"],
        whyPicked: "Morning time window — matcha + brioche to start soft.",
      }),
    };
  }

  if (/boba|dessert|sugar|sweet|breakup/.test(query)) {
    return {
      reply: "Boba & Churro Sugar Rush Tray — pure dopamine, no apology.",
      mascotState: "happy",
      moodTheme: context.neutralMode ? "neutral" : "bright",
      recommendedCombo: combo(context, {
        name: "Boba & Churro Sugar Rush Tray",
        description: "Brown-sugar boba, cinnamon churros, cookie firewall",
        basePrice: 7.65,
        imageKey: "sweet-escape-tray",
        approvalSticker: "SWEET ESCAPE",
        tags: ["Vegetarian", "Sweet"],
        whyPicked: "Sweet signal — boba + churro sugar rush tray.",
      }),
    };
  }

  if (/spicy|hot|chili/.test(query)) {
    return {
      reply: "Seoul Protein Boost — gochujang heat, halal + dairy-free safe.",
      mascotState: "happy",
      moodTheme: context.neutralMode ? "neutral" : "stressed",
      recommendedCombo: combo(context, {
        name: "Seoul Protein Boost Tray",
        description: "Gochujang box, miso egg, kimchi slaw, green tea",
        basePrice: 9.95,
        imageKey: "protein-boost-meal",
        approvalSticker: "POST-GYM",
        branchOrigin: "Synced from Seoul #0309 // Cooked at Flushing #0421",
        tags: ["Halal", "High Protein", "Real Heat"],
        whyPicked: "Real-heat craving — Seoul tray calibrated to your spice level.",
      }),
    };
  }

  if (
    mood.heart === "stress" ||
    query.includes("study") ||
    query.includes("stress") ||
    query.includes("$8")
  ) {
    const base = 8.95;
    return {
      reply: "Study Crunch Combo — high protein, zero decision fatigue.",
      mascotState: "happy",
      moodTheme: context.neutralMode ? "neutral" : "stressed",
      recommendedCombo: combo(context, {
        name: "Study Crunch Combo",
        description: "Double cheeseburger, fries, tenders, iced cola",
        basePrice: base,
        imageKey: "study-crunch-combo",
        approvalSticker: "DEADLINE FUEL",
        tags: hasRegion(signals, "Classic") ? ["Halal", "High Protein"] : ["Halal", "High Protein"],
        whyPicked: "Stress signal — crunch + protein tray for late-night focus.",
      }),
    };
  }

  if (/2 am|broke|cheap/.test(query)) {
    return {
      reply: "Amman Falafel Budget Tray — $7.45 base, clears your $8 line.",
      mascotState: "happy",
      moodTheme: context.neutralMode ? "neutral" : "cozy",
      recommendedCombo: combo(context, {
        name: "Amman Falafel Budget Tray",
        description: "Falafel pocket, solar fries, lemon-mint",
        basePrice: 7.45,
        imageKey: "budget-saver-meal",
        approvalSticker: "BROKE HOURS SPECIAL",
        branchOrigin: "Synced from Amman #0814 // Cooked at Flushing #0421",
        tags: ["Vegan", "Kosher-Friendly", "Under $8"],
        whyPicked: "2 AM + broke — falafel tray lands under $8 safely.",
      }),
    };
  }

  return {
    reply: "I only process fries, feelings, and suspiciously specific budgets. Ask me about food.",
    mascotState: "annoyed",
  };
}
