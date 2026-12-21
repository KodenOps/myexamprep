// Builds the downloadable study-guide PDFs from src/data/textbooks/*.json.
// Run with: npm run textbooks
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import sharp from 'sharp';
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const TEXTBOOK_DIR = 'src/data/textbooks';
const OUT_DIR = 'public/textbooks';
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 52;
const CONTENT_W = PAGE_W - MARGIN * 2;
const BOTTOM = 68;
const TOP = PAGE_H - 76;
const INK = '#1e2430';
const CREAM = '#fff8ed';
const MUTED = '#5b6472';

const MASCOT_QUOTES = {
  koko: 'Words are like friends. The more you meet, the easier they become.',
  numi: 'Every hard problem is just a pattern wearing a disguise.',
  newton: 'Curiosity is a study skill. Keep asking why.',
  kemi: 'Mistakes are experiments. Change one thing and try again.',
  bibi: 'Life is full of clever adaptations. Look for them.',
  moni: 'Small smart choices add up. That is true for money and for revision.',
  zuri: 'Read slowly enough to hear the characters.',
  tobi: 'Good systems make good outcomes easier.',
};

const MASCOT_NAMES = {
  koko: 'Koko',
  numi: 'Numi',
  newton: 'Newton',
  kemi: 'Kemi',
  bibi: 'Bibi',
  moni: 'Moni',
  zuri: 'Zuri',
  tobi: 'Tobi',
};

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return rgb(
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  );
}

const REPLACEMENTS = [
  ['₦', 'NGN '], ['×', 'x'], ['÷', '/'], ['−', '-'], ['–', '-'], ['—', '-'], ['→', '->'], ['↔', '<->'],
  ['≤', '<='], ['≥', '>='], ['≠', '!='], ['²', '^2'], ['³', '^3'], ['⁴', '^4'], ['⁰', '^0'], ['¹', '^1'],
  ['⁵', '^5'], ['⁶', '^6'], ['⁷', '^7'], ['⁸', '^8'], ['⁹', '^9'], ['⁻', '-'], ['⁺', '+'], ['¹', '1'],
  ['₁', '1'], ['₂', '2'], ['₃', '3'], ['₄', '4'], ['₅', '5'], ['₆', '6'], ['₇', '7'], ['₈', '8'], ['₉', '9'], ['₀', '0'],
  ['√', 'sqrt'], ['π', 'pi'], ['°', ' deg'], ['Δ', 'Delta '], ['α', 'alpha'], ['β', 'beta'], ['ρ', 'rho'],
  ['λ', 'lambda'], ['∫', 'Integral '], ['‘', "'"], ['’', "'"], ['“', '"'], ['”', '"'], ['…', '...'],
  ['·', '*'], ['•', '-'], ['½', '1/2'], ['¼', '1/4'], ['¾', '3/4'], ['∞', 'infinity'], ['™', 'TM'],
  ['®', '(R)'], ['©', '(c)'], ['\u00a0', ' '], ['A x 10^n', 'A x 10^n'],
];

function pdfSafe(input) {
  let text = String(input ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  for (const [from, to] of REPLACEMENTS) text = text.split(from).join(to);
  return text.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '');
}

function wrapText(text, font, size, maxWidth) {
  const paragraphs = pdfSafe(text).split('\n');
  const lines = [];
  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        line = candidate;
      } else {
        if (line) lines.push(line);
        let remainder = word;
        while (font.widthOfTextAtSize(remainder, size) > maxWidth) {
          let cut = remainder.length - 1;
          while (cut > 1 && font.widthOfTextAtSize(remainder.slice(0, cut), size) > maxWidth) cut -= 1;
          lines.push(remainder.slice(0, cut));
          remainder = remainder.slice(cut);
        }
        line = remainder;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

async function buildBook(book, imageCache) {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await doc.embedFont(StandardFonts.HelveticaOblique);
  const regular = (size, color, lineHeight = size * 1.38) => ({ font: fontRegular, size, color, lineHeight });

  const accent = hexToRgb(book.accent);
  const deep = hexToRgb(book.deep);
  const soft = hexToRgb(book.soft);
  const ink = hexToRgb(INK);
  const cream = hexToRgb(CREAM);
  const muted = hexToRgb(MUTED);
  const white = rgb(1, 1, 1);

  doc.setTitle(`${book.title} - MyExamPrep Study Guide`);
  doc.setAuthor('MyExamPrep');
  doc.setSubject(book.description);
  doc.setCreator('MyExamPrep');
  doc.setProducer('MyExamPrep textbook builder');
  doc.setCreationDate(new Date(2026, 11, 21));
  doc.setModificationDate(new Date(2026, 11, 21));

  // ---------- Helpers that work on the current page ----------
  let page;
  let cursorY = TOP;

  function drawText(text, x, topY, options) {
    const lines = wrapText(text, options.font, options.size, options.maxWidth);
    let y = topY;
    for (const line of lines) {
      page.drawText(line, { x, y: y - options.size, size: options.size, font: options.font, color: options.color });
      y -= options.lineHeight ?? options.size * 1.38;
    }
    return y;
  }

  function addInteriorPage() {
    page = doc.addPage([PAGE_W, PAGE_H]);
    page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: cream });
    page.drawText('MyExamPrep', { x: MARGIN, y: PAGE_H - 40, size: 8.5, font: fontBold, color: hexToRgb('#6c4cf1') });
    const rightLabel = pdfSafe(book.title);
    const rightWidth = fontRegular.widthOfTextAtSize(rightLabel, 8);
    page.drawText(rightLabel, { x: PAGE_W - MARGIN - rightWidth, y: PAGE_H - 40, size: 8, font: fontRegular, color: muted });
    page.drawLine({ start: { x: MARGIN, y: PAGE_H - 49 }, end: { x: PAGE_W - MARGIN, y: PAGE_H - 49 }, thickness: 0.7, color: rgb(0.85, 0.84, 0.8) });
    cursorY = TOP;
  }

  function ensureSpace(height) {
    if (cursorY - height < BOTTOM) addInteriorPage();
  }

  function sectionLabel(label, color = deep) {
    ensureSpace(34);
    page.drawText(pdfSafe(label), { x: MARGIN, y: cursorY - 9, size: 9, font: fontBold, color });
    page.drawLine({
      start: { x: MARGIN + fontBold.widthOfTextAtSize(label, 9) + 10, y: cursorY - 5 },
      end: { x: PAGE_W - MARGIN, y: cursorY - 5 },
      thickness: 0.7,
      color,
      opacity: 0.3,
    });
    cursorY -= 22;
  }

  function drawCard({ label, text, tone = 'soft', italic = false }) {
    const pad = 14;
    const textFont = italic ? fontItalic : fontRegular;
    const size = 10.5;
    const lineHeight = 15;
    const lines = wrapText(text, textFont, size, CONTENT_W - pad * 2 - 6);
    const height = 30 + lines.length * lineHeight + 8;
    ensureSpace(height + 16);
    const top = cursorY;
    page.drawRectangle({ x: MARGIN, y: top - height, width: CONTENT_W, height, color: tone === 'soft' ? soft : rgb(0.98, 0.98, 0.96), borderColor: accent, borderWidth: 0.8 });
    page.drawRectangle({ x: MARGIN, y: top - height, width: 5, height, color: deep });
    page.drawText(pdfSafe(label), { x: MARGIN + pad + 4, y: top - 17, size: 8.5, font: fontBold, color: deep });
    let y = top - 29;
    for (const line of lines) {
      page.drawText(line, { x: MARGIN + pad + 4, y: y - size, size, font: textFont, color: ink });
      y -= lineHeight;
    }
    cursorY = top - height - 16;
  }

  // ---------- Cover ----------
  const cover = doc.addPage([PAGE_W, PAGE_H]);
  page = cover;
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: soft });
  page.drawCircle({ x: PAGE_W - 46, y: PAGE_H - 70, size: 132, color: accent, opacity: 0.45 });
  page.drawCircle({ x: 24, y: 130, size: 96, color: accent, opacity: 0.35 });
  page.drawCircle({ x: PAGE_W - 96, y: 242, size: 30, color: deep, opacity: 0.16 });

  // Brand row
  page.drawRectangle({ x: MARGIN, y: PAGE_H - 74, width: 28, height: 28, color: hexToRgb('#6c4cf1') });
  page.drawText('M', { x: MARGIN + 6, y: PAGE_H - 67, size: 18, font: fontBold, color: cream });
  page.drawText('MyExamPrep', { x: MARGIN + 38, y: PAGE_H - 63, size: 12, font: fontBold, color: ink });
  page.drawText('STUDY GUIDE', { x: PAGE_W - MARGIN - 82, y: PAGE_H - 63, size: 9, font: fontBold, color: deep });

  // Title block
  const titleTop = PAGE_H - 150;
  let coverY = drawText(book.title, MARGIN, titleTop, { font: fontBold, size: 35, color: ink, lineHeight: 41, maxWidth: 290 });
  coverY -= 12;
  coverY = drawText(book.subtitle, MARGIN, coverY, { font: fontRegular, size: 15, color: deep, lineHeight: 21, maxWidth: 285 });
  coverY -= 14;
  coverY = drawText(book.description, MARGIN, coverY, { font: fontRegular, size: 10.5, color: muted, lineHeight: 16, maxWidth: 280 });

  // Feature chips
  let chipY = 196;
  for (const chip of [`${book.chapters.length} chapters`, 'Worked examples', 'Exam tips', 'Quick checks']) {
    const chipW = fontBold.widthOfTextAtSize(pdfSafe(chip), 8.5) + 24;
    page.drawRectangle({ x: MARGIN, y: chipY, width: chipW, height: 24, color: cream, borderColor: ink, borderWidth: 1 });
    page.drawText(pdfSafe(chip), { x: MARGIN + 12, y: chipY + 8, size: 8.5, font: fontBold, color: ink });
    chipY -= 33;
  }

  // Mascot card
  const mascotPng = imageCache[book.mascot];
  const mascotImage = await doc.embedPng(mascotPng);
  const cardX = 315;
  const cardY = 200;
  const cardSize = 232;
  page.drawRectangle({ x: cardX + 7, y: cardY - 7, width: cardSize, height: cardSize, color: ink });
  page.drawRectangle({ x: cardX, y: cardY, width: cardSize, height: cardSize, color: cream, borderColor: ink, borderWidth: 1.5 });
  page.drawImage(mascotImage, { x: cardX + 3, y: cardY + 4, width: cardSize - 6, height: cardSize - 6 });

  const mascotName = MASCOT_NAMES[book.mascot] ?? 'Your guide';
  const quote = `"${MASCOT_QUOTES[book.mascot] ?? ''}"`;
  page.drawText(`${mascotName} says`, { x: cardX, y: cardY - 28, size: 9, font: fontBold, color: deep });
  drawText(quote, cardX, cardY - 40, { font: fontItalic, size: 9.5, color: muted, lineHeight: 13.5, maxWidth: 228 });

  // Bottom strip
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: 58, color: ink });
  page.drawText('MyExamPrep  /  JAMB-style practice guide', { x: MARGIN, y: 24, size: 9, font: fontBold, color: cream });
  const footRight = 'Original study guide';
  page.drawText(footRight, { x: PAGE_W - MARGIN - fontRegular.widthOfTextAtSize(footRight, 8.5), y: 24.5, size: 8.5, font: fontRegular, color: rgb(0.8, 0.8, 0.82) });

  // ---------- Welcome / contents page ----------
  addInteriorPage();
  page.drawRectangle({ x: MARGIN, y: cursorY - 23, width: 86, height: 23, color: deep });
  page.drawText('START HERE', { x: MARGIN + 10, y: cursorY - 16, size: 8, font: fontBold, color: cream });
  cursorY -= 40;
  cursorY = drawText('Welcome, scholar.', MARGIN, cursorY, { font: fontBold, size: 27, color: ink, lineHeight: 33, maxWidth: CONTENT_W }) - 10;
  const intro =
    'This guide is built for active revision, not passive reading. Each chapter gives you the big ideas in plain language, one worked example, one exam tip and a quick check so you can test yourself immediately. Keep a pencil nearby and answer each quick check before you look at the explanation.';
  cursorY = drawText(intro, MARGIN, cursorY, { font: fontRegular, size: 11, color: ink, lineHeight: 17, maxWidth: CONTENT_W }) - 22;

  sectionLabel('INSIDE THIS GUIDE');
  for (let i = 0; i < book.chapters.length; i += 1) {
    const chapter = book.chapters[i];
    ensureSpace(42);
    const top = cursorY;
    page.drawCircle({ x: MARGIN + 12, y: top - 13, size: 12, color: accent });
    const num = String(i + 1);
    page.drawText(num, { x: MARGIN + 12 - fontBold.widthOfTextAtSize(num, 10) / 2, y: top - 16.5, size: 10, font: fontBold, color: ink });
    page.drawText(pdfSafe(chapter.title), { x: MARGIN + 34, y: top - 17, size: 12, font: fontBold, color: ink });
    cursorY = top - 34;
  }
  cursorY -= 8;

  sectionLabel('HOW TO USE THIS GUIDE');
  const steps = [
    ['Read the summary first.', 'It gives you the shape of the chapter before the details arrive.'],
    ['Study the key ideas and worked example.', 'Copy the method, not just the answer.'],
    ['Cover the answer and try the quick check.', 'If you miss it, read the explanation and try again tomorrow.'],
  ];
  for (const [title, detail] of steps) {
    ensureSpace(44);
    const top = cursorY;
    page.drawRectangle({ x: MARGIN, y: top - 30, width: 4, height: 30, color: deep });
    page.drawText(pdfSafe(title), { x: MARGIN + 14, y: top - 11, size: 10.5, font: fontBold, color: ink });
    const end = drawText(detail, MARGIN + 14, top - 15, { font: fontRegular, size: 10, color: muted, lineHeight: 14.5, maxWidth: CONTENT_W - 18 });
    cursorY = Math.min(end, top - 34) - 8;
  }

  // ---------- Chapters ----------
  for (let i = 0; i < book.chapters.length; i += 1) {
    const chapter = book.chapters[i];
    addInteriorPage();
    const topStart = cursorY;

    // Chapter number badge
    page.drawRectangle({ x: MARGIN, y: cursorY - 24, width: 98, height: 24, color: deep });
    page.drawText(`CHAPTER ${i + 1}`, { x: MARGIN + 12, y: cursorY - 16, size: 8.5, font: fontBold, color: cream });
    cursorY -= 40;

    cursorY = drawText(chapter.title, MARGIN, cursorY, { font: fontBold, size: 25, color: ink, lineHeight: 31, maxWidth: CONTENT_W }) - 12;
    cursorY = drawText(chapter.summary, MARGIN, cursorY, { font: fontRegular, size: 11, color: ink, lineHeight: 17, maxWidth: CONTENT_W }) - 20;
    page.drawLine({ start: { x: MARGIN, y: cursorY }, end: { x: PAGE_W - MARGIN, y: cursorY }, thickness: 0.8, color: accent });
    cursorY -= 18;

    sectionLabel('KEY IDEAS');
    for (const idea of chapter.keyPoints) {
      const lines = wrapText(idea, fontRegular, 10.5, CONTENT_W - 18);
      const height = lines.length * 15 + 6;
      ensureSpace(height);
      page.drawCircle({ x: MARGIN + 4, y: cursorY - 8, size: 2.8, color: deep });
      let y = cursorY;
      for (const line of lines) {
        page.drawText(line, { x: MARGIN + 18, y: y - 10.5, size: 10.5, font: fontRegular, color: ink });
        y -= 15;
      }
      cursorY = y - 6;
    }
    cursorY -= 8;

    drawCard({ label: 'WORKED EXAMPLE', text: chapter.example, tone: 'soft' });
    drawCard({ label: 'EXAM TIP', text: chapter.examTip, tone: 'plain', italic: true });

    // Quick check block, kept together
    const q = chapter.quickCheck;
    const pad = 14;
    const qLines = wrapText(q.question, fontBold, 10.5, CONTENT_W - pad * 2);
    const optionLines = q.options.map((option, idx) => {
      const prefix = `${String.fromCharCode(65 + idx)}.  `;
      return { prefix, lines: wrapText(option, fontRegular, 10, CONTENT_W - pad * 2 - 20) };
    });
    const answerLetter = String.fromCharCode(65 + q.answer);
    const answerLines = wrapText(`Answer: ${answerLetter}. ${q.explanation}`, fontItalic, 10, CONTENT_W - pad * 2);
    const height =
      pad + 12 + 8 + qLines.length * 15 + 6 + optionLines.reduce((sum, item) => sum + item.lines.length * 14, 0) + 12 + 12 + answerLines.length * 14 + pad;
    ensureSpace(height + 10);
    if (cursorY < topStart) {
      // Fresh page was started; header already drawn.
    }
    const boxTop = cursorY;
    page.drawRectangle({ x: MARGIN, y: boxTop - height, width: CONTENT_W, height, color: cream, borderColor: ink, borderWidth: 1.2 });
    page.drawRectangle({ x: MARGIN, y: boxTop - 24, width: CONTENT_W, height: 24, color: accent });
    page.drawText('QUICK CHECK', { x: MARGIN + pad, y: boxTop - 16, size: 8.5, font: fontBold, color: ink });

    let y = boxTop - 34;
    for (const line of qLines) {
      page.drawText(line, { x: MARGIN + pad, y: y - 10.5, size: 10.5, font: fontBold, color: ink });
      y -= 15;
    }
    y -= 6;
    for (const option of optionLines) {
      page.drawText(option.prefix, { x: MARGIN + pad, y: y - 10, size: 10, font: fontBold, color: deep });
      const prefixWidth = fontBold.widthOfTextAtSize(option.prefix, 10);
      let optionY = y;
      for (const line of option.lines) {
        page.drawText(line, { x: MARGIN + pad + prefixWidth, y: optionY - 10, size: 10, font: fontRegular, color: ink });
        optionY -= 14;
      }
      y = optionY;
    }
    y -= 10;
    page.drawLine({ start: { x: MARGIN + pad, y }, end: { x: PAGE_W - MARGIN - pad, y }, thickness: 0.7, color: ink, opacity: 0.2 });
    y -= 14;
    for (const line of answerLines) {
      page.drawText(line, { x: MARGIN + pad, y: y - 10, size: 10, font: fontItalic, color: muted });
      y -= 14;
    }
    cursorY = boxTop - height - 12;
  }

  // ---------- Exam-day playbook ----------
  addInteriorPage();
  page.drawRectangle({ x: MARGIN, y: cursorY - 23, width: 118, height: 23, color: deep });
  page.drawText('FINAL BOSS', { x: MARGIN + 10, y: cursorY - 16, size: 8, font: fontBold, color: cream });
  cursorY -= 40;
  cursorY = drawText('Exam-day playbook', MARGIN, cursorY, { font: fontBold, size: 27, color: ink, lineHeight: 33, maxWidth: CONTENT_W }) - 10;
  cursorY = drawText(
    'Use these moves in the exam hall and during your final week of revision. They turn what you know into marks.',
    MARGIN,
    cursorY,
    { font: fontRegular, size: 11, color: muted, lineHeight: 17, maxWidth: CONTENT_W },
  ) - 20;

  for (let i = 0; i < book.playbook.length; i += 1) {
    const tip = book.playbook[i];
    const lines = wrapText(tip, fontRegular, 10.5, CONTENT_W - 44);
    const height = lines.length * 15 + 12;
    ensureSpace(height + 8);
    const top = cursorY;
    page.drawCircle({ x: MARGIN + 12, y: top - 13, size: 12, color: accent });
    const label = String(i + 1);
    page.drawText(label, { x: MARGIN + 12 - fontBold.widthOfTextAtSize(label, 10) / 2, y: top - 16.5, size: 10, font: fontBold, color: ink });
    let y = top;
    for (const line of lines) {
      page.drawText(line, { x: MARGIN + 36, y: y - 11, size: 10.5, font: fontRegular, color: ink });
      y -= 15;
    }
    cursorY = y - 10;
  }
  cursorY -= 8;

  const streakLines = wrapText(
    'Your streak grows when you log what you learned and complete a topic check on the same day. Log one small idea after every study session. Then take the topic check while the idea is still fresh. Small, daily steps beat one long cramming night.',
    fontRegular,
    10.5,
    CONTENT_W - 28,
  );
  const streakHeight = 34 + streakLines.length * 15 + 12;
  ensureSpace(streakHeight);
  const streakTop = cursorY;
  page.drawRectangle({ x: MARGIN, y: streakTop - streakHeight, width: CONTENT_W, height: streakHeight, color: soft, borderColor: accent, borderWidth: 1 });
  page.drawText('KEEP THE STREAK ALIVE', { x: MARGIN + 14, y: streakTop - 19, size: 8.5, font: fontBold, color: deep });
  let streakY = streakTop - 32;
  for (const line of streakLines) {
    page.drawText(line, { x: MARGIN + 14, y: streakY - 10.5, size: 10.5, font: fontRegular, color: ink });
    streakY -= 15;
  }
  cursorY = streakTop - streakHeight - 18;

  const disclaimer =
    'This is an original MyExamPrep study guide. It is not an official JAMB publication and does not contain official past questions. Always check the current JAMB brochure and syllabus for the latest subjects, topics and set texts.';
  const disclaimerLines = wrapText(disclaimer, fontRegular, 8.5, CONTENT_W);
  ensureSpace(disclaimerLines.length * 12 + 10);
  let discY = cursorY;
  for (const line of disclaimerLines) {
    page.drawText(line, { x: MARGIN, y: discY - 8.5, size: 8.5, font: fontRegular, color: muted });
    discY -= 12;
  }

  // ---------- Footers and page numbers ----------
  const pages = doc.getPages();
  for (let i = 1; i < pages.length; i += 1) {
    const p = pages[i];
    p.drawLine({ start: { x: MARGIN, y: 48 }, end: { x: PAGE_W - MARGIN, y: 48 }, thickness: 0.6, color: rgb(0.82, 0.81, 0.78) });
    p.drawText('MyExamPrep  /  Study guide', { x: MARGIN, y: 32, size: 8, font: fontRegular, color: muted });
    const pageLabel = `Page ${i + 1} of ${pages.length}`;
    p.drawText(pageLabel, { x: PAGE_W - MARGIN - fontRegular.widthOfTextAtSize(pageLabel, 8), y: 32, size: 8, font: fontRegular, color: muted });
  }

  const bytes = await doc.save();
  return { bytes, pageCount: pages.length, doc };
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const files = (await readdir(TEXTBOOK_DIR)).filter((file) => file.endsWith('.json')).sort();
  const imageCache = {};
  for (const name of Object.keys(MASCOT_QUOTES)) {
    imageCache[name] = await sharp(`public/mascots/${name}.webp`).resize(600, 600).png().toBuffer();
  }

  for (const file of files) {
    const book = JSON.parse(await readFile(path.join(TEXTBOOK_DIR, file), 'utf8'));
    const { bytes, pageCount } = await buildBook(book, imageCache);
    const outPath = path.join('public', book.file.replace(/^\//, ''));
    await writeFile(outPath, bytes);
    console.log(`${book.title}: ${pageCount} pages, ${(bytes.length / 1024).toFixed(0)} KB -> ${outPath}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
