import * as PIXI from 'pixi.js';
import { MainView } from '@/tasks/MainView';
import { makeText, clamp } from '@/utils/text';
import { Colors } from '@/utils/colors';

export interface MenuItem {
  label: string;
  subtitle: string;
  color: number;
  onSelect: () => void;
}

export class HomeView extends MainView {
  private items: MenuItem[];
  private cards: PIXI.Container[] = [];
  private title!: PIXI.Text;

  constructor(app: PIXI.Application, items: MenuItem[]) {
    super(app);
    this.items = items;
  }

  protected onEnter(): void {
    this.buildMenu();
  }

  protected onExit(): void {
    this.container.removeChildren();
    this.cards = [];
  }

  protected onDestroy(): void {}

  protected onResize(): void {
    this.container.removeChildren();
    this.cards = [];
    this.buildMenu();
  }

  private buildMenu(): void {
    const { width, height } = this.app.screen;

    this.title = makeText('SELECT A DEMO', { size: clamp(14, width * 0.03, 20), letterSpacing: 6 });
    this.title.name = 'title';
    this.title.anchor.set(0.5, 0)
    this.title.x = width / 2;
    this.title.y = height * 0.08;
    this.container.addChild(this.title);

    const cardW = clamp(200, width * 0.5, 320);
    const cardH = clamp(54, height * 0.1, 72);
    const gap = clamp(10, height * 0.02, 16);
    const totalH = this.items.length * cardH + (this.items.length - 1) * gap;
    const startY = (height - totalH) / 2;
    const cardX = (width - cardW) / 2;

    this.items.forEach((item, i) => {
      const card = this.makeCard(item, cardW, cardH);
      card.x = cardX;
      card.y = startY + i * (cardH + gap);
      this.container.addChild(card);
      this.cards.push(card);
    });
  }

  private makeCard(item: MenuItem, w: number, h: number): PIXI.Container {
    const appCard =new PIXI.Container();
    appCard.name = `card-${item.label}`;

    const bg = new PIXI.Graphics();
    bg.beginFill(0x1c1c1c);
    bg.lineStyle(2, item.color, 1);
    bg.drawRoundedRect(0, 0, w, h, 8);
    bg.endFill();

    const bar = new PIXI.Graphics();
    bar.beginFill(item.color, 1);
    bar.drawRoundedRect(0, 0, 5, h, 2);
    bar.endFill();

    const label = makeText(item.label, { size: clamp(12, h * 0.28, 15), bold: true, letterSpacing: 2 });
    label.anchor.set(0, 0.5);
    label.x = 22;
    label.y = h * 0.38;

    const sub = makeText(item.subtitle, { size: clamp(9, h * 0.18, 11), fill: Colors.GREY, letterSpacing: 1 });
    sub.anchor.set(0, 0.5);
    sub.x = 22;
    sub.y = h * 0.68;

    appCard.addChild(bg, bar, label, sub);
    appCard.interactive = true;
    appCard.cursor = 'pointer';

    appCard.on('pointerover', () => { bg.tint = 0xdddddd; });
    appCard.on('pointerout', () => { bg.tint = 0xffffff; });
    appCard.on('pointertap', () => item.onSelect());

    return appCard;
  }
}
