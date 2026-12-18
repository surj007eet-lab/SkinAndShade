import { useEffect, useState } from "react";
import { isCurrentOffer, type VerifiedOffer } from "./deal-offers";

// Only current display state. No local storage, browser cache, raw Amazon data
// or credentials. Expired/failed snapshots are immediately dropped.
export function useDealOffers() {
  const [offers, setOffers] = useState<VerifiedOffer[]>([]);
  useEffect(() => {
    let stopped = false;
    let controller: AbortController | undefined;
    let expiryTimer: ReturnType<typeof setTimeout>;
    let refreshTimer: ReturnType<typeof setTimeout>;
    const clear = () => { clearTimeout(expiryTimer); clearTimeout(refreshTimer); };
    const scheduleExpiry = (items: VerifiedOffer[]) => {
      clearTimeout(expiryTimer);
      const now = Date.now();
      const current = items.filter(item => isCurrentOffer(item, now));
      setOffers(current);
      if (current.length) expiryTimer = setTimeout(() => scheduleExpiry(current),
        Math.max(1, Math.min(...current.map(item => item.expiresAt - now))));
    };
    const refresh = async () => {
      clearTimeout(refreshTimer);
      controller?.abort();
      const request = new AbortController();
      controller = request;
      const timeout = setTimeout(() => request.abort(), 23_000);
      let nextRefresh = 5 * 60_000;
      try {
        const response = await fetch("/api/deal-offers", { cache: "no-store", signal: request.signal });
        if (!response.ok) throw new Error("Offer data unavailable");
        const payload = await response.json() as { status?: unknown; offers?: unknown; expiresAt?: unknown };
        if (stopped || controller !== request) return;
        const current = payload.status === "ok" && Array.isArray(payload.offers)
          ? payload.offers.filter(item => isCurrentOffer(item, Date.now())) : [];
        scheduleExpiry(current);
        if (typeof payload.expiresAt === "number" && Number.isFinite(payload.expiresAt))
          nextRefresh = Math.max(10_000, Math.min(nextRefresh, payload.expiresAt - Date.now()));
      } catch {
        if (!stopped && controller === request) scheduleExpiry([]);
      } finally {
        clearTimeout(timeout);
        if (!stopped && controller === request) refreshTimer = setTimeout(refresh, nextRefresh);
      }
    };
    const onVisible = () => {
      if (!document.hidden) {
        setOffers(items => items.filter(item => isCurrentOffer(item, Date.now())));
        void refresh();
      }
    };
    void refresh();
    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true; controller?.abort(); clear();
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  return offers;
}
