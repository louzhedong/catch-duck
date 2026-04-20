import Phaser from "phaser";
import { SceneKeys } from "../app/router/sceneKeys";

export class ResultScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Result);
  }

  create(data: { won: boolean; levelId: number }): void {
    this.add.rectangle(215, 466, 430, 932, 0xd9ccb9);
    this.add.text(215, 340, data.won ? "You Win" : "You Lose", {
      fontFamily: "Arial",
      fontSize: "42px",
      color: "#2b241d"
    }).setOrigin(0.5);

    const restart = this.add.text(215, 520, "Restart", {
      fontFamily: "Arial",
      fontSize: "28px",
      color: "#ffffff",
      backgroundColor: "#8d6e50",
      padding: { left: 22, right: 22, top: 16, bottom: 16 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    restart.on("pointerdown", () => {
      this.scene.start(SceneKeys.Game, { levelId: data.levelId });
    });
  }
}
