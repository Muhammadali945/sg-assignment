import * as PIXI from 'pixi.js';
import { Card, createCardTexture } from '@/tasks/cards/components/Card';

const TOTAL_CARDS = 144;
const MOVE_INTERVAL = 1000;
const ANIM_DURATION = 2000;
const STACK_OFFSET_Y = 0.3;

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; // https://easings.net
}

interface StackPos {
  x: number;
  y: number; // base centre of the stack
}

export class DeckSystem {
  private app: PIXI.Application;
  private root: PIXI.Container;
  private texture: PIXI.Texture;

  private stack1: Card[] = [];
  private stack2: Card[] = [];

  private animCard: Card | null = null;
  private animElapsed: number = 0;
  private animFrom: StackPos = { x: 0, y: 0 };
  private animTo: StackPos = { x: 0, y: 0 };

  private waitElapsed: number = 0;
  private waiting: boolean = true;

  private stackPos1: StackPos = { x: 0, y: 0 };
  private stackPos2: StackPos = { x: 0, y: 0 };

  constructor(app: PIXI.Application, root: PIXI.Container) {
    this.app = app;
    this.root = root;

    this.texture = createCardTexture()
    this.computeStackPositions();
    this.buildDeck();

    this.app.ticker.add(this.update, this);
  }

  resize(): void {
    this.computeStackPositions();
    this.repositionAllCards();
  }

  destroy(): void {
    this.app.ticker.remove(this.update, this);
    this.texture.destroy(true);
  }

  private computeStackPositions(): void {
    const { width, height } = this.app.screen;
    this.stackPos1 = { x: width * 0.3, y: height / 2 };
    this.stackPos2 = { x: width * 0.7, y: height / 2 };
  }

  private buildDeck(): void {
    for (let i = 0; i < TOTAL_CARDS; i++) {
      const card = new Card(this.texture);
      this.root.addChild(card.sprite);
      this.stack1.push(card);
    }
    this.repositionAllCards();
  }

  private repositionAllCards(): void {
    this.repositionStack(this.stack1, this.stackPos1);
    this.repositionStack(this.stack2, this.stackPos2);
  }

  private repositionStack(stack: Card[], pos: StackPos): void {
    stack.forEach((card, i) => {
      card.x = pos.x;
      card.y = pos.y - i * STACK_OFFSET_Y;
    });
  }

  private update = (): void => {
    const dt = this.app.ticker.deltaMS;

    if (this.animCard) {
      this.tickAnimation(dt);
    } else if (this.waiting) {
      this.waitElapsed += dt;
      if (this.waitElapsed >= MOVE_INTERVAL) {
        this.waitElapsed = 0;
        this.waiting = false;
        this.startNextMove();
      }
    }
  };

  private startNextMove(): void {
    // Flip direction when source is empty
    if (this.stack1.length === 0) {
      [this.stack1, this.stack2] = [this.stack2, this.stack1];
      [this.stackPos1, this.stackPos2] = [this.stackPos2, this.stackPos1];
    }

    const card = this.stack1[this.stack1.length - 1];

    // Bring card to front visually
    this.root.removeChild(card.sprite);
    this.root.addChild(card.sprite);

    this.animCard = card;
    this.animElapsed = 0;
    this.animFrom = { x: card.x, y: card.y };
    this.animTo = {
      x: this.stackPos2.x,
      y: this.stackPos2.y - this.stack2.length * STACK_OFFSET_Y,
    };
  }

  // TODO : find a way to handle resizing mid animation. can just snap to end pos.
  private tickAnimation(dt: number): void {
    this.animElapsed += dt;
    const t = Math.min(this.animElapsed / ANIM_DURATION, 1);
    const et = easeInOut(t);

    const card = this.animCard!;
    const from = this.animFrom;
    const to = this.animTo;
    const arcHeight = Math.abs(to.x - from.x) * 0.4;

    //get x on tick using equation for tween effect
    card.x = from.x + (to.x - from.x) * et;
    card.y = from.y + (to.y - from.y) * et - Math.sin(Math.PI * et) * arcHeight;

    if (t >= 1) {
      card.x = to.x;
      card.y = to.y;

      this.stack1.pop();
      this.stack2.push(card);

      this.animCard = null;
      this.waiting = true;
    }
  }
}
