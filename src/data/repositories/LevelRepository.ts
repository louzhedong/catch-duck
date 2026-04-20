import { LevelConfig } from "../models/LevelConfig";

export class LevelRepository {
  async load(levelId: number): Promise<LevelConfig> {
    const response = await fetch(`/assets/levels/level-${levelId}.json`);
    if (!response.ok) {
      throw new Error(`Failed to load level-${levelId}.json`);
    }

    return (await response.json()) as LevelConfig;
  }
}
