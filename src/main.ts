import * as PIXI from 'pixi.js';
import { SceneManager } from '@/SceneManager';
import { HomeView } from '@/tasks/HomeView';
import { FireView } from '@/tasks/fire/FireView';
import { CardView } from '@/tasks/cards/CardView';
import { DialogView } from '@/tasks/dialog/DialogView';
import { preloadDialog } from '@/tasks/dialog/controllers/DialogSystem';
import { makeText } from '@/utils/text';
import { Colors } from '@/utils/colors';

const appContainer = document.getElementById('app')!;

function getSize() {
  const r = appContainer.getBoundingClientRect();
  return { width: Math.floor(r.width) || 600, height: Math.floor(r.height) || 480 };
}

const { width, height } = getSize();

const app = new PIXI.Application<HTMLCanvasElement>({
  width,
  height,
  backgroundColor: Colors.BG,
  antialias: true,
  resolution: window.devicePixelRatio || 1,
  autoDensity: true,
});

appContainer.appendChild(app.view);

// for debugging using PIXI JS extension
(globalThis as any).__PIXI_APP__ = app;

const manager = new SceneManager();

const goHome = () => manager.goto(home);

const home = new HomeView(app, [
  {
    label: 'FIRE',
    subtitle: 'Particle Effect',
    color: Colors.GOLD,
    onSelect: () => manager.goto(fireView),
  },
  {
    label: 'CARD DECK',
    subtitle: 'Cards arc animation',
    color: Colors.GREY,
    onSelect: () => manager.goto(cardView),
  },
  {
    label: 'DIALOG',
    subtitle: 'Tap to advance',
    color: Colors.RED,
    onSelect: () => manager.goto(dialogView),
  },
]);

const fireView = new FireView(app, goHome);
const cardView = new CardView(app, goHome);
const dialogView = new DialogView(app, goHome);

manager.goto(home);
preloadDialog();

// fps counter
const fpsText = makeText('', { size: 18, fill: Colors.GREEN });
fpsText.name = 'fps'
fpsText.x = 6;
fpsText.y = 4;
app.stage.addChild(fpsText);
app.ticker.add(() => {
  fpsText.text = `${Math.round(app.ticker.FPS)} fps`
});

let resizeTimer: ReturnType<typeof setTimeout> | null = null;

function onResize() {
  const { width, height } = getSize();
  app.renderer.resize(width, height);
  manager.resize();
}

const ro = new ResizeObserver(() => {
  if (resizeTimer) clearTimeout(resizeTimer);
  resizeTimer = setTimeout(onResize, 120);
});
ro.observe(appContainer);

window.addEventListener('orientationchange', () => {
  setTimeout(onResize, 200); // 200ms to settle
});

window.addEventListener('unload', () => {
  ro.disconnect();
  [home, fireView, cardView, dialogView].forEach(v => v.destroy());
  app.destroy(true, { children: true, texture: true, baseTexture: true });
});
