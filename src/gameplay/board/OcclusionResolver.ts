import { RuntimeItemState } from "../items/ItemTypes";

export class OcclusionResolver {
  resolve(items: RuntimeItemState[]): Map<string, boolean> {
    const result = new Map<string, boolean>();

    for (const item of items) {
      if (item.isCollected) {
        result.set(item.uid, true);
        continue;
      }

      let blocked = false;
      for (const other of items) {
        if (other.uid === item.uid || other.isCollected) {
          continue;
        }

        const above = other.stackLayer > item.stackLayer;
        const nearX = Math.abs(other.x - item.x) < 54;
        const nearY = Math.abs(other.y - item.y) < 42;

        if (above && nearX && nearY) {
          blocked = true;
          break;
        }
      }

      result.set(item.uid, blocked);
    }

    return result;
  }
}
