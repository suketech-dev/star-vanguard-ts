export interface Poolable {
  active: boolean;
}

/**
 * Fixed-capacity generic ObjectPool for zero-GC hot game loops.
 */
export class ObjectPool<T extends Poolable> {
  public readonly items: T[];

  constructor(size: number, factory: () => T) {
    this.items = new Array<T>(size);
    for (let i = 0; i < size; i++) {
      const item = factory();
      item.active = false;
      this.items[i] = item;
    }
  }

  acquire(): T | null {
    for (let i = 0; i < this.items.length; i++) {
      if (!this.items[i].active) {
        this.items[i].active = true;
        return this.items[i];
      }
    }
    return null;
  }

  activeCount(): number {
    let count = 0;
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].active) count++;
    }
    return count;
  }

  clear(): void {
    for (let i = 0; i < this.items.length; i++) {
      this.items[i].active = false;
    }
  }
}
