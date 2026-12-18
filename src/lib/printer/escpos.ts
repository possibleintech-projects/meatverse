import { PRINTER } from '@/constants/admin-print';

const ESC = 0x1b;
const GS = 0x1d;

/** Characters the printer's CP437 font lacks, spelled out in ASCII. Anything else non-ASCII prints as "?". */
const ASCII_SWAPS: [RegExp, string][] = [
  [/₹/g, 'Rs.'],
  [/×/g, 'x'],
  [/[–—]/g, '-'],
  [/[‘’]/g, "'"],
  [/[“”]/g, '"'],
  [/…/g, '...'],
];

export function toAscii(text: string): string {
  let out = text;
  for (const [pattern, swap] of ASCII_SWAPS) out = out.replace(pattern, swap);
  return out.replace(/[^\x20-\x7e\n]/g, '?');
}

/** Breaks text into lines of at most `width` characters, at spaces where possible. Leading spaces indent every line. */
export function wrap(text: string, width: number): string[] {
  const indent = /^ */.exec(text)?.[0] ?? '';
  if (indent) return wrap(text.slice(indent.length), width - indent.length).map((line) => indent + line);
  const lines: string[] = [];
  let line = '';
  for (const word of toAscii(text).split(/\s+/).filter(Boolean)) {
    if (word.length > width) {
      if (line) lines.push(line);
      for (let i = 0; i < word.length; i += width) lines.push(word.slice(i, i + width));
      line = lines.pop() ?? '';
      continue;
    }
    if (!line) line = word;
    else if (line.length + 1 + word.length <= width) line += ` ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length > 0 ? lines : [''];
}

/** Small ESC/POS command builder: chain calls, then take `bytes()`. */
export class EscPos {
  private readonly parts: number[] = [ESC, 0x40];
  readonly columns: number = PRINTER.columns;

  raw(bytes: ArrayLike<number>): this {
    for (let i = 0; i < bytes.length; i += 1) this.parts.push(bytes[i]);
    return this;
  }

  align(where: 'left' | 'center' | 'right'): this {
    return this.raw([ESC, 0x61, where === 'left' ? 0 : where === 'center' ? 1 : 2]);
  }

  bold(on: boolean): this {
    return this.raw([ESC, 0x45, on ? 1 : 0]);
  }

  /** Character size multiplier, 1 to 8 for width and height. */
  size(width: number, height: number = width): this {
    return this.raw([GS, 0x21, ((width - 1) << 4) | (height - 1)]);
  }

  text(value: string): this {
    const ascii = toAscii(value);
    for (let i = 0; i < ascii.length; i += 1) this.parts.push(ascii.charCodeAt(i));
    return this;
  }

  line(value = ''): this {
    return this.text(value).raw([0x0a]);
  }

  /** Text wrapped to the roll width; pass `columns` when the font is enlarged. */
  wrapped(value: string, columns: number = this.columns): this {
    for (const line of wrap(value, columns)) this.line(line);
    return this;
  }

  /** Left text and right text on one line; long left text wraps above the amount. */
  row(left: string, right: string): this {
    const room = this.columns - right.length - 1;
    const lines = wrap(left, room);
    const last = lines.pop() ?? '';
    for (const line of lines) this.line(line);
    return this.line(`${last.padEnd(room)} ${right}`);
  }

  rule(char = '-'): this {
    return this.line(char.repeat(this.columns));
  }

  feed(lines: number): this {
    return this.raw([ESC, 0x64, lines]);
  }

  /** 1-bit image, `width` a multiple of 8, rows packed most significant bit first (GS v 0). */
  raster(data: Uint8Array, width: number, height: number): this {
    const bytesWide = width / 8;
    return this.raw([GS, 0x76, 0x30, 0, bytesWide & 0xff, bytesWide >> 8, height & 0xff, height >> 8]).raw(data);
  }

  bytes(): Uint8Array {
    return Uint8Array.from(this.parts);
  }
}
