import { Inter } from "next/font/google";
import { AutoRefresh } from "@/components/auto-refresh";
import { HomeView } from "@/components/home-view";
import { getCounties, getFixtures, getStandings } from "@/lib/data";
// The home page keeps its original design: its own stylesheet and the Inter font.
import "../home.css";
import "./home-legacy.css";

const inter = Inter({ subsets: ["latin"], variable: "--inter", display: "swap" });

export default async function HomePage() {
  const [fixtures, counties, tables] = await Promise.all([getFixtures(), getCounties(), getStandings("football")]);
  return <div className={inter.variable}>{fixtures.some((f) => f.status === "live") && <AutoRefresh seconds={15} />}<HomeView fixtures={fixtures} counties={counties} tables={tables} /></div>;
}
