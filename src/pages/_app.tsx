// pages/_app.tsx
import { SessionProvider } from "next-auth/react";
import type { AppProps } from "next/app";
import Script from "next/script";
import { useRouter } from "next/router";
import { useState, useEffect, useRef } from "react";
import { normalizePublicPagePath } from "../lib/pageView";
import "../styles/globals.css";
import CookieBanner from "components/CookieBanner";
import WhatsAppButton from "components/WhatsAppButton";
import { articleWhatsappHref } from "../lib/whatsapp";

function MyApp({ Component, pageProps: { session, ...pageProps } }: AppProps) {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const articlePost = pageProps?.post as { title?: string; content?: string } | undefined;
  const floatingWhatsappHref =
    router.pathname === "/blog/[slug]" && articlePost?.title
      ? articleWhatsappHref(articlePost.title, articlePost.content)
      : "https://wa.me/5591981006131";
  const lastTrackedPath = useRef<string | null>(null);
  const path = normalizePublicPagePath(router.asPath);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Registra page view para contador de acessos no dashboard (apenas páginas públicas)
  useEffect(() => {
    if (!mounted || !router.isReady || typeof window === "undefined") return;
    if (!path) { lastTrackedPath.current = null; return; }
    if (lastTrackedPath.current === path) return;
    lastTrackedPath.current = path;
    fetch("/api/pageview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path }),
    }).catch(() => {});
  }, [mounted, router.isReady, path]);

  return (
    <SessionProvider session={session}>
      {/* ✅ Meta Pixel (global) */}
      <Script id="meta-pixel-base" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '379684748131521');
          fbq('track', 'PageView');
        `}
      </Script>

      <Component {...pageProps} />
      {mounted && <CookieBanner />}
      {!router.pathname.startsWith("/admin") &&
        !router.pathname.startsWith("/auth") && (
          <WhatsAppButton href={floatingWhatsappHref} />
        )}

      {/* ✅ Pixel noscript (global) */}
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src="https://www.facebook.com/tr?id=379684748131521&ev=PageView&noscript=1"
          alt=""
        />
      </noscript>
    </SessionProvider>
  );
}

export default MyApp;
