import { NextRequest, NextResponse } from "next/server";
import { LEAGUES, LeagueId } from "@/config/leagues";
import { fetchFplBootstrap, fetchFplFixtures } from "@/lib/adapters/fpl";
import {
  fetchLeaguePlayers,
  fetchFixtures,
} from "@/lib/adapters/apiFootball";
import { getCached, setCached } from "@/lib/cache";
import { optimizeSquad, PlayerCandidate } from "@/lib/optimizer";

const FPL_POS: Record<number, "GK" | "DEF" | "MID" | "FWD"> = {
  1: "GK",
  2: "DEF",
  3: "MID",
  4: "FWD",
};

function mapApiPosition(
  pos: string | null
): "GK" | "DEF" | "MID" | "FWD" | null {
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
  if (!league) {
    return NextResponse.json({ error: "Bilinmeyen lig" }, { status: 404 });
  }

  const cacheKey = `suggestions-${leagueId}`;
  const cached = getCached<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const candidates: PlayerCandidate[] = [];

    if (league.apiSource === "fpl") {
      const bootstrap = await fetchFplBootstrap();
      const fixtures = await fetchFplFixtures();
      const teamMap = new Map(
        bootstrap.teams.map((t: any) => [t.id, t.short_name])
      );
      const teamOpponent = new Map<number, { oppName: string }>();
      const nextEvent =
        bootstrap.events.find((e: any) => e.is_next) ??
        bootstrap.events.find((e: any) => e.is_current);

      for (const f of fixtures.filter((x: any) => x.event === nextEvent?.id)) {
        teamOpponent.set(f.team_h, {
          oppName: teamMap.get(f.team_a) ?? "?",
        });
        teamOpponent.set(f.team_a, {
          oppName: teamMap.get(f.team_h) ?? "?",
        });
      }

      for (const p of bootstrap.elements) {
        const pos = FPL_POS[p.element_type];
        if (!pos) continue;
        const opp = teamOpponent.get(p.team);
        if (!opp) continue;
        const avg = parseFloat(p.form) || 0;
        const goalsConceded = 1.3;
        const weakness = goalsConceded / 1.3;
        candidates.push({
          id: p.id,
          name: p.web_name,
          teamId: p.team,
          teamName: teamMap.get(p.team) ?? "?",
          position: pos,
          avgPoints: avg,
          opponentName: opp.oppName,
          opponentWeakness: goalsConceded,
          adjustedScore: avg * weakness,
          sampleSize: 5,
        });
      }
    } else {
      const season = 2026;
      let all: any[] = [];
      let page = 1;
      let totalPages = 1;
      do {
        const r = await fetchLeaguePlayers(
          league.apiLeagueId,
          season,
          page
        );
        all.push(...r.players);
        totalPages = r.totalPages;
        page++;
      } while (page <= totalPages && page <= 3);

      const fixtures = await fetchFixtures(league.apiLeagueId, season);
      const upcoming = fixtures.filter((f: any) => {
        const s = f.fixture?.status?.short;
        return s === "NS" || s === "TBD";
      });

      const teamOpponent = new Map<
        number,
        { oppId: number; oppName: string }
      >();
      for (const f of upcoming) {
        teamOpponent.set(f.teams.home.id, {
          oppId: f.teams.away.id,
          oppName: f.teams.away.name,
        });
        teamOpponent.set(f.teams.away.id, {
          oppId: f.teams.home.id,
          oppName: f.teams.home.name,
        });
      }

      for (const entry of all) {
        const pos = mapApiPosition(entry.player.position);
        if (!pos) continue;
        const stat = entry.statistics?.[0];
        if (!stat) continue;
        const teamId = stat.team?.id;
        const opp = teamOpponent.get(teamId);
        if (!opp) continue;

        const goals = stat.goals?.total ?? 0;
        const assists = stat.goals?.assists ?? 0;
        const apps = stat.games?.appearences ?? 1;
        const goalWeight = league.scoring.goal[pos] ?? 4;
        const avgPoints =
          apps > 0
            ? (goals * goalWeight + assists * league.scoring.assist) / apps
            : 0;

        const goalsConceded = 1.3;
        const weakness = goalsConceded / 1.3;

        candidates.push({
          id: entry.player.id,
          name: entry.player.name,
          teamId,
          teamName: stat.team?.name ?? "?",
          position: pos,
          avgPoints,
          opponentName: opp.oppName,
          opponentWeakness: goalsConceded,
          adjustedScore: avgPoints * weakness,
          sampleSize: apps,
        });
      }
    }

    const squad = optimizeSquad(candidates);
    setCached(cacheKey, squad);
    return NextResponse.json(squad);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message ?? "Veri çekilemedi" },
      { status: 500 }
    );
  }
}
