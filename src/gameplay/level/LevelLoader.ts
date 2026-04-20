import { LevelRepository } from "../../data/repositories/LevelRepository";
import { LevelConfig } from "../../data/models/LevelConfig";

export class LevelLoader {
  private readonly repository = new LevelRepository();

  load(levelId: number): Promise<LevelConfig> {
    return this.repository.load(levelId);
  }
}
