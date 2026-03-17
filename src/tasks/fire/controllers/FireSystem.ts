import * as PIXI from 'pixi.js';
import { FireParticle, createFlameTexture } from '@/tasks/fire/components/Particle';
import type { ParticleConfig } from '@/tasks/fire/components/Particle';

const PARTICLE_COUNT = 10;

export class FireSystem {
  private app: PIXI.Application;
  private glowGraphics: PIXI.Graphics;
  private particles: FireParticle[] = [];
  private flameTexture: PIXI.Texture;
  private logsGraphics: PIXI.Graphics;
  private config: ParticleConfig;

  constructor(app: PIXI.Application, root: PIXI.Container) {
    this.app = app;
    this.config = {
      cx: app.screen.width / 2,
      baseY: app.screen.height - 28,
    };
    
    this.flameTexture = createFlameTexture()

    this.glowGraphics = new PIXI.Graphics();
    this.glowGraphics.blendMode = PIXI.BLEND_MODES.ADD;
    this.drawGlow();
    this.glowGraphics.x = this.config.cx;
    this.glowGraphics.y = this.config.baseY;
    root.addChild(this.glowGraphics);

    this.logsGraphics = this.createLogs();
    this.logsGraphics.x = this.config.cx;
    this.logsGraphics.y = app.screen.height;
    root.addChild(this.logsGraphics);

    const particleContainer = new PIXI.Container();
    particleContainer.name = 'particles';
    root.addChild(particleContainer);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = new FireParticle(this.flameTexture, this.config);
      particleContainer.addChild(p.sprite);
      this.particles.push(p);
    }

    this.app.ticker.add(this.update, this);
  }

  resize(): void {
    this.logsGraphics.x = this.app.screen.width / 2;
    this.logsGraphics.y = this.app.screen.height;
    this.glowGraphics.x = this.app.screen.width / 2;
    this.glowGraphics.y = this.app.screen.height - 28;
  }

  private createLogs(): PIXI.Graphics {
    const g = new PIXI.Graphics();
    g.beginFill(0xff3300, 0.18);
    g.drawEllipse(0, -6, 90, 18);
    g.endFill();
    [-38, 0, 38].forEach((offset, i) => {
      g.beginFill(0x1e0e04);
      g.lineStyle(1, 0x3a1e08, 0.8);
      g.drawRoundedRect(offset - 26, -20, 52, 18, 5);
      g.endFill();
      g.beginFill(0xff4400, 0.12 + i * 0.05);
      g.drawEllipse(offset, -14, 18, 5);
      g.endFill();
    });
    return g;
  }

  private update = (): void => {
    this.config.cx = this.app.screen.width / 2;
    this.config.baseY = this.app.screen.height - 28;
    this.particles.forEach(p => p.update(this.config));
  };

  private drawGlow(): void {
    const g = this.glowGraphics;

    g.beginFill(0xff2200, 0.06);
    g.drawEllipse(0, 0, 150, 36);
    g.endFill();

    g.beginFill(0xff5500, 0.10);
    g.drawEllipse(0, 0, 90, 21);
    g.endFill();

    g.beginFill(0xffaa00, 0.12);
    g.drawEllipse(0, 0, 36, 11);
    g.endFill();
  }

  destroy(): void {
    this.app.ticker.remove(this.update, this);
    this.flameTexture.destroy(true);
  }
}
