const BASE = "https://v3.football.api-sports.io";

async function apiGet<T>(
  path: string,
  params: Record<string, string | number> = {}
): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, String(v));
  }
  const res = await fetch(url.toString(), {
    headers: { "x-apisports-key": process.env.API_FOOTBALL_KEY ?? "" },
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`API-Football ${path} failed: ${res.status}`);
  const json = await res.json();
  if (json.errors && Object.keys(json.errors).length > 0) {
    throw new Error(`API-Football error: ${JSON.stringify(json.errors)}`);
  }
  return json.response as T;
}

export async function fetchLeaguePlayers(leagueId: number, season: number, page = 1) {
  const url = new URL(`${BASE}/players`);
  url.searchParams.set("league", String(leagueId));
  url.searchParams.set("season", String(season));
  url.searchParams.set("page", String(page));
  const res = await fetch(url.toString(), {
    headers: { "x-apisports-key": process.env.API_FOOTBALL_KEY ?? "" },
    next: { revalidate: 3600 },
  });
  const json = await res.json();
  return {
    players: (json.response ?? []) as any[],
    totalPages: (json.paging?.total ?? 1) as number,
  };
}

export async function fetchFixtures(leagueId: number, season: number) {
  return apiGet<any[]>("/fixtures", { league: leagueId, season });
}

export async function fetchFixturePlayers(fixtureId: number) {
  return apiGet<any[]>("/fixtures/players", { fixture: fixtureId });
}
