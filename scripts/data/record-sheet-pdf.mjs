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
  const form = doc.getForm();
  const t = template();
  const black = rgb(0, 0, 0), white = rgb(1, 1, 1), grey = rgb(0.45, 0.45, 0.45);

  t.pages.forEach(spec => {
    const page = doc.addPage([t.width, t.height]);
    const Y = y => t.height - y;   // the template measures from the top

    for (const p of spec.panels) {
      page.drawRectangle({ x: p.x, y: Y(p.y + p.h), width: p.w, height: p.h, borderColor: black, borderWidth: 1 });
      if (p.title) {
        page.drawRectangle({ x: p.x, y: Y(p.y + 13), width: p.w, height: 13, color: black });
        page.drawText(p.title, { x: p.x + 6, y: Y(p.y + 10), size: 8, font: bold, color: white });
      }
      if (p.tab) {
        const w = bold.widthOfTextAtSize(p.tab, 5.5) + 8;
        page.drawRectangle({ x: p.x, y: Y(p.y + p.h), width: w, height: 8, color: black });
        page.drawText(p.tab, { x: p.x + 4, y: Y(p.y + p.h - 2), size: 5.5, font: bold, color: white });
      }
    }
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
