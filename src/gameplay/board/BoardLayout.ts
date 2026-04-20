import Phaser from "phaser";
import { LevelConfig } from "../../data/models/LevelConfig";
import { RuntimeItemState } from "../items/ItemTypes";

export function buildBoardLayout(level: LevelConfig): RuntimeItemState[] {
  const items: RuntimeItemState[] = [];
  let index = 0;
  const centerX = 215;
  const centerY = 392;

  for (const entry of level.items) {
    for (let i = 0; i < entry.count; i += 1) {
      const zone = Phaser.Math.Between(0, 3);
      const minRadius = zone * (level.boardRadius * 0.2);
      const maxRadius = Math.min(level.boardRadius, minRadius + level.boardRadius * 0.34);
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const radius = Phaser.Math.FloatBetween(minRadius, maxRadius);
      const layer = Phaser.Math.Between(0, 6);
      const wobbleX = Phaser.Math.Between(-18, 18);
      const wobbleY = Phaser.Math.Between(-14, 14);
      const x = centerX + Math.cos(angle) * radius + wobbleX;
      const y = centerY + Math.sin(angle) * radius * 0.62 - layer * 18 + wobbleY;
      const rotation = Phaser.Math.FloatBetween(-24, 24);
      const scale = Phaser.Math.FloatBetween(0.92, 1.12);
      const depth = y + layer * 34;

      items.push({
        uid: `${entry.itemId}-${index}`,
        itemId: entry.itemId,
        x,
        y,
        homeX: x,
        homeY: y,
        stackLayer: layer,
        depth,
        angle: rotation,
        scale,
        isBlocked: false,
        isCollected: false
      });

      index += 1;
    }
  }

  return items;
}
