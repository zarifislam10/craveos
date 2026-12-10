import { useEffect, useMemo, useState } from "react";
import { BagDrawer } from "./components/BagDrawer";
import { CraveBotSidebar, type ChatMessage, type MascotMood } from "./components/CraveBotSidebar";
import { FlavorProfile } from "./components/FlavorProfile";
import { FloatingNav, type Page } from "./components/FloatingNav";
import { HomeStage } from "./components/HomeStage";
import { MenuGrid } from "./components/MenuGrid";
import { ReceiptModal } from "./components/ReceiptModal";
import { getMockedChatResponse } from "./mockChat";
import type { Branch, Combo } from "./types";

const branches: Branch[] = [
  { name: "NYC // Flushing #0421", code: "0421", surge: 1.1 },
  { name: "Manhattan // SoHo #0109", code: "0109", surge: 1.85 },
  { name: "Tokyo // Shibuya #8812", code: "8812", surge: 0 },
  { name: "London // Camden #1904", code: "1904", surge: 0.65 },
];

const combos: Record<string, Combo> = {
  study: {
    id: "study",
    title: "The Study Crunch Combo",
    shortTitle: "Study Crunch",
    description: "Double cheeseburger, fries, tenders, iced cola",
    price: 7.45,
    tags: ["Halal", "Under $8"],
  },
  broke: {
    id: "broke",
    title: "The 2 AM Survival Kit",
    shortTitle: "2 AM Survival",
    description: "Cheeseburger, loaded fries, cookie, iced cola",
    price: 6.2,
    tags: ["Best value", "Under $8"],
  },
  spicy: {
    id: "spicy",
    title: "The Red Alert Combo",
    shortTitle: "Red Alert",
    description: "Hot chicken, pepper fries, burger, cherry cola",
    price: 8.65,
    tags: ["Halal", "High protein"],
  },
};

const greeting: ChatMessage = {
  id: 1,
  role: "bot",
  text: "Hey! Tell me your mood or budget and I will build your meal.",
};

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [combo, setCombo] = useState(combos.study);
  const [branch, setBranch] = useState(branches[0]);
  const [bagOpen, setBagOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [mascotMood, setMascotMood] = useState<MascotMood>("idle");
  const [approvalSticker, setApprovalSticker] = useState("CRAVEBOT APPROVED");
  const [messages, setMessages] = useState<ChatMessage[]>([greeting]);
  const [bagItems, setBagItems] = useState<Combo[]>([combos.study]);

  const displayPrice = useMemo(() => combo.price + branch.surge, [combo, branch]);

  useEffect(() => {
    if (mascotMood !== "thinking") return;
    const timer = window.setTimeout(() => setMascotMood("happy"), 650);
    return () => window.clearTimeout(timer);
  }, [mascotMood]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const prompt = trimmed.toLowerCase();
    if (prompt.includes("2 am") && prompt.includes("broke")) {
      setApprovalSticker("BROKE HOURS SPECIAL");
    } else if (prompt.includes("$8") && (prompt.includes("study") || prompt.includes("stress"))) {
      setApprovalSticker("DEADLINE FUEL");
    } else {
      setApprovalSticker("CRAVEBOT APPROVED");
    }
    const response = getMockedChatResponse(trimmed, combos);
    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "user", text: trimmed },
      { id: Date.now() + 1, role: "bot", text: response.text },
    ]);
    setMascotMood("thinking");
    if (response.combo) {
      setCombo(response.combo);
      setPage("home");
    } else {
      window.setTimeout(() => setMascotMood("unimpressed"), 650);
    }
  };

  const addToBag = (item = combo) => {
    setBagItems((items) => [...items, item]);
    setBagOpen(true);
  };

  return (
    <main className="app-shell">
      <section className={`left-stage page-${page}`}>
        <FloatingNav
          activePage={page}
          bagCount={bagItems.length}
          onNavigate={setPage}
          onBag={() => setBagOpen(true)}
        />
        {page === "home" && (
          <HomeStage
            approvalSticker={approvalSticker}
            combo={combo}
            price={displayPrice}
            surge={branch.surge}
            onAdd={() => addToBag()}
          />
        )}
        {page === "menu" && <MenuGrid onAdd={addToBag} />}
        {page === "flavor" && <FlavorProfile branch={branch} />}
      </section>

      <CraveBotSidebar
        branches={branches}
        branch={branch}
        messages={messages}
        mood={mascotMood}
        mobileOpen={mobileChatOpen}
        onBranchChange={setBranch}
        onCloseMobile={() => setMobileChatOpen(false)}
        onSend={sendMessage}
      />

      <button className="mobile-chat-tab" onClick={() => setMobileChatOpen(true)}>
        <span className="online-dot" /> Ask CraveBot
      </button>

      <BagDrawer
        branch={branch}
        items={bagItems}
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        onCheckout={() => {
          setBagOpen(false);
          setReceiptOpen(true);
        }}
        onRemove={(index) => setBagItems((items) => items.filter((_, i) => i !== index))}
      />
      <ReceiptModal
        branch={branch}
        items={bagItems}
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
      />
    </main>
  );
}
