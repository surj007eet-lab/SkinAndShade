import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ExternalLink, Tag } from "lucide-react";
import { activeCampaigns, AMAZON_DEALS_URL, seasonalCampaigns, type SeasonalCampaign } from "@/data/deals";
import { AffiliateNotice } from "@/components/AffiliateNotice";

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

export function DealsBanner() {
  return (
    <section className="mx-auto mt-4 max-w-[1260px] px-4 sm:px-6" aria-labelledby="home-deals-heading">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card px-4 py-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary text-primary"><Tag size={22} aria-hidden /></span>
          <div>
            <h2 id="home-deals-heading" className="text-lg font-semibold leading-tight text-primary">The Deals Edit</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">Fashion, beauty and seasonal shopping finds. See current offers on Amazon.</p>
          </div>
        </div>
        <Link to="/deals" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">
          Explore deals <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      <SeasonalDealCards />
    </section>
  );
}
