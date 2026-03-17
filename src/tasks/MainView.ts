import * as PIXI from 'pixi.js';
import type { Scene } from '@/SceneManager';

export abstract class MainView implements Scene {
  protected readonly app: PIXI.Application;
  protected readonly container: PIXI.Container;

  private readonly goHome?: () => void;
  private homeBtn: HTMLButtonElement | null = null;

  constructor(app: PIXI.Application, onHome?: () => void) {
    this.app = app;
    this.goHome = onHome;

    this.container = new PIXI.Container();
    this.container.name = "AppContainer"
  }

  enter(): void {
    this.app.stage.addChild(this.container);
    if (this.goHome) this.mountHomeButton();
    this.onEnter();
  }

  exit(): void {
    this.app.stage.removeChild(this.container);
    this.unmountHomeButton();
    this.onExit();
  }

  resize(): void {
    this.onResize();
  }

  destroy(): void {
    this.unmountHomeButton();
    this.container.destroy({ children: true });
    this.onDestroy();
  }

  protected abstract onEnter(): void;
  protected abstract onExit(): void;
  protected abstract onResize(): void;
  protected abstract onDestroy(): void;

  private mountHomeButton(): void {
    const btn = document.createElement('button');
    btn.id = 'home-btn';
    btn.textContent = '⌂ Home';
    btn.onclick = () => this.goHome?.();
    document.body.appendChild(btn);
    this.homeBtn = btn;
  }

  private unmountHomeButton(): void {
    this.homeBtn?.remove();
    this.homeBtn = null;
  }
}
