import type { Combo } from "./types";

export function getMockedChatResponse(input: string, combos: Record<string, Combo>) {
  const query = input.toLowerCase();
  if (query.includes("spicy") || query.includes("hot")) {
    return {
      combo: combos.spicy,
      text: "Red Alert deployed. It is spicy, under $10, and legally considered a personality.",
    };
  }
  if (query.includes("2 am") || query.includes("broke") || query.includes("cheap")) {
    return {
      combo: combos.broke,
      text: "Built the 2 AM Survival Kit. Fiscal responsibility, but with loaded fries.",
    };
  }
  if (
    query.includes("study") ||
    query.includes("stress") ||
    query.includes("$8") ||
    query.includes("food") ||
    query.includes("meal")
  ) {
    return {
      combo: combos.study,
      text: "Built the Study Crunch Combo ($7.45 base). High protein, zero decision fatigue.",
    };
  }
  return {
    text: "I only process fries, feelings, and suspiciously specific budgets. Ask me about food.",
  };
}
