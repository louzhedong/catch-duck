export interface RuntimeItemState {
  uid: string;
  itemId: string;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  stackLayer: number;
  depth: number;
  angle: number;
  scale: number;
  isBlocked: boolean;
  isCollected: boolean;
}
