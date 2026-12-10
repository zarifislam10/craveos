import { useState } from "react";
import type { Combo } from "../types";
import { PriceTag } from "./StickerUI";

const items: (Combo & { emoji: string; badge: string; diet: string[] })[] = [
  {
    id: "1",
    title: "Cloud Nine Burger",
    shortTitle: "Cloud Nine",
    description: "Double stack",
    price: 6.35,
    tags: ["Halal"],
    emoji: "🍔",
    badge: "CRAZY",
    diet: ["Halal", "Under $8"],
  },
  {
    id: "2",
    title: "Solar Flare Fries",
    shortTitle: "Solar Fries",
    description: "Hot dust",
    price: 3.1,
    tags: ["Vegetarian"],
    emoji: "🍟",
    badge: "SALE",
    diet: ["Vegetarian", "Under $8"],
  },
  {
    id: "3",
    title: "Doll-Eye Shake",
    shortTitle: "Doll-Eye Shake",
    description: "Vanilla static",
    price: 5.2,
    tags: ["Vegetarian"],
    emoji: "🥤",
    badge: "NEW",
    diet: ["Vegetarian", "Under $8"],
  },
  {
    id: "4",
    title: "Tender.exe Six Pack",
    shortTitle: "Tender.exe",
    description: "Crunch protocol",
    price: 7.7,
    tags: ["Halal"],
    emoji: "🍗",
    badge: "BEST VALUE",
    diet: ["Halal", "Under $8"],
  },
  {
    id: "5",
    title: "Midnight Melt",
    shortTitle: "Midnight Melt",
    description: "Cheese dream",
    price: 8.4,
    tags: ["Vegetarian"],
    emoji: "🥪",
    badge: "SURGE",
    diet: ["Vegetarian"],
  },
  {
    id: "6",
    title: "Cookie Firewall",
    shortTitle: "Cookie Firewall",
    description: "Warm center",
    price: 2.15,
    tags: ["Vegetarian"],
    emoji: "🍪",
    badge: "2 FOR 1",
    diet: ["Vegetarian", "Under $8"],
  },
];

const filters = ["All", "Halal", "Vegetarian", "Under $8"];

export function MenuGrid({ onAdd }: { onAdd: (item: Combo) => void }) {
  const [filter, setFilter] = useState("All");
  const filtered = filter === "All" ? items : items.filter((item) => item.diet.includes(filter));

  return (
    <div className="menu-page">
      <div className="menu-heading">
        <div>
          <span className="eyebrow">LIVE INVENTORY // WORLDWIDE</span>
          <h1>CRAVE MARKET</h1>
        </div>
        <div className="filter-row">
          {filters.map((item) => (
            <button
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="menu-grid">
        {filtered.map((item, index) => (
          <article className="menu-item" key={item.id}>
            <span className="item-number">{String(index + 1).padStart(2, "0")}</span>
            <span className="menu-badge">{item.badge}</span>
            <span className="menu-star">★</span>
            <div className="food-emoji" aria-hidden="true">
              {item.emoji}
            </div>
            <div className="menu-price">
              <PriceTag price={item.price} compact />
            </div>
            <div className="menu-item-footer">
              <div>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
              </div>
              <button onClick={() => onAdd(item)}>+ Add</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
