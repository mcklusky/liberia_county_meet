export type RosterPlayer = { name: string; number: string; role: string };
export type RosterStatus = "draft" | "submitted" | "approved" | "changes_requested" | "change_pending";
export type RosterHistory = { id: string; actor: string; action: string; at: string; reason?: string };
export type TeamRoster = { id: string; county: string; team: string; sport: string; division: string; manager: string; players: RosterPlayer[]; status: RosterStatus; reviewNote?: string; history: RosterHistory[] };
export type RosterDuplicate = { playerName: string; county: string; team: string; jersey?: string };
const normalizePlayerName = (value: string) => value.trim().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export function findPossibleRosterDuplicates(entry: TeamRoster, all: TeamRoster[]): RosterDuplicate[] {
  const matches: RosterDuplicate[] = [];
  const seen = new Set<string>();
  for (const player of entry.players) {
    const normalized = normalizePlayerName(player.name);
    if (!normalized) continue;
    if (seen.has(normalized)) { matches.push({ playerName: player.name.trim(), county: entry.county, team: entry.team, jersey: player.number }); continue; }
    seen.add(normalized);
    for (const other of all) {
      if (other.id === entry.id) continue;
      for (const candidate of other.players) {
        if (normalizePlayerName(candidate.name) === normalized) matches.push({ playerName: player.name.trim(), county: other.county, team: other.team, jersey: candidate.number });
      }
    }
  }
  return matches;
}
const key = "lcm-team-entries-demo-v2";
const legacyKey = "lcm-team-entry-demo";

export function readDemoRosters(): TeamRoster[] {
  if (typeof window === "undefined") return [];
  try {
    const value = localStorage.getItem(key);
    if (value) return JSON.parse(value) as TeamRoster[];
    const old = localStorage.getItem(legacyKey);
    if (old) {
      const entry = JSON.parse(old) as Partial<TeamRoster>;
      return [{ ...entry, id: entry.id ?? `migrated-${Date.now()}`, players: entry.players ?? [], status: entry.status ?? "draft", history: entry.history ?? [] } as TeamRoster];
    }
  } catch { return []; }
  return [];
}

export function saveDemoRosters(entries: TeamRoster[]) {
  localStorage.setItem(key, JSON.stringify(entries));
  window.dispatchEvent(new Event("lcm-demo-rosters-change"));
}
