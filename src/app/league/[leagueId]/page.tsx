import { notFound } from "next/navigation";
import Link from "next/link";
import { LEAGUES, LeagueId } from "@/config/leagues";
import TopPlayersClient from "./TopPlayersClient";

export default function LeaguePage({ params }: { params: { leagueId: string } }) {
  const league = LEAGUES[params.leagueId as LeagueId];
  if (!league) notFound();

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">{league.name}</h1>
            <p className="text-slate-400 mt-1">Pozisyon bazlı en yüksek puanlılar</p>
          </div>
          <Link
            href={`/league/${league.id}/suggestions`}
            className="w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center text-2xl font-bold transition-colors"
            title="Haftanın önerileri"
          >
            +
          </Link>
        </div>
        <TopPlayersClient leagueId={league.id} />
      </div>
    </main>
  );
}
