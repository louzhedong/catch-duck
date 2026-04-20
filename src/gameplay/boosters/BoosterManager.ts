import { BoardManager } from "../board/BoardManager";
import { TrayManager } from "../tray/TrayManager";
import { ItemEntity } from "../items/ItemEntity";

export class BoosterManager {
  constructor(
    private readonly board: BoardManager,
    private readonly tray: TrayManager
  ) {}

  useUndo(): ItemEntity | null {
    const item = this.tray.removeLast();
    if (!item) {
      return null;
    }

    this.board.restoreItem(item.uid);
    return this.board.getByUid(item.uid) ?? null;
  }

  useShuffle(): void {
    this.board.shuffle();
  }
}
