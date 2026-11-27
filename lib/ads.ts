// Every ad space on the public site. To sell a space, fill in `image` (a file in /public, e.g. "/ads/acme.jpg")
// and `href` (the advertiser's link). With no image, the space shows its "advertise here" placeholder text.

export type AdKind = "company" | "music";
export type Ad = { kind: AdKind; title: string; text: string; image?: string; href?: string; alt?: string };

const company = (over: Partial<Ad> = {}): Ad => ({
  kind: "company", title: "Your brand in front of all 15 counties",
  text: "Sponsor the 2026/27 National County Sports Meet. Banner space on every page.", ...over,
});
const music = (over: Partial<Ad> = {}): Ad => ({
  kind: "music", title: "Artists & musicians: promote your show here",
  text: "New single, concert or tour? Reach thousands of fans across Liberia during the meet.", ...over,
});

export const ads = {
  footerCompany: company(),
  footerMusic: music(),
  home: company(),
  fixtures: music(),
  standings: company({ title: "Put your company on the table", text: "Sponsor the group tables and be seen every time fans check the standings." }),
  live: music({ title: "Your song on matchday", text: "Promote your music to fans following every live score." }),
  results: company(),
  news: music(),
  county: company({ title: "Back your county", text: "Local businesses: sponsor your county's page and reach its supporters." }),
  popup: company({ title: "Advertise with the County Meet", text: "Companies, musicians and events: reach fans in all 15 counties this season." }),
};

/** Seconds after arrival before the pop-up ad opens. It shows at most once per visit. */
export const POPUP_DELAY_SECONDS = 8;
