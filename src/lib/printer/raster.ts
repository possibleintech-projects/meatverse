export type Raster = { data: Uint8Array; width: number; height: number };

/** A white canvas of the given size, ready to draw on. */
export function paperCanvas(width: number, height: number): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  context.fillStyle = 'white';
  context.fillRect(0, 0, width, height);
  return { canvas, context };
}

/**
 * Canvas to 1-bit printer dots (width must be a multiple of 8). `dither` spreads grey tones
 * (Floyd–Steinberg) for photos; off gives crisp edges for text and line icons.
 */
export function toRaster(canvas: HTMLCanvasElement, dither: boolean): Raster {
  const { width, height } = canvas;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  const { data: rgba } = context.getImageData(0, 0, width, height);
  const grey = new Float32Array(width * height);
  for (let i = 0; i < grey.length; i += 1) grey[i] = 0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2];

  const data = new Uint8Array((width / 8) * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = y * width + x;
      const ink = grey[i] < 128;
      if (ink) data[y * (width / 8) + (x >> 3)] |= 0x80 >> (x & 7);
      if (!dither) continue;
      const error = grey[i] - (ink ? 0 : 255);
      if (x + 1 < width) grey[i + 1] += (error * 7) / 16;
      if (y + 1 < height) {
        if (x > 0) grey[i + width - 1] += (error * 3) / 16;
        grey[i + width] += (error * 5) / 16;
        if (x + 1 < width) grey[i + width + 1] += error / 16;
      }
    }
  }
  return { data, width, height };
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Image did not load: ${src.slice(0, 40)}`));
    image.src = src;
  });
}

/** Caches a raster for the page's lifetime; a failure is not cached, so the next print retries. */
export function once(build: () => Promise<Raster>): () => Promise<Raster> {
  let cached: Promise<Raster> | null = null;
  return () => {
    cached ??= build().catch((error: unknown) => {
      cached = null;
      throw error;
    });
    return cached;
  };
}
