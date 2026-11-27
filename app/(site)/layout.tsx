import "./site.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { AdBanner } from "@/components/site/ad-banner";

/** Public fan website. `.pub` scopes site.css so staff styles never meet it. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <div className="pub"><a className="skip" href="#main">Skip to content</a><SiteHeader /><main id="main">{children}</main><div className="wrap ad-foot"><AdBanner /></div><SiteFooter /><MobileTabBar /></div>;
}
