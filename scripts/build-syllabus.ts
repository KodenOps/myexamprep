// Builds one downloadable PDF per syllabus from src/data/syllabus.ts.
// Run with: npx tsx scripts/build-syllabus.ts
import { mkdir, writeFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { SUBJECTS } from '../src/data/subjects';
import { SYLLABUS, type Syllabus } from '../src/data/syllabus';

const OUT_DIR = 'public/syllabus';
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 54;
const CONTENT_W = PAGE_W - MARGIN * 2;

const REPLACEMENTS: Record<string, string> = {
  Δ: 'd',
  λ: 'lambda',
  '−': '-',
  '→': '->',
  '₦': 'N',
  '’': "'",
  '‘': "'",
  '“': '"',
  '”': '"',
  '–': '-',
  '—': '-',
  '…': '...',
  '·': '-',
  '°': ' deg',
  '±': '+/-',
  '²': '2',
  '³': '3',
};

function clean(text: string) {
  let out = text;
  for (const [from, to] of Object.entries(REPLACEMENTS)) out = out.split(from).join(to);
  return out.replace(/[^\x20-\x7E\n]/g, '');
}

const ink = rgb(0.12, 0.14, 0.19);
const soft = rgb(0.38, 0.4, 0.46);

async function buildPdf(entry: Syllabus) {
  const meta = SUBJECTS[entry.subject];
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  doc.setTitle(`${meta.name} - ${entry.year} JAMB Syllabus`);
  doc.setAuthor('MyExamPrep');
  doc.setSubject(entry.official);
  doc.setProducer('MyExamPrep syllabus builder');

  let page = doc.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H - MARGIN;

  const newPage = () => {
    page = doc.addPage([PAGE_W, PAGE_H]);
    y = PAGE_H - MARGIN;
  };

  const space = (amount: number) => {
    y -= amount;
    if (y < MARGIN + 30) newPage();
  };

  const wrap = (text: string, size: number, width: number, font = regular) => {
    const lines: string[] = [];
    for (const paragraph of clean(text).split('\n')) {
      let line = '';
      for (const word of paragraph.split(/\s+/).filter(Boolean)) {
        const next = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(next, size) > width && line) {
          lines.push(line);
          line = word;
        } else {
          line = next;
        }
      }
      lines.push(line);
    }
    return lines;
  };

  const draw = (
    text: string,
    opts: { size?: number; font?: typeof regular; color?: typeof ink; gap?: number; lineHeight?: number } = {},
  ) => {
    const size = opts.size ?? 10.5;
    const font = opts.font ?? regular;
    const color = opts.color ?? ink;
    const lineHeight = opts.lineHeight ?? size * 1.45;
    for (const line of wrap(text, size, CONTENT_W, font)) {
      if (y - lineHeight < MARGIN) newPage();
      page.drawText(line, { x: MARGIN, y: y - size, size, font, color });
      y -= lineHeight;
    }
    y -= opts.gap ?? 0;
  };

  // Header
  page.drawRectangle({ x: 0, y: PAGE_H - 118, width: PAGE_W, height: 118, color: rgb(0.93, 0.95, 1) });
  page.drawText('MyExamPrep', { x: MARGIN, y: PAGE_H - 48, size: 11, font: bold, color: soft });
  page.drawText(clean(meta.name), { x: MARGIN, y: PAGE_H - 80, size: 26, font: bold, color: ink });
  page.drawText(`${entry.year} JAMB UTME Syllabus`, {
    x: MARGIN,
    y: PAGE_H - 102,
    size: 12,
    font: regular,
    color: soft,
  });
  y = PAGE_H - 142;

  draw(entry.official, { size: 10, font: bold, color: soft, gap: 6 });
  draw(entry.intro, { size: 10.5, gap: 12 });

  if (entry.paper) {
    draw('Structure of the paper', { size: 13, font: bold, gap: 6 });
    for (const part of entry.paper) {
      if (y - 16 < MARGIN) newPage();
      page.drawText(clean(part.component), { x: MARGIN, y: y - 10, size: 10, font: regular, color: ink });
      page.drawText(String(part.questions), {
        x: PAGE_W - MARGIN - bold.widthOfTextAtSize(String(part.questions), 10),
        y: y - 10,
        size: 10,
        font: bold,
        color: ink,
      });
      y -= 15;
    }
    y -= 4;
    draw(`Total: ${entry.paperTotal} questions`, { size: 10, font: bold, gap: 10 });
  }

  for (const section of entry.sections) {
    space(6);
    draw(section.title, { size: 13, font: bold, gap: 5 });
    for (const topic of section.topics) {
      draw(topic.title, { size: 10.5, font: bold, gap: 1 });
      draw(topic.detail, { size: 10, color: soft, gap: 7 });
    }
  }

  y -= 6;
  draw('These topics follow the JAMB UTME syllabus. Always check the current JAMB brochure and reading list.', {
    size: 9,
    color: soft,
  });

  const pages = doc.getPages();
  pages.forEach((item, index) => {
    const label = `${meta.name} syllabus - page ${index + 1} of ${pages.length}`;
    item.drawText(clean(label), { x: MARGIN, y: 30, size: 8.5, font: regular, color: soft });
  });

  const bytes = await doc.save();
  await writeFile(`${OUT_DIR}/${entry.file}`, bytes);
  return `${OUT_DIR}/${entry.file}`;
}

await mkdir(OUT_DIR, { recursive: true });
for (const entry of SYLLABUS) {
  console.log('wrote', await buildPdf(entry));
}
