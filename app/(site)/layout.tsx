// Page bodies use the original stylesheets; pages-plus.css polishes them; site.css (last) styles the new header, footer, tab bar and ads.
import "../globals.css";
import "../theme.css";
import "../modern.css";
import "../home.css";
import "../pages.css";
import "../brand.css";
import "./pages-plus.css";
import "./site.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { AdBanner } from "@/components/site/ad-banner";
import { PopupAd } from "@/components/site/popup-ad";
import { Welcome } from "@/components/site/welcome";
import { POPUP_DELAY_SECONDS, ads } from "@/lib/ads";

/** Public fan website. `.pub` scopes site.css so staff styles never meet it. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <div className="pub"><Welcome /><a className="skip" href="#main">Skip to content</a><SiteHeader /><main id="main">{children}</main>
    <div className="wrap ad-foot"><AdBanner ad={ads.footerCompany} /><AdBanner ad={ads.footerMusic} /></div>
    <SiteFooter /><MobileTabBar /><PopupAd ad={ads.popup} delaySeconds={POPUP_DELAY_SECONDS} /></div>;
}
