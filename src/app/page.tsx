import Link from "next/link";
import { LEAGUES } from "@/config/leagues";

export default function Home() {
  const leagues = Object.values(LEAGUES);
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold mb-2">Fantezi Lig Optimizör</h1>
      <p className="text-slate-400 mb-12">Lig seç, kadro önerilerini gör</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        {leagues.map((l) => (
          <Link
            key={l.id}
            href={`/league/${l.id}`}
            className="group rounded-2xl border border-slate-800 bg-slate-900 p-8 hover:border-emerald-500 hover:bg-slate-800 transition-all"
          >
            <div className="text-5xl font-black text-slate-700 group-hover:text-emerald-500 transition-colors">
              {l.shortName}
            </div>
            <div className="mt-4 text-xl font-semibold">{l.name}</div>
            <div className="mt-2 text-sm text-slate-400">
              {l.squad.size} kişilik kadro · takım başına en fazla {l.squad.maxPerTeam}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
