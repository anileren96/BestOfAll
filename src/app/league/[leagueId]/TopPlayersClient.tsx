"use client";
import { useEffect, useState } from "react";

const POS_LABELS: Record<string, string> = {
  GK: "Kaleci",
  DEF: "Defans",
  MID: "Orta Saha",
  FWD: "Forvet",
};

export default function TopPlayersClient({ leagueId }: { leagueId: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/leagues/${leagueId}/top-players`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [leagueId]);

  if (loading) return <div className="text-slate-400">Yükleniyor...</div>;
  if (error) return <div className="text-red-400">Hata: {error}</div>;
  if (!data) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {(["GK", "DEF", "MID", "FWD"] as const).map((pos) => (
        <div
          key={pos}
          className="rounded-xl border border-slate-800 bg-slate-900 p-5"
        >
          <h2 className="text-lg font-semibold mb-4 text-emerald-400">
            {POS_LABELS[pos]}
          </h2>
          <div className="space-y-3">
            {data.top5[pos]?.map((p: any, i: number) => (
              <div
                key={p.id}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-slate-500 w-4">{i + 1}.</span>
                  <span className="truncate font-medium">{p.name}</span>
                  <span className="text-slate-500 text-xs shrink-0">
                    {p.team}
                  </span>
                </div>
                <span className="font-mono text-emerald-400 shrink-0 ml-2">
                  {p.totalPoints}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
