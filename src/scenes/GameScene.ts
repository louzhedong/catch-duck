import Phaser from "phaser";
import { SceneKeys } from "../app/router/sceneKeys";
import { LevelLoader } from "../gameplay/level/LevelLoader";
import { BoardManager } from "../gameplay/board/BoardManager";
import { GameFlowController } from "../gameplay/flow/GameFlowController";
import { ItemEntity } from "../gameplay/items/ItemEntity";
import { HudView } from "../ui/hud/HudView";

export class GameScene extends Phaser.Scene {
  private readonly levelLoader = new LevelLoader();
  private boardManager!: BoardManager;
  private flow!: GameFlowController;
  private hud!: HudView;
  private busy = false;
  private resultTriggered = false;

  constructor() {
    super(SceneKeys.Game);
  }

  async create(data: { levelId?: number }): Promise<void> {
    this.resultTriggered = false;
    this.createBackground();

    this.boardManager = new BoardManager(this);
    this.flow = new GameFlowController(this.boardManager);
    this.hud = new HudView(this);

    this.createActionButtons();

    const levelId = data.levelId ?? 1;
    const level = await this.levelLoader.load(levelId);
    this.flow.startLevel(level, (item) => {
      void this.handleSelect(item);
    });

    this.refreshHud();
  }

  private createBackground(): void {
    this.add.rectangle(215, 466, 430, 932, 0xd9ccb9);
    this.add.ellipse(215, 390, 374, 310, 0x1f1f1f);
    this.add.ellipse(215, 390, 350, 286, 0x393939);
    this.add.ellipse(215, 390, 330, 264, 0x2b2b2b, 0.95);
    this.add.ellipse(215, 567, 330, 48, 0x000000, 0.18);

    const garnish = this.add.graphics();
    garnish.fillStyle(0xc79b6d, 0.9);
    garnish.fillRoundedRect(42, 120, 84, 12, 6);
    garnish.fillRoundedRect(56, 138, 90, 12, 6);
    garnish.fillStyle(0xd4d7e4, 0.8);
    garnish.fillCircle(327, 178, 18);
    garnish.fillStyle(0xf39a29, 0.85);
    garnish.fillCircle(344, 640, 22);
  }

  private createActionButtons(): void {
    this.createButton(70, 746, "Undo", () => {
      if (this.flow.status !== "playing" || this.busy) {
        return;
      }

      const restored = this.flow.boosters.useUndo();
      if (restored) {
        restored.pulseSelectable();
        this.hud.showHint("Undo used");
        this.refreshHud();
      }
    });

    this.createButton(182, 746, "Shuffle", () => {
      if (this.flow.status !== "playing" || this.busy) {
        return;
      }

      this.flow.boosters.useShuffle();
      this.hud.showHint("Shuffled");
      this.refreshHud();
    });

    this.createButton(334, 746, "Restart", () => {
      this.scene.restart({ levelId: this.flow.currentLevel?.id ?? 1 });
    });
  }

  private createButton(x: number, y: number, label: string, onClick: () => void): void {
    const button = this.add.text(x, y, label, {
      fontFamily: "Arial",
      fontSize: "20px",
      color: "#ffffff",
      backgroundColor: "#c68a43",
      padding: { left: 16, right: 16, top: 12, bottom: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    button.on("pointerdown", onClick);
  }

  private async handleSelect(item: ItemEntity): Promise<void> {
    if (this.busy || this.flow.status !== "playing") {
      return;
    }

    this.busy = true;
    item.disableInteractive();
    item.pulseSelectable();

    const trayLength = this.flow.tray.getItems().length;
    const traySlot = this.hud.getTraySlotPosition(trayLength);
    await item.tweenTo(traySlot.x, traySlot.y);
    await this.hud.playTrayFeedback(trayLength);

    const result = this.flow.handleCollectedItem(item);
    this.refreshHud();

    if (result.matchedIds.length > 0) {
      await this.hud.playMatchFeedback(item.state.itemId);
      this.hud.showHint("Matched x3");
    }

    if (!this.resultTriggered && result.status === "won") {
      this.resultTriggered = true;
      this.cameras.main.shake(140, 0.004);
      this.hud.showResult("Great!", "#fff4af");
      this.hud.showHint("Board cleared");
      this.time.delayedCall(900, () => {
        this.scene.start(SceneKeys.Result, { won: true, levelId: this.flow.currentLevel?.id ?? 1 });
      });
    } else if (!this.resultTriggered && result.status === "lost") {
      this.resultTriggered = true;
      this.cameras.main.shake(180, 0.006);
      this.cameras.main.flash(150, 210, 110, 110, false);
      this.hud.showResult("Tray Full", "#ffd7d7");
      this.hud.showHint("Try undo or restart");
      this.time.delayedCall(950, () => {
        this.scene.start(SceneKeys.Result, { won: false, levelId: this.flow.currentLevel?.id ?? 1 });
      });
    }

    this.busy = false;
  }

  private refreshHud(): void {
    const levelId = this.flow.currentLevel?.id ?? 1;
    const trayCapacity = this.flow.currentLevel?.trayCapacity ?? 7;
    this.hud.updateHeader(levelId, this.boardManager.getRemainingCount(), this.flow.status);
    this.hud.updateTray(this.flow.tray.getItems(), trayCapacity);
  }
}
