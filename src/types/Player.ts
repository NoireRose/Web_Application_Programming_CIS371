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
}
