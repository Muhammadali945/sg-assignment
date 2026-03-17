import * as PIXI from 'pixi.js';

export interface ApiResponse {
  dialogue: { name: string; text: string }[];
  emojies: { name: string; url: string }[];
  avatars: { name: string; url: string; position: 'left' | 'center' | 'right' }[];
}

type TextSegment = { type: 'text'; value: string };
type EmojiSegment = { type: 'emoji'; key: string };
export type Segment = TextSegment | EmojiSegment;

export interface LoadedAssets {
  avatarTextures: Record<string, PIXI.Texture>;
  emojiTextures: Record<string, PIXI.Texture>;
}

const API_URL = 'https://private-624120-softgamesassignment.apiary-mock.com/v2/magicwords';

export async function fetchDialogData(): Promise<ApiResponse> {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error(res.statusText);
  return res.json();
}

function makeFallbackTexture(name: string, size: number): PIXI.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  ctx.fillStyle = '#aaa';
  ctx.font = `${Math.max(10, size * 0.15)}px Courier New`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, size / 2, size / 2);

  return PIXI.Texture.from(canvas);
}

const LOAD_TIMEOUT = 3000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ]);
}

export async function loadAssets(data: ApiResponse): Promise<LoadedAssets> {
  const avatarTextures: Record<string, PIXI.Texture> = {};
  const emojiTextures: Record<string, PIXI.Texture> = {};

  const avatarResults = await Promise.allSettled(
    data.avatars.map(a => withTimeout(PIXI.Texture.fromURL(a.url), LOAD_TIMEOUT).then(t => ({ name: a.name, texture: t })))
  );
  avatarResults.forEach((r, i) => {
    const name = data.avatars[i].name;
    if (r.status === 'fulfilled') {
      avatarTextures[name] = r.value.texture;
    } else {
      avatarTextures[name] = makeFallbackTexture(name, 200);
      //data.avatars[i].name = "fallback"
    }
  });

  const emojiResults = await Promise.allSettled(
    data.emojies.map(e => withTimeout(PIXI.Texture.fromURL(e.url), LOAD_TIMEOUT).then(t => ({ name: e.name, texture: t })))
  );
  emojiResults.forEach((r, i) => {
    const name = data.emojies[i].name;
    if (r.status === 'fulfilled') {
      emojiTextures[name] = r.value.texture;
    } else {
      emojiTextures[name] = makeFallbackTexture(name, 64);
    }
  });

  return { avatarTextures, emojiTextures };
}

let preloaded: Promise<{ data: ApiResponse; assets: LoadedAssets }> | null = null;

//call this at very begining so no loading delay if player select other apps first. the best we can do really
export function preloadDialog(): Promise<{ data: ApiResponse; assets: LoadedAssets }> {
  if (!preloaded) {
    preloaded = fetchDialogData().then(async data => {
      const assets = await loadAssets(data);
      return { data, assets };
    });
  }
  return preloaded;
}

export function parseDialog(text: string): Segment[] {
  return text.split(/(\{[^}]+\})/).map(part => {
    const match = part.match(/^\{(.+)\}$/);
    return match
      ? { type: 'emoji', key: match[1] }
      : { type: 'text', value: part };
  });
}
