export interface PlayerCandidate {
  id: number;
  name: string;
  teamId: number;
  teamName: string;
  position: "GK" | "DEF" | "MID" | "FWD";
  avgPoints: number;
  opponentName: string;
  opponentWeakness: number;
  adjustedScore: number;
  sampleSize: number;
}

export interface SquadSlot {
  position: "GK" | "DEF" | "MID" | "FWD";
  player: PlayerCandidate;
  reason: string;
}

export interface OptimizedSquad {
  formation: string;
  slots: SquadSlot[];
  totalAdjustedScore: number;
}

const REQUIREMENTS = { GK: 2, DEF: 5, MID: 5, FWD: 3 };
const MAX_PER_TEAM = 3;

export function optimizeSquad(candidates: PlayerCandidate[]): OptimizedSquad {
  const byPos: Record<string, PlayerCandidate[]> = { GK: [], DEF: [], MID: [], FWD: [] };
  for (const c of candidates) byPos[c.position].push(c);
  for (const pos of Object.keys(byPos)) {
    byPos[pos].sort((a, b) => b.adjustedScore - a.adjustedScore);
  }

  const selected: PlayerCandidate[] = [];
  const teamCount = new Map<number, number>();

  for (const pos of ["GK", "DEF", "MID", "FWD"] as const) {
    const needed = REQUIREMENTS[pos];
    let picked = 0;
    for (const c of byPos[pos]) {
      if (picked >= needed) break;
      const tc = teamCount.get(c.teamId) ?? 0;
      if (tc >= MAX_PER_TEAM) continue;
      selected.push(c);
      teamCount.set(c.teamId, tc + 1);
      picked++;
    }
  }

  const slots: SquadSlot[] = selected.map((p) => ({
    position: p.position,
    player: p,
    reason: `Son ${p.sampleSize} maç ort. ${p.avgPoints.toFixed(1)} puan; rakip ${p.opponentName} maç başına ${p.opponentWeakness.toFixed(1)} gol veriyor`,
  }));

  const defCount = selected.filter((p) => p.position === "DEF").length;
  const midCount = selected.filter((p) => p.position === "MID").length;
  const fwdCount = selected.filter((p) => p.position === "FWD").length;

  return {
    formation: `${defCount}-${midCount}-${fwdCount}`,
    slots,
    totalAdjustedScore: selected.reduce((s, p) => s + p.adjustedScore, 0),
  };
}
