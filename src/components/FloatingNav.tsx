export type Page = "home" | "mood" | "menu" | "flavor";

type Props = {
  activePage: Page;
  bagCount: number;
  onNavigate: (page: Page) => void;
  onBag: () => void;
};

const tabs: { id: Page; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "mood", label: "Mood Scan" },
  { id: "menu", label: "Menu" },
  { id: "flavor", label: "Flavor Profile" },
];

export function FloatingNav({ activePage, bagCount, onNavigate, onBag }: Props) {
  return (
    <header className="floating-nav">
      <button className="brand-lockup" onClick={() => onNavigate("home")} aria-label="CraveOS home">
        <img className="brand-logo" src="./assets/craveos-logo.png" alt="CraveOS" />
      </button>
      <nav className="glass-pill nav-tabs" aria-label="Primary navigation">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={activePage === tab.id ? "active" : ""}
            onClick={() => onNavigate(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <button className="glass-pill bag-button" onClick={onBag}>
        <span className="bag-icon">▱</span> Bag ({bagCount})
      </button>
    </header>
  );
}
