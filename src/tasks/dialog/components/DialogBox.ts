import * as PIXI from 'pixi.js';
import { parseDialog } from '@/tasks/dialog/controllers/DialogSystem';
import type { LoadedAssets } from '@/tasks/dialog/controllers/DialogSystem';
import { makeText } from '@/utils/text';

export const FONT_SIZE = 16;

export function createAvatarSprite(texture: PIXI.Texture, targetHeight: number): PIXI.Sprite {
  const sprite = new PIXI.Sprite(texture);
  const ratio = targetHeight / sprite.height;
  sprite.scale.set(ratio);
  sprite.anchor.set(0.5, 1);
  return sprite;
}

// add text + emoji at right position and return the container
export function createDialogText(text: string, assets: LoadedAssets, maxWidth: number): PIXI.Container {
  const container = new PIXI.Container();
  container.name = 'dialog';
  const segments = parseDialog(text);

  let cursorX = 0;
  let cursorY = 0;

  for (const seg of segments) {
    if (seg.type === 'text' && seg.value !== '') {
      const words = seg.value.split(' ').filter(w => w !== '');
      let line = '';

      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        const probe = makeText(test, { size: FONT_SIZE });
        const fits = cursorX + probe.width <= maxWidth
        probe.destroy();

        if (!fits && line !== '') {
          const t = makeText(line, { size: FONT_SIZE });
          t.x = cursorX;
          t.y = cursorY;
          container.addChild(t);
          cursorX = 0;
          cursorY += FONT_SIZE + 6;
          line = word;
        } else {
          line = test;
        }
      }

      if (line) {
        const t = makeText(line + ' ', { size: FONT_SIZE });
        t.x = cursorX;
        t.y = cursorY;
        cursorX += t.width;
        container.addChild(t);
      }

    } else if (seg.type === 'emoji') {
      const texture = assets.emojiTextures[seg.key];
      if (!texture) continue;

      const sprite = new PIXI.Sprite(texture);
      sprite.name = seg.key;
      const ratio = FONT_SIZE / sprite.height;
      sprite.scale.set(ratio);

      if (cursorX + sprite.width > maxWidth) {
        cursorX = 0;
        cursorY += FONT_SIZE + 6;
      }

      sprite.x = cursorX;
      sprite.y = cursorY;
      cursorX += sprite.width + 4;
      container.addChild(sprite);
    }
  }

  return container;
}
