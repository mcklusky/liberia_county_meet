import "./site.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileTabBar } from "@/components/mobile-tab-bar";

/** Public fan website. `.pub` scopes site.css so staff styles never meet it. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <div className="pub"><a className="skip" href="#main">Skip to content</a><SiteHeader /><main id="main">{children}</main><SiteFooter /><MobileTabBar /></div>;
}
