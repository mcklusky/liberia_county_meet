import type { Role } from "@/lib/access";

// Which staff roles may open each protected area. platform_super_admin can open all of them.
export const areaRoles: Record<string, Role[]> = {
  "/admin": ["competition_director", "competition_admin", "ticketing_manager", "results_approver", "auditor"],
  "/portal": ["county_admin", "team_manager", "competition_director", "competition_admin"],
  "/official": ["match_official", "competition_director", "competition_admin"],
  "/gate": ["gate_scanner", "ticketing_manager"],
  "/agent": ["ticket_agent", "ticketing_manager"],
};

export const roleLabels: Record<Role, string> = {
  platform_super_admin: "Platform super admin",
  competition_director: "Competition director",
  competition_admin: "Competition admin",
  county_admin: "County admin",
  team_manager: "Team manager",
  match_official: "Match official",
  results_approver: "Results approver",
  ticketing_manager: "Ticketing manager",
  ticket_agent: "Ticket agent",
  gate_scanner: "Gate scanner",
  auditor: "Auditor",
};

export function areaFor(pathname: string) {
  return Object.keys(areaRoles).find((a) => pathname === a || pathname.startsWith(`${a}/`));
}

export function canOpenArea(roles: string[], area: string) {
  return roles.includes("platform_super_admin") || roles.some((r) => (areaRoles[area] as string[]).includes(r));
}

// Where to send someone after sign-in, based on their first matching area.
export function homeFor(roles: string[]) {
  for (const area of ["/admin", "/portal/county", "/official", "/gate", "/agent"]) {
    if (canOpenArea(roles, areaFor(area)!)) return area;
  }
  return "/";
}
