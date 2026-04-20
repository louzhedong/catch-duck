import Phaser from "phaser";
import { itemCatalog } from "../../data/repositories/itemCatalog";
import { RuntimeItemState } from "../../gameplay/items/ItemTypes";

export class HudView {
  private readonly topText: Phaser.GameObjects.Text;
  private readonly hintText: Phaser.GameObjects.Text;
  private readonly trayBoxes: Phaser.GameObjects.Rectangle[] = [];
  private readonly trayLabels: Phaser.GameObjects.Text[] = [];
  private readonly resultText: Phaser.GameObjects.Text;

  constructor(private readonly scene: Phaser.Scene) {
    this.topText = scene.add.text(24, 22, "", {
      fontFamily: "Arial",
      fontSize: "24px",
      color: "#222222"
    });

    this.hintText = scene.add.text(24, 72, "", {
      fontFamily: "Arial",
      fontSize: "18px",
      color: "#604d35"
    });

    scene.add.rectangle(215, 853, 390, 74, 0xe3ddd7, 0.92).setStrokeStyle(3, 0xffffff, 0.75);

    for (let i = 0; i < 7; i += 1) {
      const x = 49 + i * 57;
      const box = scene.add.rectangle(x, 857, 50, 54, 0xb6b2b0, 1).setStrokeStyle(2, 0xf5f2ef, 0.9);
      const label = scene.add.text(x, 857, "-", {
        fontFamily: "Arial",
        fontSize: "14px",
        color: "#ffffff",
        align: "center"
      }).setOrigin(0.5);

      this.trayBoxes.push(box);
      this.trayLabels.push(label);
    }

    this.resultText = scene.add.text(215, 470, "", {
      fontFamily: "Georgia",
      fontSize: "54px",
      color: "#fff7d4",
      stroke: "#7d5731",
      strokeThickness: 8
    }).setOrigin(0.5).setDepth(1000).setVisible(false);
  }

  updateHeader(levelId: number, remaining: number, status: string): void {
    this.topText.setText(`Level ${levelId}   Remaining ${remaining}`);
    this.hintText.setText(`Status: ${status}`);
  }

  updateTray(items: RuntimeItemState[], capacity: number): void {
    for (let i = 0; i < this.trayBoxes.length; i += 1) {
      const box = this.trayBoxes[i];
      const label = this.trayLabels[i];
      if (i >= capacity) {
        box.setVisible(false);
        label.setVisible(false);
        continue;
      }

      box.setVisible(true);
      label.setVisible(true);
      const item = items[i];
      box.setFillStyle(item ? itemCatalog[item.itemId].color : 0xb6b2b0, item ? 1 : 0.9);
      label.setText(item ? itemCatalog[item.itemId].name.slice(0, 4) : "-");
    }
  }

  showHint(text: string): void {
    this.hintText.setText(text);
  }

  getTraySlotPosition(index: number): { x: number; y: number } {
    return { x: 49 + index * 57, y: 857 };
  }

  async playTrayFeedback(index: number): Promise<void> {
    const target = this.trayBoxes[index];
    if (!target) {
      return;
    }

    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: [target, this.trayLabels[index]],
        scaleX: 1.16,
        scaleY: 1.16,
        duration: 90,
        yoyo: true,
        onComplete: () => resolve()
      });
    });
  }

  async playMatchFeedback(itemId: string): Promise<void> {
    const chip = this.scene.add.text(215, 782, `${itemCatalog[itemId].name} x3`, {
      fontFamily: "Arial",
      fontSize: "26px",
      color: "#fffaf2",
      backgroundColor: "#74a653",
      padding: { left: 14, right: 14, top: 10, bottom: 10 }
    }).setOrigin(0.5).setDepth(900);

    this.scene.cameras.main.flash(120, 158, 207, 118, false);

    await new Promise<void>((resolve) => {
      this.scene.tweens.add({
        targets: chip,
        y: 742,
        alpha: 0,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 320,
        onComplete: () => resolve()
      });
    });

    chip.destroy();
  }

  showResult(text: string, color: string): void {
    this.resultText.setText(text);
    this.resultText.setColor(color);
    this.resultText.setAlpha(0);
    this.resultText.setScale(0.7);
    this.resultText.setVisible(true);

    this.scene.tweens.add({
      targets: this.resultText,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 260,
      ease: "Back.Out"
    });
  }
}
