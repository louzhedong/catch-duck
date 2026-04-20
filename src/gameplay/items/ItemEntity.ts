import Phaser from "phaser";
import { ItemConfig } from "../../data/models/ItemConfig";
import { RuntimeItemState } from "./ItemTypes";

export class ItemEntity extends Phaser.GameObjects.Container {
  readonly state: RuntimeItemState;
  readonly config: ItemConfig;

  private readonly shadow: Phaser.GameObjects.Graphics;
  private readonly bodyShape: Phaser.GameObjects.Graphics;
  private readonly label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, state: RuntimeItemState, config: ItemConfig) {
    super(scene, state.x, state.y);
    this.state = state;
    this.config = config;

    this.shadow = scene.add.graphics();
    this.bodyShape = scene.add.graphics();
    this.label = scene.add.text(0, 0, config.name, {
      fontFamily: "Arial",
      fontSize: "14px",
      color: "#ffffff"
    }).setOrigin(0.5);

    this.add([this.shadow, this.bodyShape, this.label]);
    this.setSize(config.width, config.height);
    this.setDepth(state.depth);
    this.setRotation(Phaser.Math.DegToRad(state.angle));
    this.setScale(state.scale);
    this.setInteractive(
      new Phaser.Geom.Rectangle(-config.width / 2, -config.height / 2, config.width, config.height),
      Phaser.Geom.Rectangle.Contains
    );

    this.redraw();
  }

  setBlocked(blocked: boolean): void {
    this.state.isBlocked = blocked;
    this.redraw();
  }

  setCollected(collected: boolean): void {
    this.state.isCollected = collected;
    this.setVisible(!collected);
    this.disableInteractive();
  }

  restore(): void {
    this.state.isCollected = false;
    this.setPosition(this.state.homeX, this.state.homeY);
    this.setScale(this.state.scale);
    this.setRotation(Phaser.Math.DegToRad(this.state.angle));
    this.setDepth(this.state.depth);
    this.setVisible(true);
    this.setInteractive(
      new Phaser.Geom.Rectangle(
        -this.config.width / 2,
        -this.config.height / 2,
        this.config.width,
        this.config.height
      ),
      Phaser.Geom.Rectangle.Contains
    );
    this.redraw();
  }

  async tweenTo(x: number, y: number, scale = 0.64): Promise<void> {
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: this,
        x,
        y,
        angle: 0,
        scaleX: scale,
        scaleY: scale,
        duration: 260,
        ease: "Back.Out",
        onComplete: () => resolve()
      });
    });
  }

  async playMatchBurst(): Promise<void> {
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: this,
        scaleX: 0,
        scaleY: 0,
        alpha: 0,
        y: this.y - 18,
        duration: 180,
        ease: "Quad.In",
        onComplete: () => resolve()
      });
    });
  }

  pulseSelectable(): void {
    this.scene.tweens.add({
      targets: this,
      scaleX: this.state.scale * 1.06,
      scaleY: this.state.scale * 1.06,
      duration: 90,
      yoyo: true
    });
  }

  private redraw(): void {
    const alpha = this.state.isBlocked ? 0.45 : 1;
    const shadowAlpha = this.state.isBlocked ? 0.1 : 0.22;

    this.shadow.clear();
    this.shadow.fillStyle(0x000000, shadowAlpha);
    this.shadow.fillEllipse(0, this.config.height * 0.28, this.config.width * 0.88, this.config.height * 0.34);

    this.bodyShape.clear();
    this.bodyShape.fillStyle(this.config.color, alpha);
    this.bodyShape.lineStyle(4, 0xffffff, alpha);

    switch (this.config.shape) {
      case "circle":
        this.bodyShape.fillCircle(0, 0, this.config.width * 0.5);
        this.bodyShape.strokeCircle(0, 0, this.config.width * 0.5);
        break;
      case "capsule":
        this.bodyShape.fillRoundedRect(
          -this.config.width / 2,
          -this.config.height / 2,
          this.config.width,
          this.config.height,
          this.config.height / 2
        );
        this.bodyShape.strokeRoundedRect(
          -this.config.width / 2,
          -this.config.height / 2,
          this.config.width,
          this.config.height,
          this.config.height / 2
        );
        break;
      default:
        this.bodyShape.fillRoundedRect(
          -this.config.width / 2,
          -this.config.height / 2,
          this.config.width,
          this.config.height,
          12
        );
        this.bodyShape.strokeRoundedRect(
          -this.config.width / 2,
          -this.config.height / 2,
          this.config.width,
          this.config.height,
          12
        );
        break;
    }

    this.label.setAlpha(alpha);
    this.label.setFontSize(this.state.isBlocked ? "13px" : "14px");
  }
}
