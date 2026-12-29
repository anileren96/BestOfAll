export type LeagueId = "pl" | "ucl" | "tsl";

export interface LeagueConfig {
  id: LeagueId;
  name: string;
  shortName: string;
  apiSource: "fpl" | "api-football";
  apiLeagueId: number;
  positions: { GK: string; DEF: string; MID: string; FWD: string };
  scoring: {
    goal: Record<string, number>;
    assist: number;
    cleanSheet: Record<string, number>;
  };
  squad: { size: number; maxPerTeam: number };
}

export const LEAGUES: Record<LeagueId, LeagueConfig> = {
  pl: {
    id: "pl",
    name: "Premier League",
    shortName: "PL",
    apiSource: "fpl",
    apiLeagueId: 39,
    positions: { GK: "GK", DEF: "DEF", MID: "MID", FWD: "FWD" },
    scoring: {
      goal: { GK: 6, DEF: 6, MID: 5, FWD: 4 },
      assist: 3,
      cleanSheet: { GK: 4, DEF: 4, MID: 1 },
    },
    squad: { size: 15, maxPerTeam: 3 },
  },
  ucl: {
    id: "ucl",
    name: "Champions League",
    shortName: "UCL",
    apiSource: "api-football",
    apiLeagueId: 2,
    positions: { GK: "GK", DEF: "DEF", MID: "MID", FWD: "FWD" },
    scoring: {
      goal: { GK: 6, DEF: 6, MID: 5, FWD: 4 },
      assist: 3,
      cleanSheet: { GK: 4, DEF: 4, MID: 0 },
    },
    squad: { size: 15, maxPerTeam: 3 },
  },
  tsl: {
    id: "tsl",
    name: "Süper Lig",
    shortName: "TSL",
    apiSource: "api-football",
    apiLeagueId: 203,
    positions: { GK: "GK", DEF: "DEF", MID: "MID", FWD: "FWD" },
    scoring: {
      goal: { GK: 10, DEF: 6, MID: 5, FWD: 4 },
      assist: 3,
      cleanSheet: { GK: 4, DEF: 4, MID: 1 },
    },
    squad: { size: 15, maxPerTeam: 3 },
  },
};
