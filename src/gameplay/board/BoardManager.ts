import Phaser from "phaser";
import { ItemConfig } from "../../data/models/ItemConfig";
import { LevelConfig } from "../../data/models/LevelConfig";
import { itemCatalog } from "../../data/repositories/itemCatalog";
import { buildBoardLayout } from "./BoardLayout";
import { OcclusionResolver } from "./OcclusionResolver";
import { ItemEntity } from "../items/ItemEntity";

export class BoardManager {
  private readonly scene: Phaser.Scene;
  private readonly items = new Map<string, ItemEntity>();
  private readonly occlusionResolver = new OcclusionResolver();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  build(level: LevelConfig, onSelect: (item: ItemEntity) => void): void {
    this.clear();

    const states = buildBoardLayout(level);
    for (const state of states) {
      const config = itemCatalog[state.itemId];
      if (!config) {
        throw new Error(`Missing item config for ${state.itemId}`);
      }

      const entity = new ItemEntity(this.scene, state, config as ItemConfig);
      entity.on("pointerdown", () => {
        if (!entity.state.isBlocked && !entity.state.isCollected) {
          onSelect(entity);
        }
      });

      this.scene.add.existing(entity);
      this.items.set(state.uid, entity);
    }

    this.refreshBlockedState();
  }

  getRemainingCount(): number {
    let count = 0;
    for (const item of this.items.values()) {
      if (!item.state.isCollected) {
        count += 1;
      }
    }

    return count;
  }

  getByUid(uid: string): ItemEntity | undefined {
    return this.items.get(uid);
  }

  getSelectableItems(): ItemEntity[] {
    return Array.from(this.items.values()).filter((item) => !item.state.isCollected && !item.state.isBlocked);
  }

  markCollected(uid: string): void {
    const item = this.items.get(uid);
    if (!item) {
      return;
    }

    item.setCollected(true);
    this.refreshBlockedState();
  }

  restoreItem(uid: string): void {
    const item = this.items.get(uid);
    if (!item) {
      return;
    }

    item.restore();
    this.refreshBlockedState();
  }

  shuffle(): void {
    for (const item of this.items.values()) {
      if (item.state.isCollected) {
        continue;
      }

      item.state.x = Phaser.Math.Between(80, 350);
      item.state.y = Phaser.Math.Between(190, 560) - item.state.stackLayer * 16;
      item.state.homeX = item.state.x;
      item.state.homeY = item.state.y;
      item.state.angle = Phaser.Math.FloatBetween(-28, 28);
      item.setPosition(item.state.x, item.state.y);
      item.setRotation(Phaser.Math.DegToRad(item.state.angle));
      item.state.depth = item.state.y + item.state.stackLayer * 30;
      item.setDepth(item.state.depth);
    }

    this.refreshBlockedState();
  }

  refreshBlockedState(): void {
    const states = Array.from(this.items.values()).map((item) => item.state);
    const blockedMap = this.occlusionResolver.resolve(states);

    for (const item of this.items.values()) {
      item.setBlocked(Boolean(blockedMap.get(item.state.uid)));
      item.setDepth(item.state.depth);
    }
  }

  private clear(): void {
    for (const item of this.items.values()) {
      item.destroy();
    }

    this.items.clear();
  }
}
