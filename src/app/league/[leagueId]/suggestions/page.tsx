"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

const POS_LABELS: Record<string, string> = {
  GK: "Kaleci",
  DEF: "Defans",
  MID: "Orta Saha",
  FWD: "Forvet",
};

export default function SuggestionsPage() {
  const params = useParams();
  const leagueId = params.leagueId as string;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/leagues/${leagueId}/suggestions`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [leagueId]);

  if (loading)
    return (
      <div className="p-8 text-slate-400">
        Kadro optimize ediliyor... (API kotası nedeniyle birkaç dakika sürebilir)
      </div>
    );
  if (error) return <div className="p-8 text-red-400">Hata: {error}</div>;
  if (!data) return null;

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <Link href={`/league/${leagueId}`} className="text-emerald-400 text-sm">
          ← Geri
        </Link>
        <h1 className="text-3xl font-bold mt-4 mb-2">Haftanın Önerilen Kadrosu</h1>
        <p className="text-slate-400 mb-2">Diziliş: {data.formation}</p>
        <p className="text-slate-500 text-sm mb-8">
          Son 10 maç ortalaması × rakip savunma zayıflığına göre optimize edildi
        </p>

        {(["GK", "DEF", "MID", "FWD"] as const).map((pos) => (
          <div key={pos} className="mb-8">
            <h2 className="text-lg font-semibold text-emerald-400 mb-3">
              {POS_LABELS[pos]}
            </h2>
            <div className="space-y-2">
              {data.slots
                .filter((s: any) => s.position === pos)
                .map((s: any) => (
                  <div
                    key={s.player.id}
                    className="rounded-lg border border-slate-800 bg-slate-900 p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-semibold">{s.player.name}</span>
                        <span className="text-slate-500 text-sm ml-2">
                          {s.player.teamName}
                        </span>
                      </div>
                      <span className="font-mono text-emerald-400">
                        {s.player.adjustedScore.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm mt-1">{s.reason}</p>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
