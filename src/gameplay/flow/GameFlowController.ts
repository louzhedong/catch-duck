import { LevelConfig } from "../../data/models/LevelConfig";
import { BoardManager } from "../board/BoardManager";
import { BoosterManager } from "../boosters/BoosterManager";
import { ItemEntity } from "../items/ItemEntity";
import { TrayManager } from "../tray/TrayManager";

export type GameStatus = "ready" | "playing" | "won" | "lost";

export class GameFlowController {
  status: GameStatus = "ready";
  currentLevel: LevelConfig | null = null;
  readonly tray: TrayManager;
  readonly boosters: BoosterManager;

  constructor(private readonly board: BoardManager) {
    this.tray = new TrayManager(7, 3);
    this.boosters = new BoosterManager(this.board, this.tray);
  }

  startLevel(level: LevelConfig, onSelect: (item: ItemEntity) => void): void {
    this.currentLevel = level;
    this.status = "playing";
    this.tray.configure(level.trayCapacity, level.matchCount);
    this.board.build(level, onSelect);
  }

  handleCollectedItem(item: ItemEntity): { matchedIds: string[]; status: GameStatus } {
    const result = this.tray.addItem(item.state);
    this.board.markCollected(item.state.uid);

    if (this.board.getRemainingCount() === 0) {
      this.status = "won";
    } else if (result.failed) {
      this.status = "lost";
    }

    return {
      matchedIds: result.matched.map((entry) => entry.uid),
      status: this.status
    };
  }
}
