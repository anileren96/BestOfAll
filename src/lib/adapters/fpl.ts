const FPL_BASE = "https://fantasy.premierleague.com/api";

export async function fetchFplBootstrap() {
  const res = await fetch(`${FPL_BASE}/bootstrap-static/`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`FPL bootstrap failed: ${res.status}`);
  return res.json();
}

export async function fetchFplFixtures() {
  const res = await fetch(`${FPL_BASE}/fixtures/`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`FPL fixtures failed: ${res.status}`);
  return res.json();
}
