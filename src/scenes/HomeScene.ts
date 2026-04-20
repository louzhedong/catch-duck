import Phaser from "phaser";
import { SceneKeys } from "../app/router/sceneKeys";

export class HomeScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Home);
  }

  create(): void {
    this.add.rectangle(215, 466, 430, 932, 0xd9ccb9);
    this.add.circle(215, 360, 170, 0x2a2a2a);
    this.add.text(215, 180, "Catch Duck", {
      fontFamily: "Georgia",
      fontSize: "42px",
      color: "#2b241d"
    }).setOrigin(0.5);

    this.add.text(215, 235, "H5 Prototype", {
      fontFamily: "Arial",
      fontSize: "22px",
      color: "#725f49"
    }).setOrigin(0.5);

    const start = this.add.text(215, 650, "Start", {
      fontFamily: "Arial",
      fontSize: "28px",
      color: "#ffffff",
      backgroundColor: "#d38a2c",
      padding: { left: 26, right: 26, top: 16, bottom: 16 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    start.on("pointerdown", () => {
      this.scene.start(SceneKeys.Game, { levelId: 1 });
    });
  }
}
