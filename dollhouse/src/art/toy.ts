import { Container, Graphics, Text } from 'pixi.js';
import type { Kind, Shirt } from '../world/world.ts';
import { written } from './props.ts';
import { drawThing } from './things.ts';

export const FONT = ['ui-rounded', 'Arial Rounded MT Bold', 'system-ui', 'sans-serif'];

/** A drawn thing, with words on it when it has some. */
export class Toy extends Container {
  private g = new Graphics();
  private words: Text | null = null;
  constructor(private kind: Kind) { super(); this.addChild(this.g); }

  draw(extra: { style?: Shirt; grow?: number; drink?: number; v?: string } = {}) {
    drawThing(this.kind, this.g, { style: 'training', grow: 0, drink: 0, ...extra });
    const w = written(this.kind, extra.v ?? this.kind);
    if (!w) return this;
    this.words ??= this.addChild(new Text({ resolution: 2, anchor: 0.5, style: { fontFamily: FONT, fontWeight: '800', fontSize: w.size, fill: w.color, align: 'center', ...(w.wrap ? { wordWrap: true, wordWrapWidth: w.wrap, lineHeight: w.size * 1.1 } : {}) } }));
    this.words.style.fontSize = w.size;
    this.words.text = w.text;
    this.words.position.set(this.kind === 'tag' ? 8 : 0, -w.y);
    return this;
  }
}
