/** Draw each damage figure once at display resolution, then animate its
 * scale. Re-stroking the same digits at every integer size is expensive in
 * a large crowd. A fixed-size sheet bounds storage across very long runs. */
const FONT_SIZE = 36;
const WIDTH = 128, HEIGHT = 56;
const COLS = 8, CELLS = 128;

export class DamageNumbers {
  private readonly canvas = document.createElement('canvas');
  private readonly ctx: CanvasRenderingContext2D;
  private readonly slots = new Map<string, number>();
  private readonly keys: string[] = [];
  private cursor = 0;

  constructor(font: string) {
    this.canvas.width = WIDTH * COLS;
    this.canvas.height = HEIGHT * (CELLS / COLS);
    this.ctx = this.canvas.getContext('2d')!;
    this.ctx.font = FONT_SIZE + 'px ' + font;
    this.ctx.lineJoin = 'round';
    this.ctx.lineWidth = FONT_SIZE * 0.28;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
  }

  draw(ctx: CanvasRenderingContext2D, text: string, fill: string, stroke: string, x: number, y: number, size: number) {
    const key = text + fill + stroke;
    const slot = this.slots.get(key);
    const n = slot ?? this.cursor;
    const sx = (n % COLS) * WIDTH;
    const sy = Math.floor(n / COLS) * HEIGHT;
    if (slot === undefined) {
      if (this.keys[n]) this.slots.delete(this.keys[n]);
      this.keys[n] = key;
      this.slots.set(key, n);
      this.cursor = (n + 1) % CELLS;
      const c = this.ctx;
      c.clearRect(sx, sy, WIDTH, HEIGHT);
      c.strokeStyle = stroke;
      c.fillStyle = fill;
      const cx = sx + WIDTH / 2, cy = sy + HEIGHT / 2;
      c.strokeText(text, cx, cy, WIDTH - 16);
      c.fillText(text, cx, cy, WIDTH - 16);
    }
    const w = WIDTH * size / FONT_SIZE;
    const h = HEIGHT * size / FONT_SIZE;
    ctx.drawImage(this.canvas, sx, sy, WIDTH, HEIGHT, x - w / 2, y - h / 2, w, h);
  }
}
