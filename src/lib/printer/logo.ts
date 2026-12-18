import { ADMIN_PRINT_COPY, PRINTER } from '@/constants/admin-print';
import { ASSETS } from '@/constants/assets';
import { loadImage, once, paperCanvas, toRaster, type Raster } from '@/lib/printer/raster';

export type { Raster } from '@/lib/printer/raster';

/** The alien mark, dithered so the face keeps its shading on a black-only thermal head. Built once per page load. */
export const logoRaster = once(async (): Promise<Raster> => {
  const image = await loadImage(ASSETS.brand.icon);
  const width = PRINTER.logoWidth;
  const height = Math.round((image.naturalHeight / image.naturalWidth) * width);
  const { canvas, context } = paperCanvas(width, height);
  context.drawImage(image, 0, 0, width, height);
  return toRaster(canvas, true);
});

/** Lucide "globe" outline, drawn black on the bill. */
const GLOBE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>';

/** Globe icon then the website, as one crisp image: the printer's own font has no icons. */
export const websiteRaster = once(async (): Promise<Raster> => {
  const icon = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(GLOBE_SVG)}`);
  const { size, gap, font } = PRINTER.website;
  const measure = paperCanvas(8, 8).context;
  measure.font = font;
  const textWidth = Math.ceil(measure.measureText(ADMIN_PRINT_COPY.bill.website).width);
  const width = Math.ceil((size + gap + textWidth + 2) / 8) * 8;
  const { canvas, context } = paperCanvas(width, size + 4);
  context.drawImage(icon, 0, 2, size, size);
  context.font = font;
  context.fillStyle = 'black';
  context.textBaseline = 'middle';
  context.fillText(ADMIN_PRINT_COPY.bill.website, size + gap, (size + 4) / 2 + 1);
  return toRaster(canvas, false);
});
