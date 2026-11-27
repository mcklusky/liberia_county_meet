export type StandingTeam={teamId:string;name:string;played:number;wins:number;draws:number;losses:number;goalsFor:number;goalsAgainst:number;points:number};
export type ApprovedResult={homeTeamId:string;awayTeamId:string;homeScore:number;awayScore:number};
export type TieBreaker="points"|"goalDifference"|"goalsFor"|"headToHeadPoints";

export function calculateFootballStandings(teams:Array<Pick<StandingTeam,"teamId"|"name">>,results:ApprovedResult[],tieBreakers:TieBreaker[]=["points","goalDifference","goalsFor"]):StandingTeam[]{
  const rows=new Map(teams.map((team)=>[team.teamId,{...team,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,points:0}]));
  for(const result of results){const home=rows.get(result.homeTeamId);const away=rows.get(result.awayTeamId);if(!home||!away)continue;home.played++;away.played++;home.goalsFor+=result.homeScore;home.goalsAgainst+=result.awayScore;away.goalsFor+=result.awayScore;away.goalsAgainst+=result.homeScore;if(result.homeScore>result.awayScore){home.wins++;home.points+=3;away.losses++}else if(result.homeScore<result.awayScore){away.wins++;away.points+=3;home.losses++}else{home.draws++;away.draws++;home.points++;away.points++}}
  const goalDifference=(team:StandingTeam)=>team.goalsFor-team.goalsAgainst;
  return [...rows.values()].sort((a,b)=>{for(const rule of tieBreakers){const delta=rule==="points"?b.points-a.points:rule==="goalDifference"?goalDifference(b)-goalDifference(a):rule==="goalsFor"?b.goalsFor-a.goalsFor:0;if(delta)return delta}return a.name.localeCompare(b.name)});
}
