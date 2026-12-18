import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Pause, Play } from "lucide-react";
import { activeCampaigns, AMAZON_BEAUTY_DEALS_URL, AMAZON_DEALS_URL, AMAZON_FASHION_DEALS_URL, seasonalCampaigns, type SeasonalCampaign } from "@/data/deals";
import { AffiliateNotice } from "@/components/AffiliateNotice";
import fashionEditorial from "@/assets/deals-fashion-editorial.webp";
import beautyEditorial from "@/assets/skincare-editorial.jpg";

// Render time-limited promotions on the client only, so cached HTML cannot
// retain expired campaign names or URLs. Recheck on clock boundaries and tab focus.
export function useActiveCampaigns() {
  const [active, setActive] = useState<SeasonalCampaign[]>([]);
  useEffect(() => {
    if (!seasonalCampaigns.length) return;
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      clearTimeout(timer);
      const now = Date.now();
      setActive(activeCampaigns(now));
      const next = seasonalCampaigns.flatMap(c => [Date.parse(c.startsAt), Date.parse(c.endsAt)])
        .filter(time => Number.isFinite(time) && time > now);
      timer = setTimeout(refresh, Math.max(1, Math.min(60_000, ...next.map(time => time - now))));
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return active;
}

const affiliateButton = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-ring";

export function AmazonDealsLink({ className = affiliateButton }: { className?: string }) {
  return (
    <a href={AMAZON_DEALS_URL} target="_blank" rel="sponsored noopener noreferrer" className={className}>
      View today's deals on Amazon <ExternalLink size={15} aria-hidden />
    </a>
  );
}

export function SeasonalDealCards() {
  const campaigns = useActiveCampaigns();
  if (!campaigns.length) return null;
  return (
    <section className="mt-5 grid gap-3" aria-label="Seasonal promotions">
      {campaigns.map(campaign => (
        <article key={campaign.id} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-primary">{campaign.title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{campaign.description}</p>
          <div className="mt-3"><AffiliateNotice compact /></div>
          <a href={campaign.url} target="_blank" rel="sponsored noopener noreferrer"
            onClick={event => { if (!activeCampaigns(Date.now(), [campaign]).length) event.preventDefault(); }}
            className={affiliateButton + " mt-3"}>
            Explore promotion on Amazon <ExternalLink size={15} aria-hidden />
          </a>
        </article>
      ))}
    </section>
  );
}

const DEALS_ROTATION_MS = 5500;
type DealSlide = {
  id: string;
  title: string;
  description: string;
  label: string;
  url: string;
  theme: "fashion" | "beauty" | "daily";
  campaign?: SeasonalCampaign;
};

const evergreenSlides: DealSlide[] = [
  {
    id: "fashion",
    title: "Style finds worth a look",
    description: "Clothing, handbags and accessories. Browse current women's fashion offers.",
    label: "Explore fashion deals",
    url: AMAZON_FASHION_DEALS_URL,
    theme: "fashion",
  },
  {
    id: "beauty",
    title: "Beauty essentials, better finds",
    description: "Discover current offers across skincare, makeup and personal care.",
    label: "Explore beauty deals",
    url: AMAZON_BEAUTY_DEALS_URL,
    theme: "beauty",
  },
  {
    id: "today",
    title: "Today's Deals on Amazon",
    description: "Explore Amazon's current promotions and check offer details before you shop.",
    label: "Explore today's deals",
    url: AMAZON_DEALS_URL,
    theme: "daily",
  },
];

export function DealsCarousel({ campaigns = [] }: { campaigns?: readonly SeasonalCampaign[] }) {
  const slides = useMemo<DealSlide[]>(() => [
    ...evergreenSlides,
    ...campaigns.map(campaign => ({
      id: "campaign-" + campaign.id,
      title: campaign.title,
      description: campaign.description,
      label: "Explore promotion on Amazon",
      url: campaign.url,
      theme: "daily" as const,
      campaign,
    })),
  ], [campaigns]);
  const [selectedId, setSelectedId] = useState("fashion");
  const index = Math.max(0, slides.findIndex(slide => slide.id === selectedId));
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStart = useRef<{x: number; y: number} | null>(null);
  const rotating = !paused && !hovered && !focused && !hidden && !reducedMotion;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(query.matches);
    const updateVisibility = () => setHidden(document.hidden);
    updateMotion();
    updateVisibility();
    query.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      query.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!rotating || slides.length < 2) return;
    const timer = window.setTimeout(() => {
      setSelectedId(slides[(index + 1) % slides.length]!.id);
    }, DEALS_ROTATION_MS);
    return () => window.clearTimeout(timer);
  }, [rotating, index, slides]);

  const move = (offset: number) =>
    setSelectedId(slides[(index + offset + slides.length) % slides.length]!.id);

  return (
    <div className="deals-carousel" role="region" aria-roledescription="carousel" aria-label="Fashion and beauty offers"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(true); }}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="deals-carousel-viewport" onTouchStart={event => {
        const point = event.touches[0];
        touchStart.current = point ? { x: point.clientX, y: point.clientY } : null;
      }} onTouchEnd={event => {
        const start = touchStart.current; const point = event.changedTouches[0];
        touchStart.current = null;
        if (!start || !point) return;
        const dx = point.clientX - start.x; const dy = point.clientY - start.y;
        if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
      }} onTouchCancel={() => { touchStart.current = null; }}>
        <div className="deals-carousel-track" style={{transform: `translateX(-${index * 100}%)`}} aria-live={rotating ? "off" : "polite"}>
          {slides.map((slide, i) => (
            <article key={slide.id} role="group" aria-roledescription="slide" aria-label={`${i+1} of ${slides.length}: ${slide.title}`}
              aria-hidden={i !== index} inert={i !== index} data-carousel-slide={slide.id}
              className={`deals-slide deals-slide-${slide.theme}`}>
              <div className="deals-slide-copy">
                <h3>{slide.title}</h3>
                <p>{slide.description}</p>
                <a href={slide.url} rel="sponsored noopener noreferrer" target="_blank"
                  tabIndex={i === index ? 0 : -1}
                  onClick={event => {
                    if (slide.campaign && !activeCampaigns(Date.now(), [slide.campaign]).length) event.preventDefault();
                  }} className="deals-slide-link">
                  {slide.label} <ExternalLink size={14} aria-hidden />
                </a>
              </div>
              <div className={`deals-slide-art ${slide.theme === "daily" ? "deals-slide-art-duo" : ""}`}>
                {slide.theme !== "beauty" && <img src={fashionEditorial} width={1100} height={734}
                  loading={i === 0 ? "eager" : "lazy"} decoding="async" alt="Illustrative outfit and accessories styling" />}
                {slide.theme !== "fashion" && <img src={beautyEditorial} width={1536} height={1024}
                  loading="lazy" decoding="async" alt="Illustrative skincare essentials styling" />}
                <span>Style inspiration</span>
              </div>
            </article>
          ))}
        </div>
        <button type="button" className="deals-arrow deals-arrow-prev" aria-label="Previous offer" onClick={() => move(-1)}>
          <ChevronLeft size={22} aria-hidden />
        </button>
        <button type="button" className="deals-arrow deals-arrow-next" aria-label="Next offer" onClick={() => move(1)}>
          <ChevronRight size={22} aria-hidden />
        </button>
      </div>
      <div className="deals-carousel-controls">
        <div className="deals-carousel-dots" aria-label="Choose an offer">
          {slides.map((slide, i) => (
            <button key={slide.id} type="button" aria-label={`Show ${slide.title}`} aria-current={i === index ? "true" : undefined}
              onClick={() => setSelectedId(slide.id)}><span/></button>
          ))}
        </div>
        {!reducedMotion && <button type="button" className="deals-carousel-pause" aria-label={paused ? "Play carousel" : "Pause carousel"}
          onClick={() => setPaused(value => !value)}>
          {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
          <span>{paused ? "Play" : "Pause"}</span>
        </button>}
      </div>
    </div>
  );
}

export function DealsBanner() {
  const campaigns = useActiveCampaigns();
  return (
    <section className="deals-banner" aria-labelledby="home-deals-heading">
      <div className="shopping-heading">
        <h2 id="home-deals-heading">The Deals Edit</h2>
        <Link to="/deals" className="shopping-more inline-flex items-center gap-1">View all deals <ArrowRight size={15} aria-hidden /></Link>
      </div>
      <DealsCarousel campaigns={campaigns} />
      <AffiliateNotice compact />
    </section>
  );
}
