/**
 * 🖨 Build the Character Record Sheet PDF · TODO 302 rework (TODO 331).
 *
 * `build(PDFLib, values)` draws `RecordSheet.template()` with pdf-lib, adds one AcroForm field per template
 * field and fills it from `values` (`RecordSheet.fields(...)`). The fields are left editable, so the sheet can
 * be corrected in any PDF reader before printing. PDFLib is passed in (the vendored copy at
 * `scripts/lib/pdf-lib/`) so node tests and the Foundry client share this code.
 */
import { template } from './record-sheet.mjs';

export async function build(PDFLib, values = {}, opts = {}) {
  const { PDFDocument, StandardFonts, rgb } = PDFLib;
  const doc = await PDFDocument.create();
  doc.setTitle(`${values.name || 'Character'} — Character Record Sheet`);
  doc.setCreator('SR3E for Foundry VTT');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const oblique = await doc.embedFont(StandardFonts.HelveticaBoldOblique);
  const form = doc.getForm();
  const t = template();
  const black = rgb(0, 0, 0), white = rgb(1, 1, 1), grey = rgb(0.45, 0.45, 0.45);
  const gold = rgb(0.784, 0.627, 0.251), steel = rgb(0.62, 0.64, 0.68);   // --sr-gold #c8a040

  t.pages.forEach(spec => {
    const page = doc.addPage([t.width, t.height]);
    const Y = y => t.height - y;   // the template measures from the top

    // Inspired by the book's sheet: heavy black frames, black title bars with white caps, black label tabs —
    // with our own touches (a cut corner, a gold slash) and no publisher artwork. drawSvgPath measures from
    // the TOP-left of (0, height), the same frame as the template.
    const svg = (d, o) => page.drawSvgPath(d, { x: 0, y: t.height, ...o });
    for (const p of spec.panels) {
      const c = p.title ? 8 : 0;   // the cut bottom-right corner of a titled panel
      svg(`M ${p.x} ${p.y} H ${p.x + p.w} V ${p.y + p.h - c} L ${p.x + p.w - c} ${p.y + p.h} H ${p.x} Z`,
        { borderColor: black, borderWidth: p.title ? 1.6 : 1.2 });
      if (p.title) {
        svg(`M ${p.x} ${p.y} H ${p.x + p.w} V ${p.y + 14} H ${p.x} Z`, { color: black });
        const end = p.x + p.w;
        svg(`M ${end - 26} ${p.y + 14} L ${end - 18} ${p.y} H ${end - 13} L ${end - 21} ${p.y + 14} Z`, { color: gold });
        svg(`M ${end - 16} ${p.y + 14} L ${end - 8} ${p.y} H ${end - 5} L ${end - 13} ${p.y + 14} Z`, { color: gold });
        page.drawText(p.title, { x: p.x + 7, y: Y(p.y + 10.2), size: 8.5, font: bold, color: white });
      }
      if (p.tab) {
        const w = bold.widthOfTextAtSize(p.tab, 5.5) + 10;
        svg(`M ${p.x} ${p.y + p.h - 8} H ${p.x + w} L ${p.x + w - 5} ${p.y + p.h} H ${p.x} Z`, { color: black });
        page.drawText(p.tab, { x: p.x + 4, y: Y(p.y + p.h - 2), size: 5.5, font: bold, color: white });
      }
    }
    if (spec.brand) drawBrand(page, svg, spec.brand, { bold, oblique, black, white, gold, steel, Y });
    for (const r of spec.rules) page.drawLine({ start: { x: r.x1, y: Y(r.y) }, end: { x: r.x2, y: Y(r.y) }, thickness: 0.75, color: grey });
    for (const l of spec.labels) {
      const f = l.bold ? bold : font;
      const w = f.widthOfTextAtSize(l.text, l.size);
      const x = l.align === 'right' ? l.x - w : l.align === 'center' ? l.x - w / 2 : l.x;
      page.drawText(l.text, { x, y: Y(l.y), size: l.size, font: f, color: black });
    }

    for (const f of spec.fields) {
      const rect = { x: f.x, y: Y(f.y + f.h), width: f.w, height: f.h, borderWidth: 0 };
      if (f.kind === 'check') {
        const cb = form.createCheckBox(f.name);
        cb.addToPage(page, { ...rect, borderWidth: 1, borderColor: black });
        if (values[f.name] === true) cb.check();
      } else {
        const tf = form.createTextField(f.name);
        if (f.h > 20 && f.size < 9) tf.enableMultiline();
        tf.addToPage(page, { ...rect, font });
        tf.setFontSize(f.size);
        const v = values[f.name];
        if (v !== undefined && v !== null && v !== '') tf.setText(String(v));
      }
    }
    if (opts.footer) page.drawText(opts.footer, { x: 30, y: 14, size: 6, font, color: grey });
  });

  form.updateFieldAppearances(font);
  return doc.save();
}

/**
 * The title block, top right: CHARACTER RECORD SHEET over our own wordmark — a slanted, shadowed SHADOWRUN
 * in plain Helvetica Bold Oblique, a hex "SR3" badge and a gold THIRD EDITION tab. Not the publisher's logo.
 */
function drawBrand(page, svg, { right, top }, { bold, oblique, black, white, gold, steel, Y }) {
  const head = 'CHARACTER RECORD SHEET';
  page.drawText(head, { x: right - bold.widthOfTextAtSize(head, 13), y: Y(top + 11), size: 13, font: bold, color: black });
  const word = 'SHADOWRUN', size = 30;
  const ww = oblique.widthOfTextAtSize(word, size);
  const x = right - ww, base = top + 46;
  page.drawText(word, { x: x + 2, y: Y(base + 2), size, font: oblique, color: black });       // drop shadow
  page.drawText(word, { x, y: Y(base), size, font: oblique, color: steel });
  svg(`M ${x - 4} ${base + 5} H ${right} L ${right - 3} ${base + 8} H ${x - 7} Z`, { color: gold });   // underline slash
  // Hex badge
  const cx = x - 26, cy = base - 11, r = 15;
  const hex = r2 => Array.from({ length: 6 }, (_, i) => {
    const a = Math.PI / 3 * i + Math.PI / 6;
    return `${i ? 'L' : 'M'} ${cx + r2 * Math.cos(a)} ${cy + r2 * Math.sin(a)}`;
  }).join(' ') + ' Z';
  svg(hex(r), { color: black });
  svg(hex(r - 2.5), { borderColor: gold, borderWidth: 1 });
  page.drawText('SR3', { x: cx - oblique.widthOfTextAtSize('SR3', 10) / 2, y: Y(cy + 3.5), size: 10, font: oblique, color: white });
  // THIRD EDITION tab
  const ed = 'THIRD EDITION', ew = bold.widthOfTextAtSize(ed, 6.5) + 14;
  svg(`M ${right - ew} ${base + 11} H ${right} V ${base + 21} H ${right - ew - 5} Z`, { color: black });
  page.drawText(ed, { x: right - ew + 3, y: Y(base + 18.5), size: 6.5, font: bold, color: gold });
}

/** Read a filled PDF's field values back (tests and the e2e spec). */
export async function readFields(PDFLib, bytes) {
  const doc = await PDFLib.PDFDocument.load(bytes);
  const out = {};
  for (const f of doc.getForm().getFields()) {
    const n = f.getName();
    out[n] = f instanceof PDFLib.PDFCheckBox ? f.isChecked() : (f.getText?.() ?? '');
  }
  return out;
}

export const RecordSheetPdf = { build, readFields };
