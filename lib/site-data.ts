// Reference data for the 2026/27 season, taken from the organisers' public site on 27 Nov 2026.
// Live fixtures, results and rosters come from the database; this file seeds it and holds editorial content.
// Known conflicts in the source (left as published, flagged for the organisers to confirm):
//  - Giving race totals differ between pages ($49,089 / 73 supporters vs $48,943 / 41 donors / 77 gifts).
//  - Giving race period shown as "2 Jul – 27 Nov 2026" on the leaderboard but "1–30 November 2026" in the rules article.
//  - Group C is described as hosted in Buchanan, but its opening fixture is at SKD, Paynesville.

export type County = { name: string; slug: string; group: "A" | "B" | "C" | "D"; flag: string };
export type Fixture = {
  id: string; sport: "Football" | "Basketball" | "Kickball"; group: string;
  home: string; away: string; date: string; time: string; venue: string; city: string; status: "scheduled" | "live" | "final" | "postponed" | "cancelled" | "abandoned";
  demoDraft?: boolean; demoOverride?: boolean;
  dbId?: string; homeScore?: number; awayScore?: number;
};

export const season = {
  name: "2026/27 Liberia National Counties Meet",
  opens: "Saturday, December 5, 2026",
  organizer: "Ministry of Youth and Sports",
  notice: "Fixtures and times are set by the Ministry of Youth and Sports and may change. Times marked TBA are not yet confirmed.",
  format: "Four groups. The top two in each group reach the quarter-finals at the SKD Sports Complex: A1 v C2, C1 v A2, B1 v D2, D1 v B2.",
  points: "3 points for a win, 1 for a draw. Ties are broken on goal difference, then goals scored.",
  sports: [
    { name: "Football", category: "Boys", note: "Group matches at county host venues." },
    { name: "Basketball", category: "Boys", note: "Played centrally at the SKD Sports Complex gym." },
    { name: "Kickball", category: "Girls", note: "Group matches at county host venues." },
  ],
};

const flag = (slug: string) => `/img/flags/${slug}.png`;
export const counties: County[] = [
  { name: "Grand Gedeh", slug: "grandgedeh", group: "A", flag: flag("grandgedeh") },
  { name: "Nimba", slug: "nimba", group: "A", flag: flag("nimba") },
  { name: "River Gee", slug: "rivergee", group: "A", flag: flag("rivergee") },
  { name: "Gbarpolu", slug: "gbarpolu", group: "A", flag: flag("gbarpolu") },
  { name: "Bong", slug: "bong", group: "B", flag: flag("bong") },
  { name: "Maryland", slug: "maryland", group: "B", flag: flag("maryland") },
  { name: "Rivercess", slug: "rivercess", group: "B", flag: flag("rivercess") },
  { name: "Grand Cape Mount", slug: "grandcapemount", group: "B", flag: flag("grandcapemount") },
  { name: "Lofa", slug: "lofa", group: "C", flag: flag("lofa") },
  { name: "Grand Bassa", slug: "grandbassa", group: "C", flag: flag("grandbassa") },
  { name: "Sinoe", slug: "sinoe", group: "C", flag: flag("sinoe") },
  { name: "Montserrado", slug: "montserrado", group: "C", flag: flag("montserrado") },
  { name: "Grand Kru", slug: "grandkru", group: "D", flag: flag("grandkru") },
  { name: "Bomi", slug: "bomi", group: "D", flag: flag("bomi") },
  { name: "Margibi", slug: "margibi", group: "D", flag: flag("margibi") },
];

export const groupHosts: Record<string, string> = { A: "Grand Gedeh (Zwedru)", B: "Bong (Gbarnga)", C: "Grand Bassa (Buchanan)", D: "Grand Kru" };

const SKD = { venue: "Samuel Kanyon Doe Sports Complex", city: "Paynesville" };
const ZWE = { venue: "Zwedru Sports Stadium", city: "Zwedru" };
const GBA = { venue: "Gbarnga Sports Stadium", city: "Gbarnga" };
const BUC = { venue: "Doris Williams Sports Pitch", city: "Buchanan" };
const GKR = { venue: "Picnicess", city: "Grand Kru" };

// Matchday 1 (Bomi has no match on matchday 1). Basketball fixtures not yet published.
export const fixtures: Fixture[] = [
  { id: "kickball-grandbassa-lofa", sport: "Kickball", group: "C", home: "Grand Bassa", away: "Lofa", date: "2026-12-05", time: "4:00 PM", ...SKD, status: "scheduled" },
  { id: "football-grandbassa-lofa", sport: "Football", group: "C", home: "Grand Bassa", away: "Lofa", date: "2026-12-05", time: "6:00 PM", ...SKD, status: "scheduled" },
  { id: "kickball-rivergee-gbarpolu", sport: "Kickball", group: "A", home: "River Gee", away: "Gbarpolu", date: "2026-12-06", time: "11:00 AM", ...ZWE, status: "scheduled" },
  { id: "kickball-rivercess-maryland", sport: "Kickball", group: "B", home: "Rivercess", away: "Maryland", date: "2026-12-06", time: "11:00 AM", ...GBA, status: "scheduled" },
  { id: "kickball-grandgedeh-nimba", sport: "Kickball", group: "A", home: "Grand Gedeh", away: "Nimba", date: "2026-12-06", time: "12:00 PM", ...ZWE, status: "scheduled" },
  { id: "kickball-bong-capemount", sport: "Kickball", group: "B", home: "Bong", away: "Grand Cape Mount", date: "2026-12-06", time: "12:00 PM", ...GBA, status: "scheduled" },
  { id: "football-rivergee-gbarpolu", sport: "Football", group: "A", home: "River Gee", away: "Gbarpolu", date: "2026-12-06", time: "2:00 PM", ...ZWE, status: "scheduled" },
  { id: "football-rivercess-maryland", sport: "Football", group: "B", home: "Rivercess", away: "Maryland", date: "2026-12-06", time: "2:00 PM", ...GBA, status: "scheduled" },
  { id: "football-grandgedeh-nimba", sport: "Football", group: "A", home: "Grand Gedeh", away: "Nimba", date: "2026-12-06", time: "4:00 PM", ...ZWE, status: "scheduled" },
  { id: "football-bong-capemount", sport: "Football", group: "B", home: "Bong", away: "Grand Cape Mount", date: "2026-12-06", time: "4:00 PM", ...GBA, status: "scheduled" },
  { id: "football-montserrado-sinoe", sport: "Football", group: "C", home: "Montserrado", away: "Sinoe", date: "2026-12-06", time: "4:00 PM", ...BUC, status: "scheduled" },
  { id: "football-grandkru-margibi", sport: "Football", group: "D", home: "Grand Kru", away: "Margibi", date: "2026-12-06", time: "4:00 PM", ...GKR, status: "scheduled" },
];

export type NewsItem = { slug: string; category: string; date: string; title: string; summary: string; body: string[] };
export const news: NewsItem[] = [
  { slug: "give-race", category: "Giving race", date: "Nov 27, 2026", title: "Lofa lead the race for Most Generous County",
    summary: "$7,808 from 9 donors puts Lofa top of the giving race, with Bong close behind.",
    body: ["Lofa lead the race for Most Generous County with $7,808 raised from 9 donors.", "Bong have raised the most money ($8,406) but from fewer donors, which keeps them just behind on the combined score. Gbarpolu are third with 11 donors, the most of any county."] },
  { slug: "give-diaspora", category: "Giving race", date: "Nov 26, 2026", title: "How the diaspora is giving",
    summary: "Card payments dominate diaspora giving, while MoMo and Orange Money carry most gifts at home.",
    body: ["Card payments account for most diaspora gifts, while MTN MoMo and Orange Money carry most local giving.", "Every gift appears on the donor wall alongside the county it supports."] },
  { slug: "give-rules", category: "Giving race", date: "Nov 21, 2026", title: "How the Most Generous County will be crowned",
    summary: "The score combines money raised (70%) with the number of donors (30%). The winner earns a trophy and prize money for a youth sports project.",
    body: ["Each county's score is 70% its share of the top amount raised plus 30% its share of the top donor count, so both big gifts and broad support count.", "The winning county receives a trophy and prize money for a youth sports project.", "Funds are held by the fundraising platform and released after Ministry of Youth and Sports approval."] },
  { slug: "c-welcome", category: "Announcement", date: "Nov 13, 2026", title: "County Meet 2026 site moves to its new home",
    summary: "The site has been rebuilt for mobile, with results, standings, county pages and the giving race running from one live database.",
    body: ["The County Meet website has been rebuilt for phones first.", "Results, standings, county pages and the giving race now run from one live database, and the Fan Zone offers daily games with prizes."] },
  { slug: "opening-2026-27", category: "Schedule", date: "Nov 13, 2026", title: "County Meet opening moved to 5 December",
    summary: "The opening moves from 28 November in Voinjama to Saturday 5 December at the SKD Sports Complex, Paynesville.",
    body: ["The 2026/27 opening has moved from Saturday 28 November in Voinjama to Saturday 5 December at the Samuel Kanyon Doe Sports Complex in Paynesville.", "Counties were late submitting player registrations and financial reports. Delays to the Voinjama turf also moved Group C hosting from Lofa to Grand Bassa; Lofa has been promised hosting rights next year.", "Revised dates for later phases have not yet been announced."] },
  { slug: "draw-2026-27", category: "Draw", date: "Jul 4, 2026", title: "The 2026/27 draw: four groups, 15 counties",
    summary: "Fifteen counties drawn into four groups. The top two in each group advance to the quarter-finals at SKD.",
    body: ["Group A: Grand Gedeh (host), Nimba, River Gee, Gbarpolu. Group B: Bong (host), Maryland, Rivercess, Grand Cape Mount. Group C: Grand Bassa (host), Lofa, Sinoe, Montserrado. Group D: Grand Kru (host), Bomi, Margibi.", "The top two in each group advance to the quarter-finals at the SKD Sports Complex. Basketball is played centrally at the SKD gym.", "President Joseph N. Boakai contributed US$30,000 to the meet, US$2,000 per county."] },
  { slug: "champions-2025-26", category: "2025/26 champions", date: "Jan 18, 2026", title: "Nimba, Margibi and Lofa: the 2025/26 champions",
    summary: "Nimba won football, Margibi kickball and Lofa basketball in 2025/26.",
    body: ["Nimba won the 2025/26 football title, beating Grand Kru in the final.", "Margibi took kickball ahead of Grand Cape Mount, and Lofa won basketball ahead of Nimba."] },
];

// Leaderboard as published (score = 70% money share + 30% donor share).
export const givingRace = {
  usd: "$49,089", local: "L$1,337,105", supporters: 73, reported: "Nov 27, 2026",
  leaders: [{ county: "Lofa", total: "$7,808", donors: 9, score: 89.6 }, { county: "Bong", total: "$8,406", donors: 6, score: 86.4 }, { county: "Gbarpolu", total: "$2,475", donors: 11, score: 50.6 }],
  table: [
    ["Lofa", 89.6, 7808, 9], ["Bong", 86.4, 8406, 6], ["Gbarpolu", 50.6, 2475, 11], ["Grand Kru", 50.1, 4056, 6], ["Nimba", 44.7, 3407, 6],
    ["Grand Bassa", 42.4, 3131, 6], ["Maryland", 38.7, 3004, 5], ["Montserrado", 37.9, 2584, 6], ["Sinoe", 27.9, 2038, 4], ["Grand Cape Mount", 27.8, 2027, 4],
    ["Bomi", 22.1, 2001, 2], ["Grand Gedeh", 22.1, 2001, 2], ["Margibi", 22.1, 2001, 2], ["Rivercess", 22.1, 2001, 2], ["River Gee", 22.1, 2001, 2],
  ] as [string, number, number, number][],
  records: [["Largest single gift", "$6,395 · Bong"], ["Best day", "$8,395 · Bong, 4 Jul"], ["Most gifts in a day", "5 · Gbarpolu, 4 Jul"]],
  howToGive: ["MTN MoMo (088 / 055)", "Orange Money (077)", "Visa / Mastercard", "USSD *448*4# — choose 1 for USD or 2 for LRD, enter the amount, confirm, then approve the PIN prompt"],
};

export const champions: { season: string; football: string; footballRunnerUp?: string; kickball?: string; kickballRunnerUp?: string; basketball?: string; basketballRunnerUp?: string }[] = [
  { season: "2025/26", football: "Nimba", footballRunnerUp: "Grand Kru", kickball: "Margibi", kickballRunnerUp: "Grand Cape Mount", basketball: "Lofa", basketballRunnerUp: "Nimba" },
  { season: "2024/25", football: "Lofa", footballRunnerUp: "Grand Gedeh", kickball: "Grand Bassa", kickballRunnerUp: "Grand Kru", basketball: "Lofa", basketballRunnerUp: "Sinoe" },
  { season: "2023/24", football: "River Gee", footballRunnerUp: "Lofa", kickball: "Rivercess", kickballRunnerUp: "Nimba" },
  { season: "2022/23", football: "Nimba", footballRunnerUp: "Lofa", kickball: "Lofa", kickballRunnerUp: "Nimba", basketball: "Sinoe" },
  { season: "2021/22", football: "Nimba", footballRunnerUp: "Gbarpolu", kickball: "Lofa" },
];

export const footballTitles: [string, number][] = [["Nimba", 7], ["Grand Kru", 5], ["Grand Bassa", 3], ["Montserrado", 2], ["Lofa", 2], ["Grand Cape Mount", 2], ["Bomi", 2], ["Grand Gedeh", 1], ["Margibi", 1], ["Maryland", 1], ["Gbarpolu", 1], ["Rivercess", 1], ["Bong", 1], ["River Gee", 1], ["Sinoe", 0]];

export const partners = ["Ministry of Youth & Sports", "Liberia Football Association", "Lonestar Cell MTN", "MoMo from MTN", "Orange", "ArcelorMittal", "Rompetrol", "Petro Trade", "Liberia Petroleum Regulatory Authority", "National Oil Company of Liberia", "Fundraizer"];

export function getCounty(slug: string) { return counties.find((county) => county.slug === slug); }
