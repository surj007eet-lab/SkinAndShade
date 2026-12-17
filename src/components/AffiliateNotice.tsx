import { Link } from "@tanstack/react-router";

export function AffiliateNotice({ compact = false }: { compact?: boolean } = {}) {
  return <p className={compact ? "text-xs leading-relaxed text-muted-foreground" : "text-sm leading-relaxed text-muted-foreground"}>
    Amazon links may earn us a commission. <Link to="/about" hash="affiliate-disclosure" className="text-primary underline">Details</Link>
  </p>;
}
