import * as PIXI from 'pixi.js';
import { MainView } from '@/tasks/MainView';
import { FireSystem } from '@/tasks/fire/controllers/FireSystem';

export class FireView extends MainView {
  private fire: FireSystem | null = null;

  constructor(app: PIXI.Application, onHome: () => void) {
    super(app, onHome);
    this.container.y = -app.screen.height/4
  }

  protected onEnter(): void {
    this.fire = new FireSystem(this.app, this.container);
  }

  protected onExit(): void {
    this.fire?.destroy();
    this.fire = null;
    this.container.removeChildren();
  }

  protected onResize(): void {
    this.container.y = -this.app.screen.height / 4;
    this.fire?.resize();
  }

  protected onDestroy(): void {
    this.fire?.destroy();
    this.fire = null;
  }
}
