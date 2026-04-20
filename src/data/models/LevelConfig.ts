export interface LevelItemEntry {
  itemId: string;
  count: number;
}

export interface LevelConfig {
  id: number;
  trayCapacity: number;
  matchCount: number;
  boardRadius: number;
  items: LevelItemEntry[];
  boosters?: string[];
}
