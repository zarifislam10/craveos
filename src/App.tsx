import React, { useEffect, useMemo, useRef, useState } from "react";
import { BagDrawer } from "./components/BagDrawer";
import {
  CraveBotSidebar,
  type ChatMessage,
  type CraveBotHandle,
} from "./components/CraveBotSidebar";
import { FlavorProfile } from "./components/FlavorProfile";
import { FloatingNav, type Page } from "./components/FloatingNav";
import { Footer } from "./components/Footer";
import { HomeStage } from "./components/HomeStage";
import { MenuView } from "./components/MenuView";
import { MoodScanView } from "./components/MoodScanView";
import { ReceiptModal } from "./components/ReceiptModal";
import {
  branches,
  defaultCombo,
  defaultMood,
  defaultSignals,
  pickHeroCombo,
  themeFromMood,
} from "./data";
import { useMascotLife } from "./hooks/useMascotLife";
import { getMockedChatResponse } from "./mockChat";
import { clearCraveState, useLocalState } from "./storage";
import type {
  AllergyTag,
  BagItem,
  Combo,
  CraveBotResponse,
  DietTag,
  FlavorSignals,
  MascotState,
  MoodState,
  MoodTheme,
  RegionTag,
  SpiceLevel,
} from "./types";

const greeting: ChatMessage = {
  id: 1,
  role: "bot",
  text: "Hey — tell me your mood, budget, or home dish and I'll sync a tray.",
};

const API_URL = `${import.meta.env.VITE_API_URL || ""}/api/chat`;
const SKY_URL = `${import.meta.env.BASE_URL}assets/crave-sky.png`;

const SKY_TINTS: Record<MoodTheme, string> = {
  bright:
    "linear-gradient(180deg, rgba(255,255,255,0.08), rgba(70,166,255,0.06) 60%, rgba(58,122,20,0.10))",
  cozy:
    "linear-gradient(180deg, rgba(255,220,180,0.35), rgba(255,154,122,0.3) 55%, rgba(255,90,31,0.22))",
  stressed:
    "linear-gradient(180deg, rgba(80,90,170,0.35), rgba(140,110,255,0.25) 55%, rgba(30,30,80,0.42))",
  neutral:
    "linear-gradient(180deg, rgba(200,210,220,0.42), rgba(160,175,190,0.32) 55%, rgba(120,140,160,0.35))",
};

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [branch, setBranch] = useLocalState("branch", branches[0]);
  const [mood, setMood] = useLocalState<MoodState>("mood", defaultMood);
  const [signals, setSignals] = useLocalState<FlavorSignals>("signals", defaultSignals);
  const [neutralMode, setNeutralMode] = useLocalState<boolean>("neutralMode", false);
  const [compareStandard, setCompareStandard] = useLocalState<boolean>("compare", false);
  const [bagItems, setBagItems] = useLocalState<BagItem[]>("bag", []);
  const [combo, setCombo] = useLocalState<Combo>("combo", defaultCombo);
  const [approvalSticker, setApprovalSticker] = useLocalState(
    "approval",
    defaultCombo.approvalSticker ?? "CRAVEBOT APPROVED",
  );
  const [messages, setMessages] = useLocalState<ChatMessage[]>("chat", [greeting]);
  const [bagOpen, setBagOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [chatMinimized, setChatMinimized] = useState(false);
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [navHidden, setNavHidden] = useState(false);
  const mascotLife = useMascotLife(mascotState);

  const lastScrollRef = useRef(0);
  useEffect(() => {
    lastScrollRef.current = 0;
    setNavHidden(false);
    const handleScroll = (event: Event) => {
      const target = event.target as HTMLElement;
      if (!target?.classList?.contains("page-stage")) return;
      const current = target.scrollTop;
      const delta = current - lastScrollRef.current;
      if (Math.abs(delta) < 6) return;
      if (delta > 0 && current > 80) setNavHidden(true);
      else if (delta < 0) setNavHidden(false);
      lastScrollRef.current = current;
    };
    document.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", handleScroll, { capture: true });
  }, [page]);

  const idleTimer = useRef<number | null>(null);
  const chatRef = useRef<CraveBotHandle>(null);

  const theme: MoodTheme = useMemo(
    () => (neutralMode ? "neutral" : mood.theme),
    [neutralMode, mood.theme],
  );

  const effectiveSurge = neutralMode
    ? 0
    : combo.surgeAmount !== undefined
      ? combo.surgeAmount
      : branch.surge;
  const displayPrice = useMemo(() => combo.price + effectiveSurge, [combo, effectiveSurge]);
  const bagCount = bagItems.reduce((count, item) => count + item.quantity, 0);

  useEffect(() => {
    if (mascotState !== "happy" && mascotState !== "annoyed") return;
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setMascotState("idle"), 4500);
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    };
  }, [mascotState]);

  const applyResponse = (response: CraveBotResponse) => {
    setMascotState(response.mascotState);
    if (response.moodTheme) {
      setMood((current) => ({ ...current, theme: response.moodTheme as MoodTheme }));
    }
    if (response.detectedMood) {
      setMood((current) => ({ ...current, descriptor: response.detectedMood ?? current.descriptor }));
    }
    if (response.recommendedCombo) {
      const rec = response.recommendedCombo;
      const next: Combo = {
        id: rec.imageKey,
        imageKey: rec.imageKey,
        title: rec.name,
        shortTitle: rec.name.replace(/^the\s+/i, "").replace(/\s+(combo|tray)$/i, ""),
        description: rec.description,
        price: rec.basePrice,
        tags: rec.tags,
        branchOrigin: rec.branchOrigin,
        whyPicked: rec.whyPicked,
        approvalSticker: rec.approvalSticker,
        surgeAmount: rec.surgeAmount,
      };
      setCombo(next);
      setApprovalSticker(rec.approvalSticker || "CRAVEBOT APPROVED");
      setPage("home");
    }
  };

  const callApi = async (text: string, history: ChatMessage[]): Promise<CraveBotResponse> => {
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: history.slice(-10),
          mood,
          signals,
          branch: branch.name,
          neutralMode,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as CraveBotResponse;
      if (!data || typeof data.reply !== "string") throw new Error("bad shape");
      return data;
    } catch {
      return getMockedChatResponse(text, { mood, signals, neutralMode, branch: branch.name });
    }
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMessage: ChatMessage = { id: Date.now(), role: "user", text: trimmed };
    setMessages((current) => [...current, userMessage]);
    setMascotState("thinking");

    const response = await callApi(trimmed, [...messages, userMessage]);
    setMessages((current) => [
      ...current,
      { id: Date.now() + 1, role: "bot", text: response.reply },
    ]);
    applyResponse(response);
  };

  const sendProfileToBot = () => {
    const dietLine = signals.diets.length ? signals.diets.join(", ") : "no diet filters";
    const allergyLine = signals.allergies.length
      ? ` allergies: ${signals.allergies.join(", ")};`
      : "";
    const regionLine = signals.regions.length
      ? ` home palate: ${signals.regions.join(", ")};`
      : "";
    const spiceLine = ` spice: ${signals.spice};`;
    const tasteLine = ` taste balance: ${signals.saltSweet}% sweet;`;
    const textureLine = ` texture balance: ${signals.crunchMelt}% melt;`;
    void sendMessage(
      `Build me a meal for ${dietLine};${allergyLine}${regionLine}${spiceLine}${tasteLine}${textureLine} mood ${mood.descriptor}, budget under $${mood.budget}, branch ${branch.name}.`,
    );
    setPage("home");
  };

  const askCraveBot = (prompt: string) => {
    chatRef.current?.prefill(prompt);
    setMobileChatOpen(true);
  };

  const scanMood = (next: MoodState) => {
    const theme = themeFromMood(next, neutralMode);
    const nextMood = { ...next, theme };
    setMood(nextMood);
    const hero = pickHeroCombo(nextMood, signals);
    setCombo(hero);
    setApprovalSticker(hero.approvalSticker ?? "CRAVEBOT APPROVED");
    setMascotState("happy");
  };

  const openScanMood = () => setPage("mood");

  const toggleDiet = (diet: DietTag) =>
    setSignals((current) => ({
      ...current,
      diets: current.diets.includes(diet)
        ? current.diets.filter((item) => item !== diet)
        : [...current.diets, diet],
    }));

  const toggleAllergy = (allergy: AllergyTag) =>
    setSignals((current) => ({
      ...current,
      allergies: current.allergies.includes(allergy)
        ? current.allergies.filter((item) => item !== allergy)
        : [...current.allergies, allergy],
    }));

  const toggleRegion = (region: RegionTag) =>
    setSignals((current) => ({
      ...current,
      regions: current.regions.includes(region)
        ? current.regions.filter((item) => item !== region)
        : [...current.regions, region],
    }));

  const setSpice = (spice: SpiceLevel) =>
    setSignals((current) => ({ ...current, spice }));

  const setSaltSweet = (value: number) =>
    setSignals((current) => ({ ...current, saltSweet: value }));

  const setCrunchMelt = (value: number) =>
    setSignals((current) => ({ ...current, crunchMelt: value }));

  const toggleNeutral = () => setNeutralMode((current) => !current);
  const toggleCompare = () => setCompareStandard((current) => !current);

  const addItem = (item: Combo, options?: { openDrawer?: boolean }) => {
    setBagItems((items) => {
      const existing = items.find((entry) => entry.id === item.id);
      if (existing) {
        return items.map((entry) =>
          entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry,
        );
      }
      return [...items, { ...item, quantity: 1 }];
    });
    if (options?.openDrawer !== false) setBagOpen(true);
  };

  const addItemSilent = (item: Combo) => addItem(item, { openDrawer: false });

  const handleQuantity = (id: string, delta: number) =>
    setBagItems((items) =>
      items
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item,
        )
        .filter((item) => item.quantity > 0),
    );

  const handleRemove = (id: string) =>
    setBagItems((items) => items.filter((item) => item.id !== id));

  const resetAll = () => {
    clearCraveState();
    setBranch(branches[0]);
    setMood(defaultMood);
    setSignals(defaultSignals);
    setNeutralMode(false);
    setCompareStandard(false);
    setBagItems([]);
    setCombo(defaultCombo);
    setApprovalSticker(defaultCombo.approvalSticker ?? "CRAVEBOT APPROVED");
    setMessages([greeting]);
    setMascotState("idle");
    setPage("home");
  };

  return (
    <main className={`app-shell ${chatMinimized ? "chat-collapsed" : ""}`}>
      <section
        className={`left-stage page-${page} theme-${theme}`}
        style={{ ["--sky-tint" as string]: SKY_TINTS[theme] } as React.CSSProperties}
      >
        <img className="sky-background" src={SKY_URL} alt="" aria-hidden="true" />
        <FloatingNav
          activePage={page}
          bagCount={bagCount}
          hidden={navHidden}
          onNavigate={setPage}
          onBag={() => setBagOpen(true)}
        />
        {page === "home" && (
          <HomeStage
            approvalSticker={approvalSticker}
            combo={combo}
            price={displayPrice}
            surge={effectiveSurge}
            neutralMode={neutralMode}
            mood={mood}
            onAdd={() => addItem(combo)}
            onScanMood={openScanMood}
          />
        )}
        {page === "mood" && (
          <MoodScanView
            mood={mood}
            neutralMode={neutralMode}
            signals={signals}
            onScan={scanMood}
            onJumpToMenu={() => setPage("menu")}
            onAddItem={addItemSilent}
          />
        )}
        {page === "menu" && (
          <MenuView
            mood={mood}
            signals={signals}
            neutralMode={neutralMode}
            compareStandard={compareStandard}
            branchSurge={branch.surge}
            onToggleNeutral={toggleNeutral}
            onToggleCompare={toggleCompare}
            onAddItem={addItem}
            onAskCraveBot={askCraveBot}
          />
        )}
        {page === "flavor" && (
          <FlavorProfile
            branch={branch}
            mood={mood}
            signals={signals}
            neutralMode={neutralMode}
            onToggleDiet={toggleDiet}
            onToggleAllergy={toggleAllergy}
            onToggleRegion={toggleRegion}
            onSpice={setSpice}
            onSaltSweet={setSaltSweet}
            onCrunchMelt={setCrunchMelt}
            onToggleNeutral={toggleNeutral}
            onSendToBot={sendProfileToBot}
            onResetData={resetAll}
          />
        )}
        <Footer />
      </section>

      <CraveBotSidebar
        ref={chatRef}
        branches={branches}
        branch={branch}
        messages={messages}
        mobileOpen={mobileChatOpen}
        minimized={chatMinimized}
        spriteUrl={mascotLife.spriteUrl}
        popping={mascotLife.popping}
        onMascotClick={mascotLife.popClick}
        onInputTyping={mascotLife.notifyTyping}
        onActivity={mascotLife.notifyActivity}
        onBranchChange={setBranch}
        onCloseMobile={() => setMobileChatOpen(false)}
        onMinimize={() => setChatMinimized(true)}
        onSend={sendMessage}
      />

      <button
        className="mobile-chat-tab"
        onClick={() => {
          setMobileChatOpen(true);
          setChatMinimized(false);
        }}
      >
        <span className="online-dot" /> Ask CraveBot
      </button>

      {chatMinimized && (
        <button
          className={`chat-fab ${mascotLife.popping ? "pop" : ""}`}
          onClick={() => setChatMinimized(false)}
          aria-label="Reopen CraveBot chat"
        >
          <img className="chat-fab-mascot" src={mascotLife.spriteUrl} alt="" draggable={false} />
          <span className="chat-fab-label">CraveBot</span>
          <span className="online-dot" />
        </button>
      )}

      <BagDrawer
        branch={branch}
        items={bagItems}
        open={bagOpen}
        neutralMode={neutralMode}
        onClose={() => setBagOpen(false)}
        onCheckout={() => {
          setBagOpen(false);
          setReceiptOpen(true);
        }}
        onRemove={handleRemove}
        onQuantity={handleQuantity}
      />
      <ReceiptModal
        branch={branch}
        items={bagItems}
        open={receiptOpen}
        neutralMode={neutralMode}
        onClose={() => setReceiptOpen(false)}
      />
    </main>
  );
}
