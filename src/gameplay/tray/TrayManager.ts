import { RuntimeItemState } from "../items/ItemTypes";

export interface TrayResult {
  matched: RuntimeItemState[];
  failed: boolean;
}

export class TrayManager {
  private readonly items: RuntimeItemState[] = [];

  constructor(
    private capacity: number,
    private matchCount: number
  ) {}

  configure(capacity: number, matchCount: number): void {
    this.capacity = capacity;
    this.matchCount = matchCount;
    this.items.length = 0;
  }

  addItem(item: RuntimeItemState): TrayResult {
    this.items.push(item);

    const sameType = this.items.filter((entry) => entry.itemId === item.itemId);
    let matched: RuntimeItemState[] = [];

    if (sameType.length >= this.matchCount) {
      matched = sameType.slice(0, this.matchCount);
      for (const entry of matched) {
        const index = this.items.findIndex((candidate) => candidate.uid === entry.uid);
        if (index >= 0) {
          this.items.splice(index, 1);
        }
      }
    }

    return {
      matched,
      failed: this.items.length >= this.capacity
    };
  }

  removeLast(): RuntimeItemState | null {
    return this.items.pop() ?? null;
  }

  getItems(): RuntimeItemState[] {
    return [...this.items];
  }

  isFull(): boolean {
    return this.items.length >= this.capacity;
  }
}
