export interface Scene {
  enter(): void;
  exit(): void;
  resize(): void;
  destroy(): void;
}

export class SceneManager {
  private current: Scene | null = null;

  goto(next: Scene): void {
    this.current?.exit();
    this.current = next;
    next.enter();
  }

  resize(): void {
    this.current?.resize();
  }
}
