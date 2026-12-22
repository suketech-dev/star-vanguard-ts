/**
 * Stateless Circle-Circle and Circle-AABB collision helpers separated by layer.
 */
export class CollisionSystem {
  static circleHit(
    x1: number,
    y1: number,
    r1: number,
    x2: number,
    y2: number,
    r2: number
  ): boolean {
    const dx = x1 - x2;
    const dy = y1 - y2;
    const sum = r1 + r2;
    return dx * dx + dy * dy <= sum * sum;
  }

  static circleRectHit(
    cx: number,
    cy: number,
    cr: number,
    rx: number,
    ry: number,
    rw: number,
    rh: number
  ): boolean {
    const halfW = rw * 0.5;
    const halfH = rh * 0.5;
    const closestX = Math.max(rx - halfW, Math.min(cx, rx + halfW));
    const closestY = Math.max(ry - halfH, Math.min(cy, ry + halfH));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= cr * cr;
  }
}
