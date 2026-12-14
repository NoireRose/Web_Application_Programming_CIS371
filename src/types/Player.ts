export interface Player {
  id: string;
  name: string;
  team: string;
  position: string;
  number: number | null;
  passingYards: number | null;
  rushingYards: number | null;
  receivingYards: number | null;
  touchdowns: number | null;
  gamesPlayed?: number | null;
  passingAttempts?: number | null;
  passingCompletions?: number | null;
  passingTouchdowns?: number | null;
  interceptions?: number | null;
  rushingAttempts?: number | null;
  rushingTouchdowns?: number | null;
  receptions?: number | null;
  receivingTouchdowns?: number | null;
}
