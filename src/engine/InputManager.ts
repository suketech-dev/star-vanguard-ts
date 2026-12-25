import { LOGICAL_H, LOGICAL_W } from '../types';

export interface InputCallbacks {
  onUnlockAudio: () => void;
}

export interface MoveVector {
  dx: number;
  dy: number;
}

/**
 * Mobile-only relative touch/pointer drag controller.
 * Keeps the player's finger clear of the ship and prevents accidental scroll/zoom.
 */
export class InputManager {
  private dragging = false;
  private dragPointerId: number | null = null;
  private secondaryPointers = new Set<number>();
  private dragLastX = 0;
  private dragLastY = 0;
  private dragDeltaX = 0;
  private dragDeltaY = 0;
  private touchSensitivity = 1.15;
  private cachedRect: DOMRect | null = null;
  private canvas: HTMLCanvasElement;
  private callbacks: InputCallbacks;

  private readonly onPointerDownBound: (e: PointerEvent) => void;
  private readonly onPointerMoveBound: (e: PointerEvent) => void;
  private readonly onPointerUpBound: (e: PointerEvent) => void;
  private readonly onInvalidateRectBound: () => void;

  constructor(canvas: HTMLCanvasElement, callbacks: InputCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.onPointerDownBound = (e) => this.handlePointerDown(e);
    this.onPointerMoveBound = (e) => this.handlePointerMove(e);
    this.onPointerUpBound = (e) => this.handlePointerUp(e);
    this.onInvalidateRectBound = () => {
      this.cachedRect = null;
    };

    canvas.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
    window.addEventListener('pointerup', this.onPointerUpBound);
    window.addEventListener('pointercancel', this.onPointerUpBound);
    window.addEventListener('resize', this.onInvalidateRectBound);
    window.addEventListener('orientationchange', this.onInvalidateRectBound);
  }

  private refreshRect(): DOMRect {
    const rect = this.canvas.getBoundingClientRect();
    this.cachedRect = rect;
    return rect;
  }

  private toLogical(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.cachedRect ?? this.refreshRect();
    const scaleX = LOGICAL_W / Math.max(1, rect.width);
    const scaleY = LOGICAL_H / Math.max(1, rect.height);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  private handlePointerDown(e: PointerEvent): void {
    this.callbacks.onUnlockAudio();
    if (this.dragPointerId !== null) {
      if (e.pointerId !== this.dragPointerId) this.secondaryPointers.add(e.pointerId);
      return;
    }
    this.refreshRect();
    this.dragging = true;
    this.dragPointerId = e.pointerId;
    const p = this.toLogical(e.clientX, e.clientY);
    this.dragLastX = p.x;
    this.dragLastY = p.y;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.dragging || e.pointerId !== this.dragPointerId) return;
    const p = this.toLogical(e.clientX, e.clientY);
    this.dragDeltaX += (p.x - this.dragLastX) * this.touchSensitivity;
    this.dragDeltaY += (p.y - this.dragLastY) * this.touchSensitivity;
    this.dragLastX = p.x;
    this.dragLastY = p.y;
  }

  private handlePointerUp(e: PointerEvent): void {
    this.secondaryPointers.delete(e.pointerId);
    if (e.pointerId === this.dragPointerId) {
      this.dragging = false;
      this.dragPointerId = null;
    }
  }

  isSecondaryTouchHeld(): boolean {
    return this.secondaryPointers.size > 0;
  }

  consumeMovement(): MoveVector {
    const dx = this.dragDeltaX;
    const dy = this.dragDeltaY;
    this.dragDeltaX = 0;
    this.dragDeltaY = 0;
    return { dx, dy };
  }

  setTouchSensitivity(value: number): void {
    this.touchSensitivity = Math.max(0.8, Math.min(1.8, value));
  }

  clearDrag(): void {
    this.dragging = false;
    this.dragPointerId = null;
    this.secondaryPointers.clear();
    this.dragDeltaX = 0;
    this.dragDeltaY = 0;
  }

  destroy(): void {
    this.canvas.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    window.removeEventListener('pointercancel', this.onPointerUpBound);
    window.removeEventListener('resize', this.onInvalidateRectBound);
    window.removeEventListener('orientationchange', this.onInvalidateRectBound);
  }
}
