import type { jsPDF } from 'jspdf';
import type { CellInput, UserOptions } from 'jspdf-autotable';
import { ADMIN_PDF_COPY, PDF_COLOR, PDF_LAYOUT } from '@/constants/admin-pdf';
import { ASSETS } from '@/constants/assets';
import { CONTACT, SITE } from '@/constants/site';
import { formatIstDateTime } from '@/lib/time/ist';

type Rgb = readonly [number, number, number];
type AutoTable = (doc: jsPDF, options: UserOptions) => void;

export type PdfTable = {
  head: string[];
  body: CellInput[][];
  foot?: CellInput[];
  /** Column index → alignment; numbers and money read best right-aligned. */
  right?: number[];
  /** Column index → fixed width in points; the rest share what is left. */
  widths?: Record<number, number>;
};

const { margin, footer, font } = PDF_LAYOUT;
const BAND = 96;
const fileCache = new Map<string, Promise<string>>();

/** Fetches a file from /public once per session and returns it as base64 (the fonts and the logo). */
function base64(path: string): Promise<string> {
  const cached = fileCache.get(path);
  if (cached) return cached;
  const load = fetch(path)
    .then((res) => {
      if (!res.ok) throw new Error(`${path}: ${res.status}`);
      return res.arrayBuffer();
    })
    .then((buffer) => {
      const bytes = new Uint8Array(buffer);
      let binary = '';
      for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return btoa(binary);
    });
  load.catch(() => fileCache.delete(path));
  fileCache.set(path, load);
  return load;
}

const color = (doc: jsPDF, rgb: Rgb) => doc.setTextColor(rgb[0], rgb[1], rgb[2]);
const fill = (doc: jsPDF, rgb: Rgb) => doc.setFillColor(rgb[0], rgb[1], rgb[2]);

/** One A4 report: branded header band on page 1, headed sections and tables, page numbers on every page. */
export class PdfReport {
  private y: number;

  constructor(
    private readonly doc: jsPDF,
    private readonly autoTable: AutoTable,
    logo: string,
    title: string,
    subtitle: string,
  ) {
    this.y = this.letterhead(logo, title, subtitle);
  }

  private get width() {
    return this.doc.internal.pageSize.getWidth();
  }

  private get bottom() {
    return this.doc.internal.pageSize.getHeight() - margin - footer;
  }

  /** Black band with the alien mark and wordmark, a neon red rule, then the title. */
  private letterhead(logo: string, title: string, subtitle: string): number {
    const { doc } = this;
    fill(doc, PDF_COLOR.black);
    doc.rect(0, 0, this.width, BAND, 'F');
    doc.addImage(logo, 'PNG', margin - 6, 18, 60, 60);
    doc.setFont(font, 'bold').setFontSize(26);
    color(doc, PDF_COLOR.white);
    doc.text(SITE.nameUpper, margin + 62, 50);
    doc.setFontSize(9);
    color(doc, PDF_COLOR.lime);
    doc.text(ADMIN_PDF_COPY.tagline, margin + 63, 66);
    doc.setFont(font, 'normal').setFontSize(8);
    color(doc, PDF_COLOR.mutedOnBlack);
    doc.text(ADMIN_PDF_COPY.generated(formatIstDateTime(new Date().toISOString())), this.width - margin, 44, { align: 'right' });
    doc.text(CONTACT.phone, this.width - margin, 58, { align: 'right' });
    fill(doc, PDF_COLOR.red);
    doc.rect(0, BAND, this.width, 4, 'F');

    const top = BAND + 4 + margin;
    doc.setFont(font, 'bold').setFontSize(20);
    color(doc, PDF_COLOR.ink);
    doc.text(title, margin, top);
    doc.setFont(font, 'normal').setFontSize(10);
    color(doc, PDF_COLOR.muted);
    const lines = doc.splitTextToSize(subtitle, this.width - margin * 2) as string[];
    doc.text(lines, margin, top + 18);
    const ruleY = top + 18 + lines.length * 12;
    doc.setDrawColor(PDF_COLOR.ink[0], PDF_COLOR.ink[1], PDF_COLOR.ink[2]).setLineWidth(1);
    doc.line(margin, ruleY, this.width - margin, ruleY);
    return ruleY + 24;
  }

  /** Moves to a new page when the next block would not fit above the footer. */
  private room(height: number) {
    if (this.y + height <= this.bottom) return;
    this.doc.addPage();
    this.y = margin;
  }

  heading(text: string): this {
    this.room(60);
    this.doc.setFont(font, 'bold').setFontSize(12);
    color(this.doc, PDF_COLOR.ink);
    this.doc.text(text, margin, this.y);
    this.y += 8;
    return this;
  }

  note(text: string): this {
    this.room(20);
    this.doc.setFont(font, 'normal').setFontSize(9);
    color(this.doc, PDF_COLOR.muted);
    const lines = this.doc.splitTextToSize(text, this.width - margin * 2) as string[];
    this.doc.text(lines, margin, this.y + 10);
    this.y += 10 + lines.length * 12 + 12;
    return this;
  }

  table({ head, body, foot, right = [], widths = {} }: PdfTable): this {
    const columnStyles: UserOptions['columnStyles'] = {};
    head.forEach((_, index) => {
      columnStyles[index] = { halign: right.includes(index) ? 'right' : 'left', ...(widths[index] ? { cellWidth: widths[index] } : {}) };
    });
    this.autoTable(this.doc, {
      startY: this.y,
      head: [head],
      body,
      foot: foot ? [foot] : undefined,
      showFoot: 'lastPage',
      theme: 'plain',
      margin: { top: margin, bottom: margin + footer, left: margin, right: margin },
      styles: { font, fontSize: 9, cellPadding: 5, textColor: [...PDF_COLOR.ink], lineColor: [...PDF_COLOR.line], lineWidth: { bottom: 0.5 }, valign: 'top' },
      headStyles: { fontStyle: 'bold', fillColor: [...PDF_COLOR.soft], textColor: [...PDF_COLOR.muted], fontSize: 8 },
      footStyles: { fontStyle: 'bold', lineColor: [...PDF_COLOR.ink], lineWidth: { top: 1 } },
      columnStyles,
      // columnStyles only reach body cells; line up the header and total with their numbers.
      didParseCell: (cell) => {
        if (right.includes(cell.column.index)) cell.cell.styles.halign = 'right';
      },
    });
    const last = (this.doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
    this.y = (last?.finalY ?? this.y) + 26;
    return this;
  }

  /** Stamps the footer on every page, then hands the file to the browser. */
  save(fileName: string) {
    const { doc } = this;
    const pages = doc.getNumberOfPages();
    const y = doc.internal.pageSize.getHeight() - margin + 6;
    for (let page = 1; page <= pages; page += 1) {
      doc.setPage(page);
      doc.setFont(font, 'normal').setFontSize(8);
      color(doc, PDF_COLOR.muted);
      doc.text(ADMIN_PDF_COPY.footer, margin, y);
      doc.text(ADMIN_PDF_COPY.page(page, pages), this.width - margin, y, { align: 'right' });
    }
    doc.save(fileName);
  }
}

/** Loads jsPDF, the table plugin, the fonts and the logo on first use, so none of it ships with the admin pages. */
export async function createReport(title: string, subtitle: string): Promise<PdfReport> {
  const [{ jsPDF }, { autoTable }, regular, bold, logo] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    base64(ASSETS.fonts.regular),
    base64(ASSETS.fonts.bold),
    base64(ASSETS.brand.icon),
  ]);
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.addFileToVFS('Inter-Regular.ttf', regular);
  doc.addFont('Inter-Regular.ttf', font, 'normal');
  doc.addFileToVFS('Inter-Bold.ttf', bold);
  doc.addFont('Inter-Bold.ttf', font, 'bold');
  doc.setProperties({ title: `${SITE.name} ${title}`, creator: SITE.name });
  return new PdfReport(doc, autoTable, logo, title, subtitle);
}
