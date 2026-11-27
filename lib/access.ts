export type Role = "platform_super_admin" | "competition_director" | "competition_admin" | "county_admin" | "team_manager" | "match_official" | "results_approver" | "ticketing_manager" | "ticket_agent" | "gate_scanner" | "auditor";
export type Permission = "competition:manage" | "fixture:manage" | "roster:submit" | "roster:review" | "match:score" | "result:approve" | "ticket:configure" | "ticket:sell" | "admission:scan" | "report:view" | "audit:view";
export type AccessScope = { organizationId?: string; competitionId?: string; countyId?: string; fixtureId?: string; venueId?: string };
export type Actor = { userId: string; roles: Array<{ role: Role; scope: AccessScope }> };

const rolePermissions: Record<Role, Permission[]> = {
  platform_super_admin: ["competition:manage","fixture:manage","roster:submit","roster:review","match:score","result:approve","ticket:configure","ticket:sell","admission:scan","report:view","audit:view"],
  competition_director: ["competition:manage","fixture:manage","roster:review","result:approve","ticket:configure","report:view","audit:view"],
  competition_admin: ["competition:manage","fixture:manage","roster:review","ticket:configure","report:view"],
  county_admin: ["roster:submit","report:view"], team_manager: ["roster:submit"],
  match_official: ["match:score"], results_approver: ["result:approve"],
  ticketing_manager: ["ticket:configure","ticket:sell","report:view"], ticket_agent: ["ticket:sell"],
  gate_scanner: ["admission:scan"], auditor: ["report:view","audit:view"],
};

const minimumScope: Partial<Record<Role, Array<keyof AccessScope>>> = {
  competition_director: ["organizationId"], competition_admin: ["organizationId"],
  county_admin: ["competitionId","countyId"], team_manager: ["competitionId","countyId"],
  match_official: ["fixtureId"], results_approver: ["competitionId"],
  ticketing_manager: ["competitionId"], ticket_agent: ["venueId"], gate_scanner: ["venueId"], auditor: ["organizationId"],
};

export function can(actor: Actor, permission: Permission, target: AccessScope): boolean {
  return actor.roles.some(({role,scope})=>{
    if(!rolePermissions[role].includes(permission))return false;
    if(role==="platform_super_admin")return true;
    const required=minimumScope[role]??[];
    if(required.some((key)=>!scope[key]))return false;
    if(!Object.values(scope).some(Boolean))return false;
    for(const key of ["organizationId","competitionId","countyId","fixtureId","venueId"] as const){
      const assigned=scope[key];const requested=target[key];
      if(assigned!==undefined&&assigned!==requested)return false;
    }
    return true;
  });
}

// Route handlers must first resolve a trusted session actor, then call can() with the target object scope.
