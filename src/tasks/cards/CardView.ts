import * as PIXI from 'pixi.js';
import { MainView } from '@/tasks/MainView';
import { DeckSystem } from '@/tasks/cards/controllers/DeckSystem';

export class CardView extends MainView {
  private deck: DeckSystem | null = null;

  constructor(app: PIXI.Application, onHome: () => void) {
    super(app, onHome);
  }

  protected onEnter(): void {
    this.deck = new DeckSystem(this.app, this.container);
  }

  protected onExit(): void {
    this.deck?.destroy();
    this.deck = null;
    this.container.removeChildren();
  }

  protected onResize(): void {
    this.deck?.resize();
  }

  protected onDestroy(): void {
    this.deck?.destroy();
    this.deck = null;
  }
}
