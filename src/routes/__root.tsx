import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { jsonLd, SITE_URL, SITE_NAME } from "@/lib/seo";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SkinAndShade" },
      { property: "og:site_name", content: "SkinAndShade" },
      { name: "p:domain_verify", content: "7f6125279bc4b4a067a5e313d1a93f94" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://m.media-amazon.com", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=DM+Sans:wght@400;500;700&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/skinandshade-icon.png", type: "image/png", sizes: "192x192" },
    ],
    scripts: [
      {
        src: "https://www.googletagmanager.com/gtag/js?id=AW-17531912305",
        async: true,
      },
      {
        children: "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','AW-17531912305');gtag('config','G-CK4PV46G90');",
      },
      jsonLd({
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: "skinandshade.shop",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/skinandshade-icon.png`,
        description: "SkinAndShade.shop is an independent online shopping and editorial guide for women in India, featuring curated fashion, winter wear and beauty comparisons with links to Amazon India. It is not a skincare manufacturer, physical store or checkout retailer.",
        areaServed: { "@type": "Country", name: "India" },
      }),
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: "skinandshade.shop",
        url: `${SITE_URL}/`,
        description: "Indian women’s fashion, winter wear and beauty buying guides; curated products are purchased from Amazon India.",
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en-IN",
      }),
      {
        children:
          "try{if(localStorage.theme==='dark')document.documentElement.classList.add('dark')}catch(e){}",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    // Delegated listener covers product cards and other Amazon affiliate links.
    const trackAmazonOutboundClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      let destination: URL;
      try {
        destination = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      const hostname = destination.hostname.toLowerCase();
      const isAmazonLink =
        hostname === "link.amazon" ||
        hostname === "amzn.to" ||
        hostname === "amazon.in" ||
        hostname.endsWith(".amazon.in") ||
        hostname === "amazon.com" ||
        hostname.endsWith(".amazon.com");
      const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
      if (!isAmazonLink || typeof gtag !== "function") return;

      // For same-tab links, allow the conversion request a short chance to dispatch
      // before navigation. New-tab and modified clicks retain their native behavior.
      const isSameTabNavigation =
        !event.defaultPrevented &&
        event.button === 0 &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        (!anchor.target || anchor.target === "_self") &&
        !anchor.hasAttribute("download");

      if (isSameTabNavigation) event.preventDefault();

      let navigated = false;
      const continueNavigation = () => {
        if (!isSameTabNavigation || navigated) return;
        navigated = true;
        window.location.assign(anchor.href);
      };

      // The timeout ensures navigation still works if Google scripts are blocked.
      if (isSameTabNavigation) window.setTimeout(continueNavigation, 800);

      try {
        gtag("event", "affiliate_click", {
          send_to: "G-CK4PV46G90",
          link_domain: hostname,
          link_url: destination.origin + destination.pathname,
        });
        gtag("event", "conversion", {
          send_to: "AW-17531912305/KLnQCL3ylLIdEPGA76dB",
          event_callback: continueNavigation,
          event_timeout: 700,
        });
      } catch {
        continueNavigation();
      }
    };

    document.addEventListener("click", trackAmazonOutboundClick);
    return () => document.removeEventListener("click", trackAmazonOutboundClick);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <SiteHeader />
        <div className="flex-1">
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </div>
        <SiteFooter />
      </div>
    </QueryClientProvider>
  );
}
