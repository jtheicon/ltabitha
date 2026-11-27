import { useEffect, useRef, useState } from "react";
import type React from "react";

type Screen =
  | "home"
  | "collection"
  | "detail"
  | "booking"
  | "calendar"
  | "fitting"
  | "how"
  | "reviews"
  | "quiz"
  | "entourage"
  | "rentals";

type FitProfile = {
  bust: string;
  waist: string;
  height: string;
};

type MeasurementUnit = "in" | "cm";

function formatMeasurement(value: string, unit: MeasurementUnit) {
  const numbers = value.match(/\d+/g) || [];
  const measurement =
    unit === "cm"
      ? numbers.map((number) => Math.round(Number(number) * 2.54)).join("–")
      : numbers.join("–");
  return `${measurement} ${unit}`;
}

function formatCardMeasurement(value: string, unit: MeasurementUnit) {
  const measurement = formatMeasurement(value, unit);
  return unit === "in" ? measurement.replace(" in", '"') : measurement;
}

type Dress = {
  name: string;
  code: string;
  size: string;
  color: string;
  bust: string;
  waist: string;
  length: string;
  fee: string;
  image: string;
  position?: string;
  description: string;
  occasions: string[];
};

const images = {
  rose: "https://images.unsplash.com/photo-1730356231519-263178a1ee39?auto=format&fit=crop&w=1400&q=85",
  ivory: "https://images.unsplash.com/photo-1616639943825-e0fbad20a3d3?auto=format&fit=crop&w=1200&q=85",
  black: "https://images.unsplash.com/photo-1704137825256-21c08c0b5890?auto=format&fit=crop&w=1200&q=85",
  green: "https://images.unsplash.com/photo-1785354745594-c205b95004e2?auto=format&fit=crop&w=1200&q=85",
  blue: "https://images.unsplash.com/photo-1727293375491-f683bfcbe6ee?auto=format&fit=crop&w=1200&q=85",
  midnight: "https://images.unsplash.com/photo-1727293375476-5daaf1c9e80b?auto=format&fit=crop&w=1200&q=85",
};

const clientImages = [
  "https://images.unsplash.com/photo-1616639943825-e0fbad20a3d3?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1785354745594-c205b95004e2?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1727293375491-f683bfcbe6ee?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1730356231519-263178a1ee39?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1704137825256-21c08c0b5890?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1727293375476-5daaf1c9e80b?auto=format&fit=crop&w=900&q=85",
];

const dresses: Dress[] = [
  {
    name: "Elliana",
    code: "LT–001",
    size: "Small",
    color: "Ivory",
    bust: '32–34"',
    waist: '25–27"',
    length: '57"',
    fee: "₱ 2,800",
    image: images.ivory,
    description:
      "A fluid satin silhouette with a softly draped neckline, made for candlelit dinners and intimate celebrations.",
    occasions: ["Wedding Guest", "Photoshoot", "Birthday"],
  },
  {
    name: "Phyllis",
    code: "LT–002",
    size: "Medium",
    color: "Rouge",
    bust: '34–36"',
    waist: '27–29"',
    length: '59"',
    fee: "₱ 3,500",
    image: images.rose,
    position: "center 30%",
    description:
      "A romantic full-skirted statement gown with an elegant strapless line and graceful, storybook movement.",
    occasions: ["Debut", "Gala", "Birthday"],
  },
  {
    name: "Tabitha",
    code: "LT–003",
    size: "Small",
    color: "Black",
    bust: '32–34"',
    waist: '24–26"',
    length: '58"',
    fee: "₱ 3,200",
    image: images.black,
    description:
      "Delicate lace and a timeless column shape come together in a quietly dramatic evening silhouette.",
    occasions: ["Prom", "Gala", "Photoshoot"],
  },
  {
    name: "Aurelia",
    code: "LT–004",
    size: "Large",
    color: "Sage",
    bust: '37–39"',
    waist: '30–32"',
    length: '60"',
    fee: "₱ 2,900",
    image: images.green,
    description:
      "A refined sage gown with sculptural draping, designed to feel effortless from ceremony to last dance.",
    occasions: ["Wedding Guest", "Photoshoot", "Birthday"],
  },
  {
    name: "Celestine",
    code: "LT–005",
    size: "Medium",
    color: "Powder Blue",
    bust: '34–36"',
    waist: '27–29"',
    length: '58"',
    fee: "₱ 3,000",
    image: images.blue,
    description:
      "A modern romantic shape in powder blue, balancing a clean neckline with soft, feminine volume.",
    occasions: ["Prom", "Debut", "Wedding Guest"],
  },
  {
    name: "Margaux",
    code: "LT–006",
    size: "Large",
    color: "Midnight",
    bust: '37–39"',
    waist: '30–32"',
    length: '59"',
    fee: "₱ 3,300",
    image: images.midnight,
    description:
      "An after-dark gown with an elegant open line and liquid movement for a beautifully poised entrance.",
    occasions: ["Gala", "Prom", "Birthday"],
  },
];

function ArrowIcon({ direction = "right" }: { direction?: "right" | "left" }) {
  return (
    <svg
      aria-hidden="true"
      className={direction === "left" ? "rotate" : ""}
      viewBox="0 0 24 24"
    >
      <path d="M5 12h14M14 6l6 6-6 6" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className={`menu-icon ${open ? "is-open" : ""}`} aria-hidden="true">
      <i />
      <i />
    </span>
  );
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <button className="brand" onClick={onClick || (() => window.scrollTo({ top: 0 }))}>
      <span>Love, Tabitha</span>
      <small>Atelier</small>
    </button>
  );
}

function Header({
  screen,
  onNavigate,
}: {
  screen: Screen;
  onNavigate: (screen: Screen) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const navigate = (next: Screen) => {
    setMenuOpen(false);
    onNavigate(next);
  };

  return (
    <header
      ref={headerRef}
      className={`site-header ${screen !== "home" ? "header-solid" : ""}`}
    >
      <Brand onClick={() => navigate("home")} />
      <button
        className="menu-toggle"
        onClick={() => setMenuOpen((value) => !value)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
      >
        <span>{menuOpen ? "Close" : "Menu"}</span>
        <MenuIcon open={menuOpen} />
      </button>
      <nav className={`nav-panel ${menuOpen ? "is-open" : ""}`}>
        <div className="nav-inner">
          <p className="eyebrow">Explore the atelier</p>
          {[
            ["Home", "home"],
            ["Collection", "collection"],
            ["How to Rent", "how"],
            ["Fittings", "fitting"],
            ["Reviews", "reviews"],
          ].map(([label, target], index) => (
            <button
              className="nav-link"
              key={label}
              onClick={() => navigate(target as Screen)}
            >
              <span>0{index + 1}</span>
              {label}
            </button>
          ))}
          <p className="nav-note">Manila, Philippines · By appointment</p>
        </div>
      </nav>
    </header>
  );
}

function PillButton({
  children,
  variant = "dark",
  onClick,
  disabled = false,
}: {
  children: React.ReactNode;
  variant?: "dark" | "light" | "outline" | "pink";
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button className={`pill pill-${variant}`} onClick={onClick} disabled={disabled}>
      <span>{children}</span>
      <ArrowIcon />
    </button>
  );
}

function SectionTitle({
  overline,
  light,
  bold,
}: {
  overline: string;
  light: string;
  bold: string;
}) {
  return (
    <div className="section-title">
      <p className="eyebrow">{overline}</p>
      <h2>
        <span>{light}</span> <strong>{bold}</strong>
      </h2>
    </div>
  );
}

function DressCard({
  dress,
  onSelect,
  onReserve,
  compact = false,
  fit,
  measurementUnit,
}: {
  dress: Dress;
  onSelect: (dress: Dress) => void;
  onReserve: (dress: Dress) => void;
  compact?: boolean;
  fit?: "fits" | "snug";
  measurementUnit: MeasurementUnit;
}) {
  return (
    <article className={`dress-card ${compact ? "compact" : ""}`}>
      <div className="dress-image-wrap">
        <button className="dress-photo-button" onClick={() => onSelect(dress)}>
          <img
            src={dress.image}
            alt={`Model wearing the ${dress.name} gown`}
            style={{ objectPosition: dress.position }}
          />
        </button>
        <button className="reserve-pill" onClick={() => onReserve(dress)}>
          Check Availability
          <ArrowIcon />
        </button>
        {fit && (
          <span className={`fit-badge ${fit}`}>
            {fit === "fits" ? "Fits you" : "Might be snug"}
          </span>
        )}
      </div>
      <div className="dress-meta">
        <div>
          <button className="dress-name-button" onClick={() => onSelect(dress)}>
            <h3>{dress.name}</h3>
          </button>
          <p>
            {dress.size} · {dress.color}
          </p>
        </div>
        <strong>{dress.fee}</strong>
      </div>
      {!compact && (
        <div className="measurements">
          <span><small>Bust</small> <strong>{formatCardMeasurement(dress.bust, measurementUnit)}</strong></span>
          <span><small>Waist</small> <strong>{formatCardMeasurement(dress.waist, measurementUnit)}</strong></span>
          <span><small>Length</small> <strong>{formatCardMeasurement(dress.length, measurementUnit)}</strong></span>
        </div>
      )}
    </article>
  );
}

function MeasureRowIcon({ type }: { type: "bust" | "waist" | "length" }) {
  return (
    <svg className={`measure-row-icon ${type}`} viewBox="0 0 64 64" aria-hidden="true">
      <path className="measure-body" d="M25 12c0-6 3-9 7-9s7 3 7 9-3 9-7 9-7-3-7-9ZM25 21c-2 8-5 13-9 20l9 7M39 21c2 8 5 13 9 20l-9 7M26 21c2 8 1 16-1 24h14c-2-8-3-16-1-24M27 45l-3 16M37 45l3 16" />
      {type === "bust" && <path className="measure-accent" d="M22 29h20" />}
      {type === "waist" && <path className="measure-accent" d="M25 39h14" />}
      {type === "length" && <path className="measure-accent" d="M48 21v40" />}
    </svg>
  );
}

function SizeGuideContent({
  onSaveMeasurements,
  onScheduleFitting,
  returnDress,
  onReturnToDress,
  measurementUnit,
  onMeasurementUnitChange,
}: {
  onSaveMeasurements: () => void;
  onScheduleFitting: () => void;
  returnDress?: Dress | null;
  onReturnToDress?: () => void;
  measurementUnit: MeasurementUnit;
  onMeasurementUnitChange: (unit: MeasurementUnit) => void;
}) {
  const sizes =
    measurementUnit === "in"
      ? [
          ["Small", "32–34", "24–27", "56–58"],
          ["Medium", "34–36", "27–29", "57–59"],
          ["Large", "36–38", "29–31", "58–60"],
        ]
      : [
          ["Small", "81–86", "61–69", "142–147"],
          ["Medium", "86–91", "69–74", "145–150"],
          ["Large", "91–97", "74–79", "147–152"],
        ];
  const measurementRows: Array<["bust" | "waist" | "length", string, string]> = [
    ["bust", "Bust", "Measure around the fullest part of your chest."],
    ["waist", "Waist", "Measure around the narrowest part of your waist."],
    ["length", "Length", "Measure straight from your shoulder to the hem."],
  ];

  return (
    <section className="size-guide-inline section-pad tab-content-fade">
      <div className="size-guide-left">
        {returnDress && onReturnToDress && (
          <button className="detail-back-link" onClick={onReturnToDress}>
            <ArrowIcon direction="left" />
            Back to {returnDress.name}
          </button>
        )}
        <p className="eyebrow">Find your fit</p>
        <div className="size-guide-title-row">
          <h2>Size Guide</h2>
          <div className="unit-toggle" aria-label="Measurement unit">
            {(["in", "cm"] as MeasurementUnit[]).map((unit) => (
              <button
                className={measurementUnit === unit ? "active" : ""}
                onClick={() => onMeasurementUnitChange(unit)}
                key={unit}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>
        <p className="size-guide-intro">
          All measurements are in {measurementUnit === "in" ? "inches" : "centimeters"}. Compare with your own before booking.
        </p>
        <div className="size-chart measurement-fade" key={measurementUnit}>
          <div className="size-chart-row size-chart-head">
            <span>Size</span>
            <span>Bust ({measurementUnit})</span>
            <span>Waist ({measurementUnit})</span>
            <span>Length ({measurementUnit})</span>
          </div>
          {sizes.map((row) => (
            <div className="size-chart-row" key={row[0]}>
              {row.map((value) => <span key={value}>{value}</span>)}
            </div>
          ))}
        </div>
      </div>
      <div className="size-guide-right">
        <section className="how-measure">
          <p className="eyebrow">How to measure</p>
          {measurementRows.map(([type, title, copy]) => (
            <div className="how-measure-row" key={type}>
              <MeasureRowIcon type={type} />
              <div><strong>{title}</strong><p>{copy}</p></div>
            </div>
          ))}
        </section>
        <div className="size-tip">
          <TulipIcon />
          <p>Between sizes or broader upper back? Size up or book a fitting.</p>
        </div>
        <div className="size-guide-actions">
          <PillButton variant="dark" onClick={onSaveMeasurements}>Save My Measurements</PillButton>
          <PillButton variant="outline" onClick={onScheduleFitting}>Schedule a Fitting</PillButton>
        </div>
      </div>
    </section>
  );
}

function Home({
  onNavigate,
  onSelect,
  onReserve,
  onOccasion,
  measurementUnit,
}: {
  onNavigate: (screen: Screen) => void;
  onSelect: (dress: Dress) => void;
  onReserve: (dress: Dress) => void;
  onOccasion: (occasion: string) => void;
  measurementUnit: MeasurementUnit;
}) {
  const occasions = [
    ["Debut", images.rose],
    ["Wedding Guest", images.ivory],
    ["Prom", images.black],
    ["Gala", images.green],
    ["Photoshoot", images.blue],
    ["Birthday", images.midnight],
  ];

  return (
    <main>
      <section className="hero">
        <img src={images.rose} alt="Woman in an elegant rose gown" />
        <div className="hero-wash" />
        <div className="hero-copy">
          <p className="eyebrow">Dress rental studio · Manila</p>
          <h1>
            <span>Dress Rental</span>
            <strong>Studio</strong>
          </h1>
          <p className="hero-tagline">
            Your perfect look for every special moment starts here.
          </p>
          <div className="hero-actions">
            <PillButton variant="light" onClick={() => onNavigate("collection")}>
              View Collection
            </PillButton>
            <PillButton variant="outline" onClick={() => onNavigate("how")}>
              How to Rent
            </PillButton>
            <PillButton variant="outline" onClick={() => onNavigate("fitting")}>
              Schedule a Fitting
            </PillButton>
            <PillButton variant="pink" onClick={() => onNavigate("booking")}>
              Book Now
            </PillButton>
          </div>
        </div>
        <div className="scroll-note">
          <span />
          Scroll to discover
        </div>
      </section>

      <section className="intro section-pad">
        <div>
          <p className="eyebrow">The atelier</p>
          <p className="intro-copy">
            Beautifully <em>curated dresses</em> for your once-in-a-lifetime
            moments, without the once-in-a-lifetime price tag.
          </p>
          <p className="body-copy">
            Love, Tabitha is a slow fashion rental studio celebrating
            expressive femininity, thoughtful styling, and the joy of dressing
            up.
          </p>
        </div>
      </section>

      <section className="featured section-pad">
        <SectionTitle
          overline="The first collection"
          light="Curated"
          bold="Collection"
        />
        <div className="featured-scroll">
          {dresses.slice(0, 4).map((dress) => (
            <DressCard
              compact
              dress={dress}
              key={dress.code}
              onSelect={onSelect}
              onReserve={onReserve}
              measurementUnit={measurementUnit}
            />
          ))}
        </div>
        <PillButton variant="dark" onClick={() => onNavigate("collection")}>
          Explore all dresses
        </PillButton>
      </section>

      <section className="occasion section-pad">
        <SectionTitle
          overline="Find your moment"
          light="Shop by"
          bold="Occasion"
        />
        <div className="occasion-grid">
          {occasions.map(([name, image], index) => (
            <button
              className={`occasion-card occasion-${index + 1}`}
              key={name}
              onClick={() => onOccasion(name)}
            >
              <img src={image} alt="" />
              <span>
                {name}
                <ArrowIcon />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="closing">
        <p className="eyebrow">A dress for every story</p>
        <p>
          Wear the <em>moment.</em>
        </p>
        <PillButton variant="light" onClick={() => onNavigate("collection")}>
          Meet the collection
        </PillButton>
      </section>
    </main>
  );
}

function Collection({
  onSelect,
  onReserve,
  onNavigate,
  fitProfile,
  onSaveFit,
  initialFilter = "All",
  returnDress,
  onReturnToDress,
  measurementUnit,
  onMeasurementUnitChange,
  initialOccasion = "Debut",
}: {
  onSelect: (dress: Dress) => void;
  onReserve: (dress: Dress) => void;
  onNavigate: (screen: Screen) => void;
  fitProfile: FitProfile;
  onSaveFit: (profile: FitProfile) => void;
  initialFilter?: string;
  returnDress?: Dress | null;
  onReturnToDress?: () => void;
  measurementUnit: MeasurementUnit;
  onMeasurementUnitChange: (unit: MeasurementUnit) => void;
  initialOccasion?: string;
}) {
  const [filter, setFilter] = useState(initialFilter);
  const [fitDraft, setFitDraft] = useState(fitProfile);
  const [fitOpen, setFitOpen] = useState(false);
  const [onlyFits, setOnlyFits] = useState(false);
  const [lookbook, setLookbook] = useState(false);
  const [occasionFilter, setOccasionFilter] = useState(initialOccasion);
  const filters = ["All", "Small", "Medium", "Large", "Occasion", "Size Guide"];
  const occasions = ["Debut", "Wedding Guest", "Prom", "Gala", "Photoshoot", "Birthday"];

  useEffect(() => {
    setFilter(initialFilter);
    setOccasionFilter(initialOccasion);
  }, [initialFilter, initialOccasion]);

  useEffect(() => {
    if (initialFilter !== "Size Guide") return;
    const timer = window.setTimeout(() => {
      document.querySelector(".filter-bar")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [initialFilter]);

  const openFitProfile = () => {
    setFitOpen(true);
    window.setTimeout(() => {
      document.querySelector(".fit-profile-panel")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  };
  const hasFit = Boolean(fitProfile.bust && fitProfile.waist);
  const fitForDress = (dress: Dress): "fits" | "snug" => {
    const bustMax = Number(dress.bust.match(/\d+(?=")/g)?.at(-1) || 0);
    const waistMax = Number(dress.waist.match(/\d+(?=")/g)?.at(-1) || 0);
    return Number(fitProfile.bust) <= bustMax && Number(fitProfile.waist) <= waistMax
      ? "fits"
      : "snug";
  };
  const filtered =
    ["Small", "Medium", "Large"].includes(filter)
      ? dresses.filter((dress) => dress.size === filter)
      : filter === "Occasion"
        ? dresses.filter((dress) => dress.occasions.includes(occasionFilter))
      : dresses;
  const visible = onlyFits && hasFit
    ? filtered.filter((dress) => fitForDress(dress) === "fits")
    : filtered;

  return (
    <main className="inner-page">
      <section className="collection-heading section-pad">
        <p className="eyebrow">Elliana Tabitha Phyllis</p>
        <h1>
          <span>1st</span> <strong>Collection</strong>
        </h1>
        <p className="body-copy">
          Six silhouettes, lovingly chosen for every version of you.
        </p>
        <div className="collection-feature-actions">
          <button onClick={() => setFitOpen((value) => !value)}>My Fit Profile</button>
          <button onClick={() => onNavigate("quiz")}>Find Your Dress Quiz</button>
          <button onClick={() => onNavigate("entourage")}>Barkada Booking</button>
        </div>
      </section>
      {fitOpen && (
        <section className="fit-profile-panel">
          <div>
            <TulipIcon />
            <div><p className="eyebrow">My fit profile</p><h2>Save your measurements once.</h2></div>
          </div>
          <div className="fit-fields">
            {[
              ["bust", "Bust", "in"],
              ["waist", "Waist", "in"],
              ["height", "Height", "cm"],
            ].map(([field, label, unit]) => (
              <label key={field}>
                <span>{label}</span>
                <div>
                  <input
                    inputMode="decimal"
                    value={fitDraft[field as keyof FitProfile]}
                    onChange={(event) =>
                      setFitDraft((current) => ({ ...current, [field]: event.target.value }))
                    }
                    placeholder="—"
                  />
                  <small>{unit}</small>
                </div>
              </label>
            ))}
          </div>
          <PillButton variant="dark" onClick={() => { onSaveFit(fitDraft); setFitOpen(false); }}>
            Save My Fit
          </PillButton>
        </section>
      )}
      <div className="filter-bar">
        <div className="filter-scroll">
          {filters.map((item) => (
            <button
              className={`filter-chip ${filter === item ? "active" : ""}`}
              onClick={() => setFilter(item)}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>
        {filter === "Occasion" && (
          <div className="filter-scroll occasion-filter-row">
            {occasions.map((occasion) => (
              <button
                className={`filter-chip ${occasionFilter === occasion ? "active" : ""}`}
                onClick={() => setOccasionFilter(occasion)}
                key={occasion}
              >
                {occasion}
              </button>
            ))}
          </div>
        )}
        {filter !== "Size Guide" && (
          <div className="collection-view-tools">
            <label className={hasFit ? "" : "disabled"}>
              <input
                type="checkbox"
                checked={onlyFits}
                disabled={!hasFit}
                onChange={(event) => setOnlyFits(event.target.checked)}
              />
              <span />
              Show only dresses that fit me
            </label>
            <button className={lookbook ? "active" : ""} onClick={() => setLookbook((value) => !value)}>
              {lookbook ? "Grid view" : "Lookbook mode"}
            </button>
          </div>
        )}
      </div>
      {filter === "Size Guide" ? (
        <SizeGuideContent
          onSaveMeasurements={openFitProfile}
          onScheduleFitting={() => onNavigate("fitting")}
          returnDress={returnDress}
          onReturnToDress={onReturnToDress}
          measurementUnit={measurementUnit}
          onMeasurementUnitChange={onMeasurementUnitChange}
        />
      ) : lookbook ? (
        <section className="lookbook tab-content-fade" key={`lookbook-${filter}`}>
          {visible.map((dress, index) => (
            <article className="lookbook-page" key={dress.code}>
              <img src={dress.image} alt={`${dress.name} editorial look`} />
              <div className="lookbook-shade" />
              <div className="lookbook-copy">
                <p>Look 0{index + 1} · {dress.code}</p>
                <h2>{dress.name}</h2>
                <span>{dress.size} · {dress.color} · {dress.fee}</span>
                <button onClick={() => onSelect(dress)}>View this dress <ArrowIcon /></button>
              </div>
              <small>Swipe to turn the page</small>
            </article>
          ))}
        </section>
      ) : (
        <section className="collection-grid section-pad tab-content-fade" key={`grid-${filter}`}>
          {visible.map((dress) => (
            <DressCard
              dress={dress}
              fit={hasFit ? fitForDress(dress) : undefined}
              key={dress.code}
              onSelect={onSelect}
              onReserve={onReserve}
              measurementUnit={measurementUnit}
            />
          ))}
        </section>
      )}
      <section className="collection-help">
        <p className="eyebrow">Not sure about your fit?</p>
        <h2>Let’s find your perfect dress, together.</h2>
        <PillButton variant="dark" onClick={() => onNavigate("fitting")}>Schedule a fitting</PillButton>
      </section>
    </main>
  );
}

function Detail({
  dress,
  onBack,
  onBook,
  onSizeGuide,
  onFitting,
  measurementUnit,
}: {
  dress: Dress;
  onBack: () => void;
  onBook: () => void;
  onSizeGuide: () => void;
  onFitting: () => void;
  measurementUnit: MeasurementUnit;
}) {
  const [gallery, setGallery] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const galleryImages = [
    {
      src: dress.image,
      alt: `Full look of the ${dress.name} gown`,
    },
    {
      src: "https://images.unsplash.com/photo-1616249899793-4b6a9532aa9c?auto=format&fit=crop&w=1200&q=85",
      alt: `Fabric detail of the ${dress.name} gown`,
    },
    {
      src: "https://images.unsplash.com/photo-1739961653342-8770164f9bcf?auto=format&fit=crop&w=1200&q=85",
      alt: `Back view of the ${dress.name} gown`,
    },
  ];

  return (
    <main className="inner-page detail-page">
      <section className="detail-layout">
        <div className="detail-photos">
          <div className="detail-photos-desktop">
            <div className="detail-carousel-main">
              <img
                key={gallery}
                src={galleryImages[gallery].src}
                alt={galleryImages[gallery].alt}
              />
              <button
                className="detail-carousel-arrow previous"
                onClick={() =>
                  setGallery((current) =>
                    current === 0 ? galleryImages.length - 1 : current - 1,
                  )
                }
                aria-label="Previous photo"
              >
                <ArrowIcon direction="left" />
              </button>
              <button
                className="detail-carousel-arrow next"
                onClick={() =>
                  setGallery((current) => (current + 1) % galleryImages.length)
                }
                aria-label="Next photo"
              >
                <ArrowIcon />
              </button>
              <span className="detail-carousel-count">
                0{gallery + 1} / 0{galleryImages.length}
              </span>
            </div>
            <div className="detail-thumbnails">
              {galleryImages.map((image, index) => (
                <button
                  className={gallery === index ? "active" : ""}
                  onClick={() => setGallery(index)}
                  aria-label={`View ${image.alt}`}
                  key={image.src}
                >
                  <img src={image.src} alt="" />
                </button>
              ))}
            </div>
          </div>
          <div
            className="detail-photo-mobile"
            onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
            onTouchEnd={(event) => {
              if (touchStart === null) return;
              const distance = touchStart - event.changedTouches[0].clientX;
              if (Math.abs(distance) > 40) {
                setGallery((current) =>
                  distance > 0
                    ? Math.min(current + 1, galleryImages.length - 1)
                    : Math.max(current - 1, 0),
                );
              }
              setTouchStart(null);
            }}
          >
            <img
              key={gallery}
              src={galleryImages[gallery].src}
              alt={galleryImages[gallery].alt}
            />
            <div className="detail-dots" aria-label="Dress photo selection">
              {galleryImages.map((image, index) => (
                <button
                  className={gallery === index ? "active" : ""}
                  onClick={() => setGallery(index)}
                  aria-label={`View photo ${index + 1}`}
                  key={image.src}
                />
              ))}
            </div>
          </div>
        </div>
        <aside className="detail-info-sticky">
          <button className="detail-back-link" onClick={onBack}>
            <ArrowIcon direction="left" />
            Back to Collection
          </button>
          <p className="eyebrow">{dress.code} · Elliana Tabitha Phyllis 1st Collection</p>
          <div className="detail-name-price">
            <h1>{dress.name}</h1>
            <strong>{dress.fee}</strong>
          </div>
          <p className="detail-size-color">{dress.size} · {dress.color}</p>
          <p className="detail-description">{dress.description}</p>
          <div className="tabitha-note">
            <TulipIcon />
            <div>
              <p className="eyebrow">A note from Tabitha</p>
              <p>
                “I chose {dress.name} for the way she moves—quietly at first,
                then all at once. Wear her when you want to feel remembered.”
              </p>
            </div>
          </div>
          <div className="detail-measures">
            <p className="eyebrow">The fit</p>
            <div>
              <span>Bust <strong>{formatMeasurement(dress.bust, measurementUnit)}</strong></span>
              <span>Waist <strong>{formatMeasurement(dress.waist, measurementUnit)}</strong></span>
              <span>Length <strong>{formatMeasurement(dress.length, measurementUnit)}</strong></span>
            </div>
          </div>
          <div className="perfect-for">
            <p className="eyebrow">Perfect for</p>
            <div>
              {["Debuts", "Gala nights", "Formal weddings", "Editorial shoots"].map(
                (tag) => <span key={tag}>{tag}</span>,
              )}
            </div>
          </div>
          <div className="detail-actions">
            <PillButton variant="dark" onClick={onBook}>Check Availability</PillButton>
            <PillButton
              variant="outline"
              onClick={onFitting}
            >
              Schedule a Fitting
            </PillButton>
          </div>
          <button className="detail-size-guide-link" onClick={onSizeGuide}>View Size Guide</button>
          <div className="worn-strip">
            <div>
              <p className="eyebrow">Worn by real clients</p>
              <span>See how she comes alive beyond the studio.</span>
            </div>
            <div>
              {clientImages.slice(0, 4).map((image, index) => (
                <span key={image}>
                  <img src={image} alt={`Client wearing ${dress.name} ${index + 1}`} />
                </span>
              ))}
            </div>
          </div>
        </aside>
      </section>
      <div className="detail-mobile-bar">
        <div><span>3-day rental</span><strong>{dress.fee}</strong></div>
        <button onClick={onBook}>Check Availability</button>
      </div>
    </main>
  );
}

function TulipIcon() {
  return (
    <svg className="tulip-icon" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 24c-8-1-12-6-12-14 6 1 10 4 12 9 2-5 6-8 12-9 0 8-4 13-12 14Z" />
      <path d="M24 20v19M24 31c-5-4-9-4-13-2 3 5 7 7 13 6M24 29c5-4 9-4 13-2-3 5-7 7-13 6" />
    </svg>
  );
}

function MeasureIllustration() {
  return (
    <svg className="measure-illustration" viewBox="0 0 240 250" aria-label="How to measure a dress">
      <path className="figure-line" d="M120 24c-16 0-25 13-25 28 0 14 9 25 25 25s25-11 25-25c0-15-9-28-25-28Z" />
      <path className="figure-line" d="M103 75c-7 15-18 29-28 45l27 17-10 88M137 75c7 15 18 29 28 45l-27 17 10 88M104 75c4 22 2 42-2 62h36c-4-20-6-40-2-62M102 137l-7 88M138 137l7 88" />
      <path className="measure-line" d="M92 92h56" />
      <path className="measure-line" d="M100 126h40" />
      <path className="measure-line" d="M158 78v147" />
      <circle cx="92" cy="92" r="3" />
      <circle cx="148" cy="92" r="3" />
      <circle cx="100" cy="126" r="3" />
      <circle cx="140" cy="126" r="3" />
      <text x="22" y="96">BUST</text>
      <text x="20" y="130">WAIST</text>
      <text x="170" y="154">LENGTH</text>
    </svg>
  );
}

const bookingLabels = [
  "Welcome",
  "Service area",
  "Step one",
  "Step two",
  "Step three",
  "Step four",
  "Step five",
  "Review",
  "Received",
];

function TulipProgress({ stage }: { stage: number }) {
  const bloom = stage < 2 ? 0 : Math.min(5, stage - 1);
  return (
    <div className={`tulip-progress bloom-${bloom}`}>
      <span>Step {Math.max(1, bloom)} of 5</span>
      <svg viewBox="0 0 180 64" aria-label={`Tulip booking progress, step ${Math.max(1, bloom)} of 5`}>
        <path className="progress-ground" d="M8 53h164" />
        <path className="progress-stem" d="M90 54V27" />
        <path className="progress-leaf leaf-left" d="M90 44c-14-12-25-8-30-3 8 10 18 13 30 8" />
        <path className="progress-leaf leaf-right" d="M90 39c13-11 23-7 28-2-7 9-16 12-28 8" />
        <path className="progress-bud" d="M90 29c-7-5-9-13-5-21 3 2 5 5 5 9 1-4 4-7 7-9 3 8 1 16-7 21Z" />
        <path className="progress-petal petal-left" d="M90 29c-11-1-17-8-16-19 8 1 13 5 16 12" />
        <path className="progress-petal petal-right" d="M90 29c11-1 17-8 16-19-8 1-13 5-16 12" />
        {[1, 2, 3, 4, 5].map((step, index) => (
          <circle className={step <= bloom ? "done" : ""} cx={20 + index * 35} cy="53" r="3" key={step} />
        ))}
      </svg>
    </div>
  );
}

function BookingShell({
  stage,
  children,
  onBack,
  backLabel = "Back",
}: {
  stage: number;
  children: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
}) {
  return (
    <main className="booking-page">
      <section className="booking-card">
        <div className="booking-progress" aria-label={`Booking progress: ${stage + 1} of 9`}>
          <span>
            {stage >= 2 && stage <= 6
              ? `${String(stage - 1).padStart(2, "0")} / 05`
              : bookingLabels[stage]}
          </span>
          <TulipProgress stage={stage} />
        </div>
        {onBack && (
          <button className="booking-back" onClick={onBack}>
            <ArrowIcon direction="left" />
            {backLabel}
          </button>
        )}
        <div className="booking-heading">
          <TulipIcon />
          <p className="eyebrow">{bookingLabels[stage]}</p>
        </div>
        {children}
      </section>
    </main>
  );
}

function BookingFlow({
  initialDress,
  initialStage = 0,
  onCollection,
  onCalendar,
  onFitting,
  onHome,
  onEntourage,
  onRentals,
  onBackToDress,
  onDressChange,
  measurementUnit,
}: {
  initialDress: Dress;
  initialStage?: number;
  onCollection: () => void;
  onCalendar: () => void;
  onFitting: () => void;
  onHome: () => void;
  onEntourage: () => void;
  onRentals: () => void;
  onBackToDress: () => void;
  onDressChange: (dress: Dress) => void;
  measurementUnit: MeasurementUnit;
}) {
  const [stage, setStage] = useState(initialStage);
  const [selected, setSelected] = useState(initialDress);
  const [sort, setSort] = useState("Featured");
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [checkedDate, setCheckedDate] = useState("");
  const [alternativeAvailable, setAlternativeAvailable] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState("lalamove");
  const [extend, setExtend] = useState("no");
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    mobile: "",
    email: "",
    payment: "GCash",
    address: "",
    event: "",
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stage]);

  const next = () => setStage((value) => Math.min(value + 1, 8));
  const back = () => setStage((value) => Math.max(value - 1, 0));
  const rentalFee = Number(selected.fee.replace(/\D/g, ""));
  const toDateValue = (value: Date) => {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const addDays = (value: string, days: number) => {
    if (!value) return "";
    const result = new Date(`${value}T12:00:00`);
    result.setDate(result.getDate() + days);
    return toDateValue(result);
  };
  const formatDate = (value: string) =>
    value
      ? new Date(`${value}T12:00:00`).toLocaleDateString("en-PH", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      : "";
  const today = toDateValue(new Date());
  const totalRentalDays =
    pickupDate && returnDate
      ? Math.max(
          1,
          Math.round(
            (new Date(`${returnDate}T12:00:00`).getTime() -
              new Date(`${pickupDate}T12:00:00`).getTime()) /
              86400000,
          ) + 1,
        )
      : 3;
  const extensionDays = extend === "yes" ? Math.max(0, totalRentalDays - 3) : 0;
  const extensionFee = extensionDays * 150;
  const standardReturnDate = pickupDate ? addDays(pickupDate, 2) : "";
  const pickupError =
    pickupDate && pickupDate < today
      ? "Please choose a pickup date from today onward."
      : pickupDate && date && pickupDate > date
        ? "Pickup date must be on or before your event date."
        : "";
  const returnError =
    returnDate && pickupDate && returnDate < pickupDate
      ? "Return date can't be before your pickup date."
      : extend === "no" && returnDate && pickupDate && totalRentalDays > 3
        ? `Your return date is beyond the standard 3-day rental. Please choose a date on or before ${formatDate(standardReturnDate)}, or select YES to extend.`
        : extend === "yes" && returnDate && pickupDate && totalRentalDays > 7
          ? "For rentals longer than 7 days, please message us on Facebook."
          : "";
  const rentalDatesValid = Boolean(
    pickupDate && returnDate && !pickupError && !returnError,
  );
  const securityDeposit = 1000;
  const total = rentalFee + extensionFee + securityDeposit;
  const formComplete = Boolean(
    form.firstName.trim() &&
    form.lastName.trim() &&
    form.mobile.trim() &&
    form.email.trim() &&
    form.address.trim() &&
    form.event.trim(),
  );
  const pesos = (value: number) =>
    `₱ ${value.toLocaleString("en-PH", { minimumFractionDigits: 0 })}`;
  const unavailable =
    Boolean(checkedDate) &&
    !alternativeAvailable &&
    (checkedDate.endsWith("-14") || checkedDate.endsWith("-21"));
  const filteredDresses = [...dresses]
    .filter((dress) =>
      `${dress.name} ${dress.size} ${dress.color} ${dress.description}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    )
    .sort((a, b) => {
      if (sort === "Price: low to high") {
        return Number(a.fee.replace(/\D/g, "")) - Number(b.fee.replace(/\D/g, ""));
      }
      if (sort === "Name") return a.name.localeCompare(b.name);
      return 0;
    });

  if (stage === 0) {
    return (
      <BookingShell stage={stage}>
        <h1 className="booking-title">Welcome to <em>Love, Tabitha</em></h1>
        <p className="booking-intro">
          Let’s find the dress for your moment. Before we begin, have these little details ready.
        </p>
        <ul className="ready-list">
          {[
            ["Your dress name", "A favorite from our collection"],
            ["Your event date", "For our three-day rental window"],
            ["A measuring tape", "To double-check your perfect fit"],
            ["The Lalamove app", "For same-day delivery and return"],
          ].map(([title, note], index) => (
            <li key={title}>
              <span>0{index + 1}</span>
              <div><strong>{title}</strong><small>{note}</small></div>
              <i>✓</i>
            </li>
          ))}
        </ul>
        <div className="booking-actions">
          <PillButton variant="dark" onClick={next}>Start Booking</PillButton>
          <PillButton variant="outline" onClick={onCalendar}>Booked Dresses Calendar</PillButton>
          <PillButton variant="outline" onClick={onEntourage}>Book for a Barkada</PillButton>
          <PillButton variant="outline" onClick={onCollection}>Our Collection</PillButton>
        </div>
      </BookingShell>
    );
  }

  if (stage === 1) {
    return (
      <BookingShell stage={stage} onBack={back}>
        <h1 className="booking-title">Is your event within our <em>service area?</em></h1>
        <p className="booking-intro">
          We currently accept bookings from the following areas:
        </p>
        <div className="area-list">
          {["Metro Manila", "Cavite", "Laguna", "Rizal", "Bulacan"].map((area) => (
            <span key={area}>{area}</span>
          ))}
        </div>
        <div className="delivery-note">
          <strong>Same-day Lalamove delivery only.</strong>
          <p>Delivery and return fees are arranged and shouldered by the renter.</p>
        </div>
        <div className="booking-actions">
          <PillButton variant="dark" onClick={next}>Yes, Proceed</PillButton>
        </div>
      </BookingShell>
    );
  }

  if (stage === 2) {
    return (
      <BookingShell stage={stage} onBack={back}>
        <h1 className="booking-title">Select <em>your dress</em></h1>
        <p className="booking-intro">Choose the silhouette you’d love to wear for your special date.</p>
        <div className="booking-tools">
          <label className="booking-search">
            <span>Search</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Size, color or event"
            />
          </label>
          <label className="booking-select">
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option>Featured</option>
              <option>Price: low to high</option>
              <option>Name</option>
            </select>
          </label>
        </div>
        <div className="booking-dress-list">
          {filteredDresses.map((dress) => (
            <article className="booking-dress" key={dress.code}>
              <img src={dress.image} alt={`${dress.name} gown`} />
              <div className="booking-dress-copy">
                <div className="booking-dress-title">
                  <h2>{dress.name}</h2>
                  <strong>{dress.fee}</strong>
                </div>
                <p>{dress.size} · {dress.color}</p>
                <div className="booking-specs">
                  <span>Bust <strong>{formatMeasurement(dress.bust, measurementUnit)}</strong></span>
                  <span>Waist <strong>{formatMeasurement(dress.waist, measurementUnit)}</strong></span>
                  <span>Length <strong>{formatMeasurement(dress.length, measurementUnit)}</strong></span>
                </div>
                <small>Best for · Debuts, weddings & gala evenings</small>
                <button
                  className="mini-pill"
                  onClick={() => {
                    setSelected(dress);
                    onDressChange(dress);
                    next();
                  }}
                >
                  Check Availability <ArrowIcon />
                </button>
              </div>
            </article>
          ))}
        </div>
      </BookingShell>
    );
  }

  if (stage === 3) {
    const alternatives = dresses.filter((dress) => dress.code !== selected.code).slice(0, 3);
    return (
      <BookingShell
        stage={stage}
        onBack={initialStage === 3 ? onBackToDress : back}
        backLabel={initialStage === 3 ? "Back to dress" : "Back"}
      >
        <h1 className="booking-title">Check <em>availability</em></h1>
        <div className="selected-summary">
          <img src={selected.image} alt={`${selected.name} gown`} />
          <div>
            <p className="eyebrow">Your selected dress</p>
            <div className="selected-summary-title">
              <h2>{selected.name}</h2>
              <strong>{selected.fee}</strong>
            </div>
            <span>{selected.size} · {selected.color}</span>
            <div className="selected-summary-specs">
              <span>Bust <strong>{formatMeasurement(selected.bust, measurementUnit)}</strong></span>
              <span>Waist <strong>{formatMeasurement(selected.waist, measurementUnit)}</strong></span>
              <span>Length <strong>{formatMeasurement(selected.length, measurementUnit)}</strong></span>
            </div>
            <button className="change-dress" onClick={() => setStage(2)}>Change dress</button>
          </div>
        </div>
        <label className="date-field">
          <span>When is your event?</span>
          <input
            type="date"
            min={new Date().toISOString().slice(0, 10)}
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setCheckedDate("");
              setAlternativeAvailable(false);
            }}
          />
          <small>Your rental begins one day before your event.</small>
        </label>
        {!checkedDate && (
          <div className="booking-actions availability-check-action">
            <PillButton
              variant="dark"
              disabled={!date}
              onClick={() => {
                if (date) setCheckedDate(date);
              }}
            >
              Check Availability
            </PillButton>
          </div>
        )}
        {checkedDate && !unavailable && (
          <>
            <div className="availability-result available">
              <span>✓</span>
              <div><strong>Available</strong><p>For the standard 3-day rental.</p></div>
            </div>
            <div className="booking-actions">
              <PillButton variant="dark" onClick={next}>Proceed with Booking</PillButton>
            </div>
          </>
        )}
        {checkedDate && unavailable && (
          <div className="unavailable-wrap">
            <div className="availability-result unavailable">
              <span>×</span>
              <div><strong>Already booked on this date</strong><p>Choose one of these similar available dresses.</p></div>
            </div>
            <div className="suggestion-row">
              {alternatives.map((dress) => (
                <button
                  key={dress.code}
                  onClick={() => {
                    setSelected(dress);
                    onDressChange(dress);
                    setAlternativeAvailable(true);
                  }}
                >
                  <img src={dress.image} alt="" />
                  <span>{dress.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <p className="date-demo-note">Prototype tip: choose the 14th or 21st to preview an unavailable date.</p>
      </BookingShell>
    );
  }

  if (stage === 4) return (
    <BookingShell stage={stage} onBack={back}>
      <h1 className="booking-title">Double-check <em>your size</em></h1>
      <div className="size-summary">
        <div>
          <p className="eyebrow">{selected.name} measurements</p>
          <h2>{selected.size}</h2>
        </div>
        <div className="size-numbers">
          <span>Bust <strong>{formatMeasurement(selected.bust, measurementUnit)}</strong></span>
          <span>Waist <strong>{formatMeasurement(selected.waist, measurementUnit)}</strong></span>
          <span>Length <strong>{formatMeasurement(selected.length, measurementUnit)}</strong></span>
        </div>
      </div>
      <div className="measure-guide">
        <MeasureIllustration />
        <div>
          <p className="eyebrow">How to measure</p>
          <ol>
            <li><strong>Bust</strong><span>Around the fullest part, keeping the tape level.</span></li>
            <li><strong>Waist</strong><span>Around your natural waist without pulling tight.</span></li>
            <li><strong>Length</strong><span>From shoulder to hem, wearing your event shoes.</span></li>
          </ol>
        </div>
      </div>
      <div className="fit-warning">
        <strong>Please measure with care.</strong>
        <p>Payment is non-refundable if the dress doesn’t fit because size wasn’t checked.</p>
      </div>
      <div className="sizing-tip">
        <TulipIcon />
        <div><strong>Atelier sizing tip</strong><p>If you’re between sizes, allow at least 1–2 inches of ease and schedule a fitting for peace of mind.</p></div>
      </div>
      <div className="booking-actions">
        <PillButton variant="outline" onClick={onFitting}>Schedule a Fitting</PillButton>
        <PillButton variant="dark" onClick={next}>Yes, It Fits My Measurements</PillButton>
        <PillButton variant="outline" onClick={() => setStage(2)}>Choose Another Dress</PillButton>
      </div>
    </BookingShell>
  );

  if (stage === 5) {
    return (
      <BookingShell stage={stage} onBack={back}>
        <h1 className="booking-title">Delivery & <em>rental period</em></h1>
        <p className="booking-intro">Choose how your dress will travel, then confirm your rental dates.</p>
        <div className="radio-card-group">
          <label className={`radio-card ${deliveryMethod === "lalamove" ? "selected" : ""}`}>
            <input
              type="radio"
              name="delivery"
              checked={deliveryMethod === "lalamove"}
              onChange={() => setDeliveryMethod("lalamove")}
            />
            <span className="radio-dot" />
            <div>
              <strong>I’ll arrange and pay Lalamove pickup & return</strong>
              <small>Book your rider only after the studio confirms readiness.</small>
            </div>
          </label>
          <label className={`radio-card ${deliveryMethod === "pickup" ? "selected" : ""}`}>
            <input
              type="radio"
              name="delivery"
              checked={deliveryMethod === "pickup"}
              onChange={() => setDeliveryMethod("pickup")}
            />
            <span className="radio-dot" />
            <div>
              <strong>I’ll pick up myself</strong>
              <small>Studio pickup by confirmed appointment only.</small>
            </div>
          </label>
        </div>
        {deliveryMethod === "pickup" && (
          <div className="studio-pin">
            <span>⌖</span>
            <div><strong>Love, Tabitha Atelier</strong><p>Silang, Cavite · Exact pin shared after confirmation</p></div>
          </div>
        )}
        <div className="extend-question">
          <p className="eyebrow">Extend beyond 3 days?</p>
          <div>
            {["no", "yes"].map((value) => (
              <button
                className={extend === value ? "active" : ""}
                onClick={() => {
                  setExtend(value);
                  if (value === "no" && pickupDate) {
                    setReturnDate(addDays(pickupDate, 2));
                  }
                }}
                key={value}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        <div className="date-pair">
          <label className={`date-field ${pickupError ? "field-error" : ""}`}>
            <span>Pickup date</span>
            <div className="date-input-wrap">
              <input
                type="date"
                value={pickupDate}
                min={today}
                max={date || undefined}
                aria-invalid={Boolean(pickupError)}
                onChange={(event) => {
                  const value = event.target.value;
                  setPickupDate(value);
                  if (extend === "no") setReturnDate(addDays(value, 2));
                }}
              />
              {pickupError && <span className="date-error-icon">!</span>}
            </div>
            {pickupError && <small className="date-error-message">{pickupError}</small>}
          </label>
          <label className={`date-field ${returnError ? "field-error" : ""}`}>
            <span>Return date</span>
            <div className="date-input-wrap">
              <input
                type="date"
                value={returnDate}
                min={pickupDate || today}
                max={extend === "no" ? standardReturnDate || undefined : undefined}
                aria-invalid={Boolean(returnError)}
                onChange={(event) => setReturnDate(event.target.value)}
              />
              {returnError && <span className="date-error-icon">!</span>}
            </div>
            {returnError && <small className="date-error-message">{returnError}</small>}
            {extend === "no" && returnError.includes("standard 3-day") && (
              <button className="switch-extension" onClick={() => setExtend("yes")}>
                Switch to extension
              </button>
            )}
          </label>
        </div>
        <div className="rental-summary">
          <div><span>Standard rental</span><strong>3 days</strong></div>
          <div><span>Extension</span><strong>{extensionDays} day{extensionDays === 1 ? "" : "s"}</strong></div>
          <div><span>Extension fee</span><strong>{pesos(extensionFee)}</strong></div>
          <small>Extensions are charged at ₱150 per additional day.</small>
        </div>
        <div className="booking-actions">
          <PillButton variant="dark" onClick={next} disabled={!rentalDatesValid}>
            Continue to Booking Form
          </PillButton>
        </div>
      </BookingShell>
    );
  }

  if (stage === 6) {
    const updateForm = (field: keyof typeof form, value: string) =>
      setForm((current) => ({ ...current, [field]: value }));
    return (
      <BookingShell stage={stage} onBack={back}>
        <h1 className="booking-title">Your booking <em>details</em></h1>
        <p className="booking-intro">Tell us where to reach you and how you’d like to settle your booking.</p>
        <div className="booking-form">
          <label>
            <span>First name</span>
            <input value={form.firstName} onChange={(event) => updateForm("firstName", event.target.value)} placeholder="First name" />
          </label>
          <label>
            <span>Last name</span>
            <input value={form.lastName} onChange={(event) => updateForm("lastName", event.target.value)} placeholder="Last name" />
          </label>
          <p className="form-helper">Please use your real full name for booking verification.</p>
          <label>
            <span>Mobile number</span>
            <input value={form.mobile} onChange={(event) => updateForm("mobile", event.target.value)} placeholder="+63 9XX XXX XXXX" inputMode="tel" />
          </label>
          <label>
            <span>Email address</span>
            <input value={form.email} onChange={(event) => updateForm("email", event.target.value)} placeholder="you@email.com" type="email" />
          </label>
          <label className="form-wide">
            <span>Payment method</span>
            <select value={form.payment} onChange={(event) => updateForm("payment", event.target.value)}>
              <option>GCash</option>
              <option>Maya</option>
              <option>Bank Transfer</option>
            </select>
          </label>
          <label className="form-wide">
            <span>Complete address</span>
            <textarea value={form.address} onChange={(event) => updateForm("address", event.target.value)} placeholder="House, street, barangay, city and landmark" />
          </label>
          <label className="form-wide">
            <span>Event or occasion</span>
            <input value={form.event} onChange={(event) => updateForm("event", event.target.value)} placeholder="Debut, wedding, gala..." />
          </label>
        </div>
        <div className="fee-summary">
          <p className="eyebrow">Fee summary</p>
          <div><span>Dress rental</span><strong>{pesos(rentalFee)}</strong></div>
          <div><span>Extension fee</span><strong>{pesos(extensionFee)}</strong></div>
          <div>
            <span>Security deposit <small>Refundable upon return</small></span>
            <strong>{pesos(securityDeposit)}</strong>
          </div>
          <div className="fee-total"><span>Total</span><strong>{pesos(total)}</strong></div>
        </div>
        <div className="booking-actions">
          <PillButton variant="dark" onClick={next} disabled={!formComplete}>Review Booking</PillButton>
        </div>
      </BookingShell>
    );
  }

  if (stage === 7) {
    return (
      <BookingShell stage={stage} onBack={back}>
        <h1 className="booking-title">Review your <em>booking</em></h1>
        <p className="booking-intro">One last look before we send your request to the atelier.</p>
        <div className="receipt">
          <div className="receipt-brand"><Brand /><span>Booking request</span></div>
          {[
            ["Dress", `${selected.name} · ${selected.size} · ${selected.color}`],
            ["Event date", date || "To be confirmed"],
            ["Rental period", `${pickupDate || "TBC"} — ${returnDate || "TBC"}`],
            ["Delivery", deliveryMethod === "lalamove" ? "Lalamove pickup & return" : "Studio pickup"],
            ["Guest", `${form.firstName || "First"} ${form.lastName || "Last"}`],
            ["Contact", `${form.mobile} · ${form.email}`],
            ["Address", form.address],
            ["Event", form.event || "Special occasion"],
            ["Payment", form.payment],
          ].map(([label, value]) => (
            <div className="receipt-row" key={label}><span>{label}</span><strong>{value}</strong></div>
          ))}
          <div className="receipt-total"><span>Total due</span><strong>{pesos(total)}</strong></div>
          <small>Includes a {pesos(securityDeposit)} refundable security deposit.</small>
        </div>
        <div className="booking-actions">
          <PillButton variant="dark" onClick={next}>Submit Booking Request</PillButton>
          <PillButton variant="outline" onClick={() => setStage(6)}>Edit Details</PillButton>
        </div>
      </BookingShell>
    );
  }

  return (
    <BookingShell stage={stage}>
      <div className={`love-envelope ${envelopeOpen ? "open" : ""}`}>
        <button
          className="envelope-front"
          onClick={() => setEnvelopeOpen(true)}
          aria-label="Open your letter from Love, Tabitha"
        >
          <span className="envelope-flap" />
          <span className="wax-seal"><TulipIcon /></span>
          <strong>For {form.firstName || "you"}, with love</strong>
          <small>Tap to open</small>
        </button>
        <div className="love-letter">
          <div className="letter-flowers"><TulipIcon /><TulipIcon /></div>
          <p className="received-label">Booking request received</p>
          <h2>Dear {form.firstName || "Beautiful"},</h2>
          <p>
            Your dress is waiting for you. We’ve tucked away your request for
            <strong> {selected.name}</strong> and will carefully check every
            detail before we say yes to your date.
          </p>
          <p>
            This isn’t confirmed just yet. Please screenshot this letter and
            send it to our Facebook page with your full name.
          </p>
          <div className="letter-signoff"><span>Love,</span><strong>Tabitha</strong></div>
          <div className="letter-seal"><TulipIcon /></div>
        </div>
      </div>
      {envelopeOpen && (
        <>
          <div className="pending-pill">Pending admin confirmation</div>
          <div className="request-summary">
            <img src={selected.image} alt={`${selected.name} gown`} />
            <div>
              <p className="eyebrow">Your request</p>
              <h2>{selected.name}</h2>
              <span>{date || "Event date to confirm"}</span>
              <strong>{pesos(total)}</strong>
            </div>
          </div>
        </>
      )}
      <div className="booking-actions">
        <PillButton variant="dark" onClick={() => window.open("https://facebook.com", "_blank")}>Message Us on Facebook</PillButton>
        <PillButton variant="outline" onClick={onRentals}>View My Rentals</PillButton>
        <PillButton variant="outline" onClick={onHome}>Back to Home</PillButton>
      </div>
    </BookingShell>
  );
}

function SignaturePage({
  page,
  onNavigate,
  onSelect,
}: {
  page: "quiz" | "entourage" | "rentals";
  onNavigate: (screen: Screen) => void;
  onSelect: (dress: Dress) => void;
}) {
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [groupType, setGroupType] = useState("Debut");
  const [groupDate, setGroupDate] = useState("");
  const [groupDresses, setGroupDresses] = useState<string[]>([dresses[0].code]);
  const [groupSubmitted, setGroupSubmitted] = useState(false);
  const quiz = [
    ["What are we dressing for?", ["Debut", "Wedding", "Prom", "Gala"]],
    ["Choose your color mood.", ["Soft & luminous", "Bold romance", "After dark", "Garden calm"]],
    ["Your dream silhouette?", ["Fluid satin", "Full ballgown", "Sleek column", "Softly draped"]],
    ["Your rental budget?", ["Under ₱3,000", "₱3,000–₱3,300", "Up to ₱3,500", "Show me the one"]],
  ];

  if (page === "quiz") {
    const recommendations = answers.includes("Bold romance")
      ? [dresses[1], dresses[2], dresses[5]]
      : answers.includes("Soft & luminous")
        ? [dresses[0], dresses[4], dresses[3]]
        : [dresses[2], dresses[5], dresses[0]];
    const answer = (value: string) => {
      setAnswers((current) => [...current.slice(0, quizStep), value]);
      setQuizStep((current) => current + 1);
    };
    return (
      <main className="signature-page">
        <section className="signature-card quiz-card">
          <div className="signature-top"><TulipIcon /><p className="eyebrow">Find your dress</p></div>
          {quizStep < quiz.length ? (
            <>
              <div className="quiz-progress">
                {quiz.map((_, index) => <i className={index <= quizStep ? "active" : ""} key={index} />)}
              </div>
              <span className="quiz-count">Question 0{quizStep + 1} / 04</span>
              <h1>{quiz[quizStep][0] as string}</h1>
              <div className="quiz-options">
                {(quiz[quizStep][1] as string[]).map((option, index) => (
                  <button onClick={() => answer(option)} key={option}>
                    <span>0{index + 1}</span>{option}<ArrowIcon />
                  </button>
                ))}
              </div>
              {quizStep > 0 && <button className="quiz-back" onClick={() => setQuizStep((value) => value - 1)}>Back one question</button>}
            </>
          ) : (
            <div className="quiz-results">
              <p className="eyebrow">Your edit is ready</p>
              <h1>Three dresses, <em>chosen for you.</em></h1>
              <p>You’re drawn to {answers[1]?.toLowerCase()} color, a {answers[2]?.toLowerCase()} silhouette, and moments worth remembering.</p>
              <div>
                {recommendations.map((dress, index) => (
                  <button key={dress.code} onClick={() => onSelect(dress)}>
                    <img src={dress.image} alt={`${dress.name} recommendation`} />
                    <span>Match 0{index + 1}</span>
                    <h2>{dress.name}</h2>
                    <small>{dress.size} · {dress.color} · {dress.fee}</small>
                  </button>
                ))}
              </div>
              <PillButton variant="outline" onClick={() => { setQuizStep(0); setAnswers([]); }}>Retake the Quiz</PillButton>
            </div>
          )}
        </section>
      </main>
    );
  }

  if (page === "entourage") {
    const selected = dresses.filter((dress) => groupDresses.includes(dress.code));
    const total = selected.reduce((sum, dress) => sum + Number(dress.fee.replace(/\D/g, "")), 0);
    const toggleDress = (code: string) =>
      setGroupDresses((current) => {
        setGroupSubmitted(false);
        return current.includes(code) ? current.filter((item) => item !== code) : [...current, code];
      });
    return (
      <main className="signature-page">
        <section className="entourage-heading">
          <TulipIcon />
          <p className="eyebrow">Together, beautifully</p>
          <h1>Barkada & <em>Entourage</em></h1>
          <p>Reserve a coordinated edit for one event, with one easy shared summary.</p>
        </section>
        <section className="entourage-builder">
          <div className="group-event">
            <label><span>Event type</span><select value={groupType} onChange={(event) => { setGroupType(event.target.value); setGroupSubmitted(false); }}><option>Debut</option><option>Wedding</option><option>Prom Group</option></select></label>
            <label><span>Event date</span><input type="date" value={groupDate} onChange={(event) => { setGroupDate(event.target.value); setGroupSubmitted(false); }} /></label>
          </div>
          <p className="eyebrow">Select your group looks</p>
          <div className="group-dress-grid">
            {dresses.map((dress) => (
              <button className={groupDresses.includes(dress.code) ? "selected" : ""} onClick={() => toggleDress(dress.code)} key={dress.code}>
                <img src={dress.image} alt={`${dress.name} gown`} />
                <i>{groupDresses.includes(dress.code) ? "✓" : "+"}</i>
                <span>{dress.name}</span>
                <small>{dress.size} · {dress.fee}</small>
              </button>
            ))}
          </div>
          <div className="group-summary">
            <div><p className="eyebrow">Shared booking summary</p><h2>{groupType} · {selected.length} look{selected.length === 1 ? "" : "s"}</h2><span>{groupDate || "Choose your event date"}</span></div>
            <div className="group-names">{selected.map((dress) => <span key={dress.code}>{dress.name}</span>)}</div>
            <div className="group-total"><span>Group rental total</span><strong>₱ {total.toLocaleString("en-PH")}</strong></div>
            {groupSubmitted && (
              <div className="availability-result available">
                <span>✓</span>
                <div><strong>Group request ready</strong><p>Your shared dress summary has been saved for this event.</p></div>
              </div>
            )}
            <PillButton
              variant="light"
              disabled={!groupDate || selected.length === 0 || groupSubmitted}
              onClick={() => setGroupSubmitted(true)}
            >
              {groupSubmitted ? "Group Request Ready" : "Continue Group Request"}
            </PillButton>
          </div>
        </section>
      </main>
    );
  }

  const timeline = [
    ["Requested", "Your request was sent", true],
    ["Confirmed", "Deposit received and dress reserved", true],
    ["Picked Up", "Ready on February 14", false],
    ["Returned", "Due back February 17", false],
  ];
  return (
    <main className="signature-page rentals-page">
      <section className="entourage-heading">
        <TulipIcon />
        <p className="eyebrow">Your atelier diary</p>
        <h1>My <em>Rentals</em></h1>
        <p>Everything you need for the days before and after your moment.</p>
      </section>
      <section className="rental-countdown">
        <div className="countdown-copy">
          <span>03</span>
          <div><p>Days until your event</p><strong>February 15, 2026</strong></div>
        </div>
        <div className="rental-dress-mini">
          <img src={dresses[0].image} alt="Elliana rental" />
          <div><p className="eyebrow">Your dress</p><h2>Elliana</h2><span>Confirmed · LT–001</span></div>
        </div>
        <div className="reminder-grid">
          <article><span>Pickup</span><strong>February 14 · 1–3 PM</strong><p>Have your Lalamove rider show your full name.</p></article>
          <article><span>Return</span><strong>February 17 · Before 5 PM</strong><p>Return in the garment bag, unwashed and complete.</p></article>
        </div>
      </section>
      <section className="rental-timeline">
        <p className="eyebrow">Rental status</p>
        {timeline.map(([title, note, complete]) => (
          <div className={complete ? "complete" : ""} key={title as string}>
            <i>{complete ? "✓" : ""}</i>
            <span><strong>{title}</strong><small>{note}</small></span>
          </div>
        ))}
      </section>
      <div className="studio-page-action"><PillButton variant="dark" onClick={() => onNavigate("collection")}>Browse Another Look</PillButton></div>
    </main>
  );
}

function StudioPage({
  page,
  onNavigate,
}: {
  page: "calendar" | "fitting" | "how" | "reviews";
  onNavigate: (screen: Screen) => void;
}) {
  const [fittingDate, setFittingDate] = useState("");
  const [fittingTime, setFittingTime] = useState("");
  const [fittingSent, setFittingSent] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date(2026, 1, 1));
  const calendarYear = calendarMonth.getFullYear();
  const calendarMonthIndex = calendarMonth.getMonth();
  const calendarMonthName = calendarMonth.toLocaleDateString("en-PH", { month: "long" });
  const firstCalendarDay = new Date(calendarYear, calendarMonthIndex, 1).getDay();
  const daysInCalendarMonth = new Date(calendarYear, calendarMonthIndex + 1, 0).getDate();
  const days = Array.from(
    { length: 42 },
    (_, index) => index - firstCalendarDay + 1,
  );
  const bookedDays = [6, 7, 13, 14, 20, 21, 27];

  if (page === "calendar") {
    return (
      <main className="studio-page">
        <section className="studio-page-heading">
          <TulipIcon />
          <p className="eyebrow">Plan your moment</p>
          <h1>Booked Dresses <em>Calendar</em></h1>
          <p>Dates marked in rose have limited or unavailable pieces. Select your dress to verify its exact schedule.</p>
        </section>
        <section className="calendar-card">
          <div className="calendar-top">
            <button
              aria-label="Previous month"
              onClick={() => setCalendarMonth(new Date(calendarYear, calendarMonthIndex - 1, 1))}
            >
              <ArrowIcon direction="left" />
            </button>
            <div><p>{calendarMonthName}</p><strong>{calendarYear}</strong></div>
            <button
              aria-label="Next month"
              onClick={() => setCalendarMonth(new Date(calendarYear, calendarMonthIndex + 1, 1))}
            >
              <ArrowIcon />
            </button>
          </div>
          <div className="calendar-week">
            {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}
          </div>
          <div className="calendar-grid">
            {days.map((day, index) => (
              <span className={bookedDays.includes(day) ? "booked" : ""} key={index}>
                {day > 0 && day <= daysInCalendarMonth ? day : ""}
                {bookedDays.includes(day) && <i />}
              </span>
            ))}
          </div>
          <div className="calendar-legend"><span><i /> Limited / booked</span><span><i /> Available</span></div>
        </section>
        <div className="studio-page-action"><PillButton variant="dark" onClick={() => onNavigate("collection")}>Browse Available Dresses</PillButton></div>
      </main>
    );
  }

  if (page === "fitting") {
    return (
      <main className="studio-page">
        <section className="studio-page-heading">
          <TulipIcon />
          <p className="eyebrow">By appointment</p>
          <h1>Schedule a <em>Fitting</em></h1>
          <p>Meet your dress before the moment. Fittings take approximately 30 minutes at our Silang studio.</p>
        </section>
        <section className="fitting-card">
          <label className="date-field">
            <span>Preferred date</span>
            <input
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={fittingDate}
              onChange={(event) => {
                setFittingDate(event.target.value);
                setFittingSent(false);
              }}
            />
          </label>
          <p className="eyebrow">Available time slots</p>
          <div className="time-slots">
            {["10:00 AM", "11:30 AM", "1:00 PM", "2:30 PM", "4:00 PM"].map((time) => (
              <button className={fittingTime === time ? "active" : ""} onClick={() => { setFittingTime(time); setFittingSent(false); }} key={time}>{time}</button>
            ))}
          </div>
          <div className="fitting-note"><TulipIcon /><p>Please arrive in seamless undergarments and bring the shoes you plan to wear.</p></div>
          {fittingSent && <div className="availability-result available"><span>✓</span><div><strong>Request sent</strong><p>We’ll confirm {fittingDate} at {fittingTime} by message.</p></div></div>}
          <PillButton
            variant="dark"
            disabled={!fittingDate || !fittingTime || fittingSent}
            onClick={() => setFittingSent(true)}
          >
            {fittingSent ? "Fitting Requested" : "Request This Fitting"}
          </PillButton>
        </section>
      </main>
    );
  }

  if (page === "how") {
    const rentalSteps = [
      ["01", "Choose your dress", "Browse measurements, colors, and occasions to find your silhouette."],
      ["02", "Check the date", "Enter your event date and confirm the standard three-day window."],
      ["03", "Measure with care", "Compare your bust, waist, and preferred length before payment."],
      ["04", "Send your request", "Complete your details and wait for our admin confirmation."],
      ["05", "Wear, return, repeat", "Enjoy your moment, then return the dress clean and on time."],
    ];
    return (
      <main className="studio-page how-page">
        <section className="studio-page-heading">
          <TulipIcon />
          <p className="eyebrow">The atelier guide</p>
          <h1>How to <em>Rent</em></h1>
          <p>A thoughtful, easy process from first look to final return.</p>
        </section>
        <section className="rental-steps">
          {rentalSteps.map(([number, title, copy]) => (
            <article key={number}><span>{number}</span><div><h2>{title}</h2><p>{copy}</p></div></article>
          ))}
        </section>
        <section className="policy-card">
          <p className="eyebrow">Rental policies</p>
          <div>
            <p><strong>Payment</strong> Full payment secures the booking and is non-refundable.</p>
            <p><strong>Security deposit</strong> Refunded after timely return and inspection.</p>
            <p><strong>Care</strong> No alterations, washing, ironing, or permanent fashion tape.</p>
            <p><strong>Late returns</strong> Charged daily to protect the next client’s booking.</p>
          </div>
        </section>
        <div className="studio-page-action"><PillButton variant="dark" onClick={() => onNavigate("booking")}>Start Your Booking</PillButton></div>
      </main>
    );
  }

  const reviews = [
    ["Mika, Taguig", "The dress felt made for me. Every detail—from fitting to pickup—was warm and effortless."],
    ["Patricia, Cavite", "I wore Elliana for my civil wedding and received compliments all night. So elegant in photos."],
    ["Bea, Makati", "The measurements were accurate, the gown arrived beautifully packed, and the team was so kind."],
  ];
  return (
    <main className="studio-page reviews-page">
      <section className="studio-page-heading">
        <TulipIcon />
        <p className="eyebrow">Seen on you</p>
        <h1>Real Clients, <em>Beautiful Stories</em></h1>
        <p>A little love letter to the women who made these dresses their own.</p>
      </section>
      <section className="client-grid">
        {clientImages.map((image, index) => (
          <figure key={image}>
            <img src={image} alt={`Love, Tabitha client in an elegant gown ${index + 1}`} />
            <figcaption>Love, Tabitha girl · 0{index + 1}</figcaption>
          </figure>
        ))}
      </section>
      <section className="review-section">
        <SectionTitle overline="Kind words" light="Client" bold="Reviews" />
        <div className="review-grid">
          {reviews.map(([name, quote]) => (
            <article key={name}><span>“</span><p>{quote}</p><strong>{name}</strong></article>
          ))}
        </div>
      </section>
      <div className="studio-page-action"><PillButton variant="dark" onClick={() => onNavigate("collection")}>Find Your Dress</PillButton></div>
    </main>
  );
}

// Replace these with the atelier's real profile URLs before launch.
const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5Z" />
      </svg>
    ),
  },
  {
    label: "TikTok",
    href: "https://tiktok.com",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
        <path d="M14 3c.4 2.6 2.2 4.4 5 4.6" />
      </svg>
    ),
  },
];

function Footer({ onNavigate }: { onNavigate: (screen: Screen) => void }) {
  const links: [string, Screen][] = [
    ["Collection", "collection"],
    ["How to Rent", "how"],
    ["Fittings", "fitting"],
    ["Reviews", "reviews"],
    ["My Rentals", "rentals"],
  ];

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Brand onClick={() => onNavigate("home")} />
          <p>Dress rentals in Manila · By appointment</p>
        </div>
        <nav className="site-footer__links" aria-label="Footer">
          {links.map(([label, target]) => (
            <button key={label} onClick={() => onNavigate(target)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="site-footer__social">
          {SOCIAL_LINKS.map(({ label, href, icon }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
              {icon}
            </a>
          ))}
        </div>
        <small className="site-footer__copy">
          © {new Date().getFullYear()} Love, Tabitha Atelier
        </small>
      </div>
    </footer>
  );
}

function OpeningIntro({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(onComplete, reducedMotion ? 100 : 4100);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, [onComplete]);

  return (
    <div className="opening-intro" role="dialog" aria-label="Welcome to Love, Tabitha Atelier">
      <button className="intro-skip" onClick={onComplete}>Skip</button>
      <div className="intro-petals" aria-hidden="true">
        <i /><i /><i /><i /><i />
      </div>
      <div className="intro-scene">
        <div className="intro-envelope">
          <div className="intro-letter">
            <div className="intro-letter-mark">
              <svg viewBox="0 0 330 88" aria-label="Love, Tabitha">
                <text className="script-draw" x="165" y="55" textAnchor="middle">Love, Tabitha</text>
                <text className="script-fill" x="165" y="55" textAnchor="middle">Love, Tabitha</text>
              </svg>
              <TulipIcon />
            </div>
            <span>Atelier</span>
          </div>
          <div className="intro-envelope-back" />
          <div className="intro-envelope-front" />
          <div className="intro-flap" />
          <div className="intro-seal"><TulipIcon /></div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [selectedDress, setSelectedDress] = useState<Dress>(dresses[0]);
  const [bookingStartStage, setBookingStartStage] = useState(0);
  const [collectionStartFilter, setCollectionStartFilter] = useState("All");
  const [collectionStartOccasion, setCollectionStartOccasion] = useState("Debut");
  const [sizeGuideReturnDress, setSizeGuideReturnDress] = useState<Dress | null>(null);
  const [measurementUnit, setMeasurementUnit] = useState<MeasurementUnit>("in");
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return window.sessionStorage.getItem("love-tabitha-intro") !== "seen";
    } catch {
      return true;
    }
  });
  const [fitProfile, setFitProfile] = useState<FitProfile>({
    bust: "",
    waist: "",
    height: "",
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [screen, selectedDress]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as
        | { screen?: Screen; dressCode?: string; filter?: string }
        | null;
      if (state?.screen === "detail" && state.dressCode) {
        const dress = dresses.find((item) => item.code === state.dressCode);
        if (dress) {
          setSelectedDress(dress);
          setScreen("detail");
        }
      }
      if (state?.screen === "collection" && state.filter === "Size Guide") {
        const dress = dresses.find((item) => item.code === state.dressCode) || null;
        setCollectionStartFilter("Size Guide");
        setSizeGuideReturnDress(dress);
        setScreen("collection");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (next: Screen) => {
    if (next === "collection") {
      setCollectionStartFilter("All");
      setCollectionStartOccasion("Debut");
      setSizeGuideReturnDress(null);
    }
    if (next === "booking") {
      setBookingStartStage(0);
    }
    if (next === screen) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setScreen(next);
    }
  };

  const selectDress = (dress: Dress) => {
    setSelectedDress(dress);
    setScreen("detail");
  };

  const reserveDress = (dress: Dress) => {
    setSelectedDress(dress);
    setBookingStartStage(3);
    setScreen("booking");
  };

  const openOccasion = (occasion: string) => {
    setCollectionStartFilter("Occasion");
    setCollectionStartOccasion(occasion);
    setSizeGuideReturnDress(null);
    setScreen("collection");
  };

  const openSizeGuideFromDress = (dress: Dress) => {
    window.history.replaceState(
      { screen: "detail", dressCode: dress.code },
      "",
      `#dress-${dress.code.toLowerCase()}`,
    );
    window.history.pushState(
      { screen: "collection", filter: "Size Guide", dressCode: dress.code },
      "",
      "#collection-size-guide",
    );
    setCollectionStartFilter("Size Guide");
    setSizeGuideReturnDress(dress);
    setScreen("collection");
  };

  const completeIntro = () => {
    try {
      window.sessionStorage.setItem("love-tabitha-intro", "seen");
    } catch {
      // Continue without persistence when storage is unavailable.
    }
    setShowIntro(false);
  };

  return (
    <div className="app-shell">
      {showIntro && <OpeningIntro onComplete={completeIntro} />}
      <Header screen={screen} onNavigate={navigate} />
      <div className="page-fade" key={screen}>
        {screen === "home" && (
          <Home
            onNavigate={(next) => {
              if (next === "booking") setBookingStartStage(0);
              navigate(next);
            }}
            onSelect={selectDress}
            onReserve={reserveDress}
            onOccasion={openOccasion}
            measurementUnit={measurementUnit}
          />
        )}
        {screen === "collection" && (
          <Collection
            onSelect={selectDress}
            onReserve={reserveDress}
            onNavigate={navigate}
            fitProfile={fitProfile}
            onSaveFit={setFitProfile}
            initialFilter={collectionStartFilter}
            returnDress={sizeGuideReturnDress}
            onReturnToDress={() => window.history.back()}
            measurementUnit={measurementUnit}
            onMeasurementUnitChange={setMeasurementUnit}
            initialOccasion={collectionStartOccasion}
          />
        )}
        {screen === "detail" && (
          <Detail
            dress={selectedDress}
            onBack={() => navigate("collection")}
            onBook={() => reserveDress(selectedDress)}
            onSizeGuide={() => openSizeGuideFromDress(selectedDress)}
            onFitting={() => navigate("fitting")}
            measurementUnit={measurementUnit}
          />
        )}
        {screen === "booking" && (
          <BookingFlow
            initialDress={selectedDress}
            initialStage={bookingStartStage}
            onCollection={() => navigate("collection")}
            onCalendar={() => setScreen("calendar")}
            onFitting={() => setScreen("fitting")}
            onHome={() => setScreen("home")}
            onEntourage={() => setScreen("entourage")}
            onRentals={() => setScreen("rentals")}
            onBackToDress={() => setScreen("detail")}
            onDressChange={setSelectedDress}
            measurementUnit={measurementUnit}
          />
        )}
        {["calendar", "fitting", "how", "reviews"].includes(screen) && (
          <StudioPage
            page={screen as "calendar" | "fitting" | "how" | "reviews"}
            onNavigate={navigate}
          />
        )}
        {["quiz", "entourage", "rentals"].includes(screen) && (
          <SignaturePage
            page={screen as "quiz" | "entourage" | "rentals"}
            onNavigate={navigate}
            onSelect={selectDress}
          />
        )}
        <Footer onNavigate={navigate} />
      </div>
    </div>
  );
}
