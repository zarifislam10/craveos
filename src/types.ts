export type ImageKey =
  | "study-crunch-combo"
  | "dal-comfort-combo"
  | "protein-boost-meal"
  | "budget-saver-meal"
  | "healthy-reset-tray"
  | "morning-fuel-tray"
  | "sweet-escape-tray"
  | "cloud-nine-burger"
  | "solar-flare-fries"
  | "doll-eye-shake"
  | "tender-exe"
  | "midnight-melt"
  | "cookie-firewall"
  | "tadka-dal-bowl"
  | "gochujang-box"
  | "falafel-pocket"
  | "green-glow-bowl"
  | "tokyo-sushi-bento"
  | "spicy-ramen-bowl"
  | "street-taco-box";

export type Combo = {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  price: number;
  tags: string[];
  imageKey: ImageKey;
  branchOrigin?: string;
  whyPicked?: string;
  approvalSticker?: string;
  surgeAmount?: number;
};

export type BagItem = Combo & { quantity: number };

export type Branch = { name: string; code: string; surge: number };

export type MoodTheme = "bright" | "cozy" | "stressed" | "neutral";
export type MascotState = "idle" | "thinking" | "happy" | "annoyed";

export type DietTag =
  | "Halal"
  | "Vegan"
  | "Vegetarian"
  | "Kosher-Friendly"
  | "Pescatarian"
  | "Healthy / Clean"
  | "Under $10";

export type AllergyTag = "Gluten-Free" | "Dairy-Free" | "Nut-Free" | "Shellfish-Free";

export type RegionTag =
  | "Classic"
  | "South Asian"
  | "East Asian"
  | "Middle Eastern"
  | "Latin / Caribbean"
  | "West African";

export type SpiceLevel = "None" | "Mild Fast-Food" | "Home Heat" | "Extra Chili";

export type FlavorSignals = {
  diets: DietTag[];
  allergies: AllergyTag[];
  regions: RegionTag[];
  spice: SpiceLevel;
  saltSweet: number; // 0 (salt) → 100 (sweet)
  crunchMelt: number; // 0 (crunch) → 100 (melt)
};

export type HeartPreset = "calm" | "focused" | "stress" | "exhausted";
export type TimePreset = "morning" | "midday" | "latenight";

export type MoodState = {
  heart: HeartPreset;
  time: TimePreset;
  budget: 5 | 8 | 12;
  descriptor: string;
  cravingHint: string;
  theme: MoodTheme;
  scanned: boolean;
};

export type RecommendedCombo = {
  name: string;
  description: string;
  whyPicked: string;
  basePrice: number;
  surgeAmount: number;
  approvalSticker: string;
  branchOrigin?: string;
  tags: string[];
  imageKey: ImageKey;
};

export type CraveBotResponse = {
  reply: string;
  mascotState: "happy" | "annoyed";
  detectedMood?: string;
  moodTheme?: MoodTheme;
  recommendedCombo?: RecommendedCombo;
};

export type AisleTag =
  | "All"
  | "Classic"
  | "South Asian"
  | "East Asian"
  | "Middle Eastern"
  | "Latin"
  | "Healthy";

export type FilterTag =
  | "Halal"
  | "Vegan"
  | "Vegetarian"
  | "Kosher-Friendly"
  | "Pescatarian"
  | "Gluten-Free"
  | "Dairy-Free"
  | "Real Heat"
  | "Under $8";

export type MenuItem = Combo & {
  aisle: AisleTag;
  filters: FilterTag[];
  badge: string;
  badgeTone: "pink" | "yellow" | "blue" | "green" | "red" | "purple";
};
