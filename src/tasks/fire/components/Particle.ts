import * as PIXI from 'pixi.js';

export interface ParticleConfig {
  cx: number;
  baseY: number;
}

const rand = (min: number, max: number): number =>
  Math.random() * (max - min) + min;

interface ColourStop { t: number; r: number; g: number; b: number }

// white-yellow core → yellow → orange → red → dying ember
const FIRE_COLOURS: ColourStop[] = [
  { t: 0.00, r: 255, g: 255, b: 220 },
  { t: 0.20, r: 255, g: 200, b: 0 },
  { t: 0.50, r: 255, g: 80, b: 0 },
  { t: 0.75, r: 255, g: 20, b: 0 },
  { t: 1.00, r: 100, g: 0, b: 0 },
];

export function sampleFireColour(t: number): number {
  let lo = FIRE_COLOURS[0];
  let hi = FIRE_COLOURS[FIRE_COLOURS.length - 1];

  for (let i = 0; i < FIRE_COLOURS.length - 1; i++) {
    if (t <= FIRE_COLOURS[i + 1].t) {
      lo = FIRE_COLOURS[i];
      hi = FIRE_COLOURS[i + 1];
      break;
    }
  }

  const range = hi.t - lo.t;
  const p = range === 0 ? 0 : (t - lo.t) / range;

  const r = Math.round(lo.r + (hi.r - lo.r) * p);
  const g = Math.round(lo.g + (hi.g - lo.g) * p);
  const b = Math.round(lo.b + (hi.b - lo.b) * p);

  return (r << 16) | (g << 8) | b;
}

// radial gradient with stops to create fire feel
export function createFlameTexture(): PIXI.Texture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.25, 'rgba(255, 200, 80, 0.8)');
  grad.addColorStop(0.6, 'rgba(255, 60, 0, 0.4)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return PIXI.Texture.from(canvas);
}

export class FireParticle {
  sprite: PIXI.Sprite;
  vx: number = 0;
  vy: number = 0;
  life: number = 0;
  maxLife: number = 0;
  baseScaleX: number = 0;
  baseScaleY: number = 0;
  turbulence: number = 0;
  wobble: number = 0;
  wobbleSpeed: number = 0;

  constructor(texture: PIXI.Texture, config: ParticleConfig) {
    this.sprite = new PIXI.Sprite(texture);
    this.sprite.name = 'flame';
    this.sprite.anchor.set(0.5, 0.5);
    this.sprite.blendMode = PIXI.BLEND_MODES.ADD;
    this.respawn(config);
    this.life = Math.floor(rand(0, this.maxLife)); // stagger initial spawn
  }

  private respawn(config: ParticleConfig): void {
    this.sprite.x = config.cx + rand(-25, 25);
    this.sprite.y = config.baseY;
    this.vx = rand(-0.5, 0.5);
    this.vy = rand(-2.5, -1.5);
    this.life = 0;
    this.maxLife = rand(120, 200);
    this.baseScaleX = rand(1.4, 2.2);
    this.baseScaleY = rand(1.6, 2.6);
    this.turbulence = rand(-0.02, 0.02);
    this.wobble = rand(0, Math.PI * 2);
    this.wobbleSpeed = rand(0.03, 0.07);
  }

  public update(config: ParticleConfig): void {
    this.wobble += this.wobbleSpeed;
    this.vx += this.turbulence + Math.sin(this.wobble) * 0.1;
    this.vy -= 0.006;
    this.sprite.x += this.vx;
    this.sprite.y += this.vy;
    this.life++;

    if (this.life >= this.maxLife) {
      this.respawn(config);
      return;
    }

    const t = this.life / this.maxLife;

    const alpha =
      t < 0.12 ? t / 0.12 :
      t > 0.65 ? 1 - (t - 0.65) / 0.35 : 1;

    // X shrinks faster than Y — flame stretches vertically as it rises
    const scaleX = this.baseScaleX * (1 - t * 0.65);
    const scaleY = this.baseScaleY * (1 - t * 0.35);
    this.sprite.scale.set(scaleX, scaleY);
    this.sprite.alpha = alpha * 0.9;

    this.sprite.tint = sampleFireColour(t);
  }
}
