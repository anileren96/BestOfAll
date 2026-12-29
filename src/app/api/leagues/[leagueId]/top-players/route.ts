import { NextRequest, NextResponse } from "next/server";
import { LEAGUES, LeagueId } from "@/config/leagues";
import { fetchFplBootstrap } from "@/lib/adapters/fpl";
import { fetchLeaguePlayers } from "@/lib/adapters/apiFootball";
import { getCached, setCached } from "@/lib/cache";

const FPL_POS: Record<number, string> = { 1: "GK", 2: "DEF", 3: "MID", 4: "FWD" };

function mapApiPosition(pos: string | null): string | null {
  if (!pos) return null;
  const p = pos.toLowerCase();
  if (p.includes("goalkeeper")) return "GK";
  if (p.includes("defender")) return "DEF";
  if (p.includes("midfielder")) return "MID";
  if (p.includes("attacker") || p.includes("forward")) return "FWD";
  return null;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { leagueId: string } }
) {
  const leagueId = params.leagueId as LeagueId;
  const league = LEAGUES[leagueId];
  if (!league) return NextResponse.json({ error: "Bilinmeyen lig" }, { status: 404 });

  const cacheKey = `top-${leagueId}`;
  const cached = getCached<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const byPosition: Record<string, any[]> = { GK: [], DEF: [], MID: [], FWD: [] };

    if (league.apiSource === "fpl") {
      const bootstrap = await fetchFplBootstrap();
      const teamMap = new Map(bootstrap.teams.map((t: any) => [t.id, t.short_name]));
      for (const p of bootstrap.elements) {
        const pos = FPL_POS[p.element_type];
        if (!pos) continue;
        byPosition[pos].push({
          id: p.id,
          name: p.web_name,
          team: teamMap.get(p.team) ?? "?",
          totalPoints: p.total_points,
        });
      }
    } else {
      const season = 2026;
      let all: any[] = [];
      let page = 1;
      let totalPages = 1;
      do {
        const r = await fetchLeaguePlayers(league.apiLeagueId, season, page);
        all.push(...r.players);
        totalPages = r.totalPages;
        page++;
      } while (page <= totalPages && page <= 3);

      for (const entry of all) {
        const pos = mapApiPosition(entry.player.position);
        if (!pos) continue;
        const stat = entry.statistics?.[0];
        if (!stat) continue;
        const goals = stat.goals?.total ?? 0;
        const assists = stat.goals?.assists ?? 0;
        const goalWeight = league.scoring.goal[pos] ?? 4;
        const pts = goals * goalWeight + assists * league.scoring.assist;
        byPosition[pos].push({
          id: entry.player.id,
          name: entry.player.name,
          team: stat.team?.name ?? "?",
          totalPoints: pts,
        });
      }
    }

    const top5: Record<string, any[]> = {};
    for (const [pos, players] of Object.entries(byPosition)) {
      top5[pos] = players.sort((a, b) => b.totalPoints - a.totalPoints).slice(0, 5);
    }

    const result = { league: league.name, top5 };
    setCached(cacheKey, result);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Veri çekilemedi" }, { status: 500 });
  }
}
