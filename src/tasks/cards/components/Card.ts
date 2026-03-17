import * as PIXI from 'pixi.js';

export const CARD_W = 90;
export const CARD_H = 130;

/**
 * Creates a shared texture used by all 144 card sprites.
 * rounded rect border and small diamond centre.
 */
export function createCardTexture(): PIXI.Texture {
  const pad = 2; // padding so border isn't clipped
  const W = CARD_W + pad * 2;
  const H = CARD_H + pad * 2;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const r = 6;

  ctx.roundRect(pad, pad, CARD_W, CARD_H, r);
  ctx.fillStyle = '#1a3a5c';
  ctx.fill();

  ctx.roundRect(pad, pad, CARD_W, CARD_H, r);
  ctx.strokeStyle = '#4a8abf';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.roundRect(pad + 5, pad + 5, CARD_W - 10, CARD_H - 10, r - 2);
  ctx.strokeStyle = '#2a5a8a';
  ctx.lineWidth = 1;
  ctx.stroke();

  const cx = W / 2;
  const cy = H / 2;
  const ds = 10;
  ctx.beginPath();
  ctx.moveTo(cx, cy - ds);
  ctx.lineTo(cx + ds, cy);
  ctx.lineTo(cx, cy + ds);
  ctx.lineTo(cx - ds, cy);
  ctx.closePath();
  ctx.fillStyle = '#4a8abf';
  ctx.fill();

  return PIXI.Texture.from(canvas);
}


export class Card {
  readonly sprite: PIXI.Sprite;

  constructor(texture: PIXI.Texture) {
    this.sprite = new PIXI.Sprite(texture);
    this.sprite.anchor.set(0.5);
  }

  get x(): number { return this.sprite.x; }
  set x(v: number) { this.sprite.x = v; }

  get y(): number { return this.sprite.y; }
  set y(v: number) { this.sprite.y = v; }
}
