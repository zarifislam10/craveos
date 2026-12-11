import type { Branch, Combo, FlavorSignals, ImageKey, MenuItem, MoodState } from "./types";

export const FOOD_FALLBACK = "./assets/crave-combo-v3.png";

export const foodImage = (key: ImageKey): string => `./images/food/${key}.png`;

export const branches: Branch[] = [
  { name: "NYC // Flushing #0421", code: "0421", surge: 1.1 },
  { name: "Manhattan // SoHo #0109", code: "0109", surge: 1.85 },
  { name: "Tokyo // Shibuya #8812", code: "8812", surge: 0 },
  { name: "London // Camden #1904", code: "1904", surge: 0.65 },
  { name: "Crown Heights // Kosher Hub #0112", code: "0112", surge: 0.4 },
];

export const menuItems: MenuItem[] = [
  {
    id: "cloud-nine-burger",
    imageKey: "cloud-nine-burger",
    title: "Cloud Nine Burger",
    shortTitle: "Cloud Nine",
    description: "Double stack, cloudy mayo",
    price: 6.35,
    tags: ["Halal", "Under $8"],
    aisle: "Classic",
    filters: ["Halal", "Under $8"],
    badge: "CRAZY",
    badgeTone: "pink",
  },
  {
    id: "tender-exe",
    imageKey: "tender-exe",
    title: "Tender.exe Six Pack",
    shortTitle: "Tender.exe",
    description: "Crunch protocol v6",
    price: 7.7,
    tags: ["Halal", "High Protein", "Under $8"],
    aisle: "Classic",
    filters: ["Halal", "Under $8"],
    badge: "BEST VALUE",
    badgeTone: "green",
  },
  {
    id: "midnight-melt",
    imageKey: "midnight-melt",
    title: "Midnight Melt",
    shortTitle: "Midnight Melt",
    description: "Cheese dream, crust glow",
    price: 8.4,
    tags: ["Vegetarian", "Kosher-Friendly"],
    aisle: "Classic",
    filters: ["Vegetarian", "Kosher-Friendly"],
    badge: "SURGE",
    badgeTone: "red",
  },
  {
    id: "solar-flare-fries",
    imageKey: "solar-flare-fries",
    title: "Solar Flare Fries",
    shortTitle: "Solar Fries",
    description: "Sun-dusted, salt storm",
    price: 3.1,
    tags: ["Halal", "Vegan", "Kosher-Friendly", "Gluten-Free", "Dairy-Free", "Under $8"],
    aisle: "Classic",
    filters: ["Halal", "Vegan", "Vegetarian", "Kosher-Friendly", "Gluten-Free", "Dairy-Free", "Under $8"],
    badge: "2 FOR $4",
    badgeTone: "yellow",
  },
  {
    id: "doll-eye-shake",
    imageKey: "doll-eye-shake",
    title: "Doll-Eye Shake",
    shortTitle: "Doll-Eye Shake",
    description: "Vanilla static, oat-milk swap",
    price: 5.2,
    tags: ["Vegetarian", "Gluten-Free", "Under $8"],
    aisle: "Classic",
    filters: ["Vegetarian", "Gluten-Free", "Under $8"],
    badge: "NEW",
    badgeTone: "blue",
  },
  {
    id: "cookie-firewall",
    imageKey: "cookie-firewall",
    title: "Cookie Firewall",
    shortTitle: "Cookie Firewall",
    description: "Warm center, molten ping",
    price: 2.15,
    tags: ["Vegan", "Kosher-Friendly", "Dairy-Free", "Under $8"],
    aisle: "Classic",
    filters: ["Vegan", "Vegetarian", "Kosher-Friendly", "Dairy-Free", "Under $8"],
    badge: "2 FOR 1",
    badgeTone: "yellow",
  },
  {
    id: "tadka-dal-bowl",
    imageKey: "tadka-dal-bowl",
    title: "Tadka Dal & Paratha Cup",
    shortTitle: "Tadka Dal",
    description: "Oil tadka, buttery lentil",
    price: 6.25,
    tags: ["Halal", "Vegan", "Dairy-Free", "Real Heat", "Under $8"],
    branchOrigin: "Synced from Dhaka Hub // Cooked at Flushing #0421",
    aisle: "South Asian",
    filters: ["Halal", "Vegan", "Vegetarian", "Dairy-Free", "Real Heat", "Under $8"],
    badge: "HOME HEAT",
    badgeTone: "red",
  },
  {
    id: "gochujang-box",
    imageKey: "gochujang-box",
    title: "Seoul Gochujang Crunch Box",
    shortTitle: "Gochujang Box",
    description: "Gochujang glaze, crispy tofu swap",
    price: 8.45,
    tags: ["Halal", "High Protein", "Dairy-Free", "Real Heat"],
    branchOrigin: "Synced from Seoul #0309 // Cooked at Flushing #0421",
    aisle: "East Asian",
    filters: ["Halal", "Dairy-Free", "Real Heat"],
    badge: "SPICE+",
    badgeTone: "red",
  },
  {
    id: "falafel-pocket",
    imageKey: "falafel-pocket",
    title: "Falafel & Toum Pocket",
    shortTitle: "Falafel Pocket",
    description: "Crispy chickpea, garlic toum",
    price: 6.95,
    tags: ["Halal", "Vegan", "Kosher-Friendly", "Dairy-Free", "Under $8"],
    branchOrigin: "Synced from Amman #0814 // Cooked at Flushing #0421",
    aisle: "Middle Eastern",
    filters: ["Halal", "Vegan", "Vegetarian", "Kosher-Friendly", "Dairy-Free", "Under $8"],
    badge: "HOT LANE",
    badgeTone: "green",
  },
  {
    id: "green-glow-bowl",
    imageKey: "green-glow-bowl",
    title: "Green Glow Bowl",
    shortTitle: "Green Glow",
    description: "Grain bowl, lemon tahini",
    price: 7.95,
    tags: ["Halal", "Healthy / Clean", "High Protein", "Gluten-Free", "Dairy-Free", "Under $8"],
    branchOrigin: "Synced from Flushing #0421",
    aisle: "Healthy",
    filters: ["Halal", "Vegetarian", "Kosher-Friendly", "Gluten-Free", "Dairy-Free", "Under $8"],
    badge: "CLEAN",
    badgeTone: "green",
  },
  {
    id: "tokyo-sushi-bento",
    imageKey: "tokyo-sushi-bento",
    title: "Tokyo Sushi & Miso Bento",
    shortTitle: "Tokyo Bento",
    description: "Tamari, miso glow",
    price: 9.45,
    tags: ["Pescatarian", "Healthy / Clean", "Dairy-Free", "Gluten-Free"],
    branchOrigin: "Synced from Tokyo #0309 // Cooked at Flushing #0421",
    aisle: "East Asian",
    filters: ["Pescatarian", "Gluten-Free", "Dairy-Free"],
    badge: "FRESH",
    badgeTone: "blue",
  },
  {
    id: "spicy-ramen-bowl",
    imageKey: "spicy-ramen-bowl",
    title: "3 AM Chili-Miso Ramen",
    shortTitle: "Chili Ramen",
    description: "Halal broth, vegan tofu swap",
    price: 8.75,
    tags: ["Real Heat", "Dairy-Free", "Soup / Comfort"],
    branchOrigin: "Synced from Osaka #0618 // Cooked at Flushing #0421",
    aisle: "East Asian",
    filters: ["Halal", "Dairy-Free", "Real Heat"],
    badge: "SICK DAY",
    badgeTone: "purple",
  },
  {
    id: "street-taco-box",
    imageKey: "street-taco-box",
    title: "Charred Lime Taco & Plantain Box",
    shortTitle: "Lime Taco Box",
    description: "Corn tortillas, charred lime",
    price: 8.25,
    tags: ["Halal", "Gluten-Free", "Dairy-Free", "Real Heat"],
    branchOrigin: "Synced from Mexico City #1102 // Cooked at Flushing #0421",
    aisle: "Latin",
    filters: ["Halal", "Gluten-Free", "Dairy-Free", "Real Heat"],
    badge: "STREET",
    badgeTone: "yellow",
  },
];

export const comboTrays: Record<
  Extract<
    ImageKey,
    | "study-crunch-combo"
    | "dal-comfort-combo"
    | "protein-boost-meal"
    | "budget-saver-meal"
    | "healthy-reset-tray"
    | "morning-fuel-tray"
    | "sweet-escape-tray"
  >,
  {
    name: string;
    description: string;
    basePrice: number;
    tags: string[];
    branchOrigin?: string;
    approvalSticker: string;
  }
> = {
  "study-crunch-combo": {
    name: "Study Crunch Combo",
    description: "Double cheeseburger, fries, tenders, iced cola",
    basePrice: 8.95,
    tags: ["Halal", "High Protein"],
    approvalSticker: "DEADLINE FUEL",
  },
  "dal-comfort-combo": {
    name: "Dhaka Dal Comfort Tray",
    description: "Tadka dal, paratha, mint cooler, sweet lassi",
    basePrice: 7.95,
    tags: ["Halal", "Vegetarian", "Home Heat"],
    branchOrigin: "Synced from Dhaka Hub // Cooked at Flushing #0421",
    approvalSticker: "HOMESICK FIX",
  },
  "protein-boost-meal": {
    name: "Seoul Protein Boost Tray",
    description: "Gochujang box, miso egg, kimchi slaw, green tea",
    basePrice: 9.95,
    tags: ["Halal", "High Protein", "Real Heat"],
    branchOrigin: "Synced from Seoul #0309 // Cooked at Flushing #0421",
    approvalSticker: "POST-GYM",
  },
  "budget-saver-meal": {
    name: "Amman Falafel Budget Tray",
    description: "Falafel pocket, solar fries, lemon-mint",
    basePrice: 7.45,
    tags: ["Vegan", "Kosher-Friendly", "Under $8"],
    branchOrigin: "Synced from Amman #0814 // Cooked at Flushing #0421",
    approvalSticker: "BROKE HOURS SPECIAL",
  },
  "healthy-reset-tray": {
    name: "Clean Green Reset Tray",
    description: "Green glow bowl, tofu, lemon tahini, sparkling water",
    basePrice: 9.25,
    tags: ["Healthy / Clean", "Gluten-Free", "Dairy-Free"],
    branchOrigin: "Synced from Flushing #0421",
    approvalSticker: "RESET MODE",
  },
  "morning-fuel-tray": {
    name: "8 AM Matcha & Brioche Tray",
    description: "Matcha latte, brioche egg roll, berry cup",
    basePrice: 7.85,
    tags: ["Vegetarian", "Breakfast"],
    approvalSticker: "MORNING FUEL",
  },
  "sweet-escape-tray": {
    name: "Boba & Churro Sugar Rush Tray",
    description: "Brown-sugar boba, cinnamon churros, cookie firewall",
    basePrice: 7.65,
    tags: ["Vegetarian", "Sweet"],
    approvalSticker: "SWEET ESCAPE",
  },
};

export const defaultCombo: Combo = {
  id: "study-crunch-combo",
  imageKey: "study-crunch-combo",
  title: "Study Crunch Combo",
  shortTitle: "Study Crunch",
  description: "Double cheeseburger, fries, tenders, iced cola",
  price: 8.95,
  tags: ["Halal", "High Protein", "Under $10"],
  approvalSticker: "DEADLINE FUEL",
  whyPicked: "Matches your late-night study stress and under-$10 budget.",
};

export const defaultMood: MoodState = {
  heart: "focused",
  time: "midday",
  budget: 8,
  descriptor: "Functional but hungry",
  cravingHint: "Something warm",
  theme: "bright",
  scanned: false,
};

export const defaultSignals: FlavorSignals = {
  diets: ["Halal", "Under $10"],
  allergies: [],
  regions: ["Classic", "South Asian"],
  spice: "Home Heat",
  saltSweet: 35,
  crunchMelt: 45,
};

// Mood -> hero combo image mapping
export function pickHeroCombo(mood: MoodState, signals: FlavorSignals): Combo {
  const underBudget = mood.budget;
  const healthyPref = signals.diets.includes("Healthy / Clean");
  const southAsian = signals.regions.includes("South Asian");
  const comfortAisles = signals.regions;

  const makeFromTray = (key: keyof typeof comboTrays, override?: Partial<Combo>): Combo => {
    const tray = comboTrays[key];
    return {
      id: key,
      imageKey: key,
      title: tray.name,
      shortTitle: tray.name.replace(/\s+Tray$/i, "").replace(/\s+Combo$/i, ""),
      description: tray.description,
      price: tray.basePrice,
      tags: tray.tags,
      branchOrigin: tray.branchOrigin,
      approvalSticker: tray.approvalSticker,
      ...override,
    };
  };

  if (mood.time === "morning") {
    return makeFromTray("morning-fuel-tray", {
      whyPicked: "8 AM scan — matcha + brioche to start your morning soft.",
    });
  }

  if (mood.heart === "exhausted") {
    return makeFromTray("dal-comfort-combo", {
      whyPicked: "Exhausted signal — warm dal for a sick-day comfort fix.",
    });
  }

  if (healthyPref) {
    return makeFromTray("healthy-reset-tray", {
      whyPicked: "Healthy / Clean is active — green reset tray fits the brief.",
    });
  }

  if (mood.heart === "stress" && underBudget <= 8) {
    return makeFromTray("study-crunch-combo", {
      whyPicked: "Study stress + under $8 — high protein, zero decision fatigue.",
    });
  }

  if (mood.time === "latenight") {
    return makeFromTray("study-crunch-combo", {
      whyPicked: "2 AM scan — carbs and crunch while the dorm is quiet.",
    });
  }

  if (underBudget <= 5) {
    return makeFromTray("budget-saver-meal", {
      whyPicked: "Micro budget — falafel + fries clears under $8 cleanly.",
    });
  }

  if (southAsian && comfortAisles.length) {
    return makeFromTray("dal-comfort-combo", {
      whyPicked: "South Asian home palate — Dhaka dal tray calibrated to Home Heat.",
    });
  }

  return makeFromTray("study-crunch-combo", {
    whyPicked: "Balanced pick — study crunch fits a functional-but-hungry state.",
  });
}

export function moodDescriptorFrom(mood: MoodState): string {
  switch (mood.heart) {
    case "calm":
      return "Calm, slightly tired";
    case "focused":
      return "Functional but hungry";
    case "stress":
      return "Study stress spike";
    case "exhausted":
      return "Exhausted / Sick day";
  }
}

export function cravingHintFrom(mood: MoodState): string {
  if (mood.heart === "exhausted") return "Something warm and gentle";
  if (mood.heart === "stress") return "Something crunchy + under budget";
  if (mood.time === "morning") return "Something to wake up with";
  if (mood.time === "latenight") return "Something that holds you together";
  return "Something warm";
}

export function buildSwipeDeck(mood: MoodState, signals: FlavorSignals): Combo[] {
  const results: Combo[] = [];
  const hero = pickHeroCombo(mood, signals);
  results.push(hero);

  const hardFiltered = menuItems.filter((item) => {
    if (signals.allergies.includes("Gluten-Free") && !item.filters.includes("Gluten-Free")) return false;
    if (signals.allergies.includes("Dairy-Free") && !item.filters.includes("Dairy-Free")) return false;
    if (signals.diets.includes("Vegan") && !item.filters.includes("Vegan")) return false;
    if (signals.diets.includes("Vegetarian") && !item.filters.includes("Vegetarian")) return false;
    if (signals.diets.includes("Kosher-Friendly") && !item.filters.includes("Kosher-Friendly")) return false;
    if (signals.diets.includes("Halal") && !item.filters.includes("Halal") && !item.filters.includes("Vegan") && !item.filters.includes("Vegetarian")) return false;
    return true;
  });

  const scored = hardFiltered
    .map((item) => {
      let score = 0;
      if (signals.regions.some((region) => item.aisle === region.split(" ")[0])) score += 2;
      if (signals.regions.includes("South Asian") && item.aisle === "South Asian") score += 2;
      if (signals.regions.includes("East Asian") && item.aisle === "East Asian") score += 2;
      if (signals.regions.includes("Middle Eastern") && item.aisle === "Middle Eastern") score += 2;
      if (signals.regions.includes("Latin / Caribbean") && item.aisle === "Latin") score += 2;
      if (mood.heart === "exhausted" && (item.filters.includes("Real Heat") || item.aisle === "East Asian")) score += 1;
      if (mood.heart === "stress" && item.filters.includes("Under $8")) score += 1;
      if (mood.time === "morning" && item.filters.includes("Vegetarian")) score += 1;
      if (item.price <= mood.budget) score += 1;
      if (signals.diets.includes("Healthy / Clean") && item.aisle === "Healthy") score += 2;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score);

  for (const { item } of scored) {
    if (results.length >= 6) break;
    if (!results.find((r) => r.id === item.id)) {
      results.push(item);
    }
  }

  return results.slice(0, 6);
}

export function themeFromMood(mood: MoodState, neutral: boolean): MoodState["theme"] {
  if (neutral) return "neutral";
  if (mood.heart === "calm" && mood.time === "midday") return "bright";
  if (mood.heart === "exhausted" || mood.time === "morning") return "cozy";
  if (mood.heart === "stress" || mood.time === "latenight") return "stressed";
  return "bright";
}
