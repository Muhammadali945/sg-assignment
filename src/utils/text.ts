import * as PIXI from 'pixi.js';
import { Colors } from '@/utils/colors';

interface TextOptions {
  size?: number;
  fill?: number;
  bold?: boolean;
  letterSpacing?: number;
}

export function makeText(content: string, opts: TextOptions = {}): PIXI.Text {
  return new PIXI.Text(content, {
    fontFamily: 'Courier New',
    fontSize: opts.size ?? 14,
    fill: opts.fill ?? Colors.WHITE,
    fontWeight: opts.bold ? 'bold' : 'normal',
    letterSpacing: opts.letterSpacing ?? 0,
  });
}

export function clamp(min: number, val: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}
