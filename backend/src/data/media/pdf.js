/* ------------------------------------------------------------------ *
 *  Kutubxonasiz oddiy PDF yaratuvchi (A4, Helvetica / Courier).
 *  Konspektlar uchun: sarlavha, bo'limlar, punktlar va kod qatorlari.
 * ------------------------------------------------------------------ */

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN = 48;

const pdfStr = (s) =>
  String(s)
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");

function wrap(line, max) {
  const words = line.split(" ");
  const out = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max) {
      if (cur) out.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) out.push(cur);
  return out.length ? out : [""];
}

const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => (v / 255).toFixed(3)).join(" ");
};

/**
 * @param {{ title: string, subtitle: string, accent?: string, sections: { heading: string, lines?: string[], code?: string[] }[] }} doc
 */
export function buildPdf({ title, subtitle, accent = "#4f46e5", sections }) {
  const pages = [];
  let ops = [];
  let y = 0;

  const newPage = (first) => {
    if (ops.length) pages.push(ops);
    ops = [];
    if (first) {
      ops.push(`${rgb(accent)} rg 0 ${PAGE_H - 110} ${PAGE_W} 110 re f`);
      ops.push(`BT /F2 24 Tf 1 1 1 rg ${MARGIN} ${PAGE_H - 58} Td (${pdfStr(title)}) Tj ET`);
      ops.push(`BT /F1 11.5 Tf 1 1 1 rg ${MARGIN} ${PAGE_H - 82} Td (${pdfStr(subtitle)}) Tj ET`);
      y = PAGE_H - 150;
    } else {
      ops.push(`${rgb(accent)} rg 0 ${PAGE_H - 6} ${PAGE_W} 6 re f`);
      y = PAGE_H - 60;
    }
  };
  const ensure = (h) => {
    if (y - h < 70) newPage(false);
  };

  newPage(true);
  for (const s of sections) {
    ensure(48);
    ops.push(`BT /F2 13.5 Tf ${rgb(accent)} rg ${MARGIN} ${y} Td (${pdfStr(s.heading)}) Tj ET`);
    ops.push(`0.886 0.910 0.941 RG 0.8 w ${MARGIN} ${y - 7} m ${PAGE_W - MARGIN} ${y - 7} l S`);
    y -= 26;
    for (const raw of s.lines ?? []) {
      for (const [i, part] of wrap(raw, 88).entries()) {
        ensure(16);
        const x = MARGIN + 14;
        if (i === 0) ops.push(`${rgb(accent)} rg ${MARGIN + 3} ${y + 2.5} 3.5 3.5 re f`);
        ops.push(`BT /F1 10.5 Tf 0.2 0.255 0.333 rg ${x} ${y} Td (${pdfStr(part)}) Tj ET`);
        y -= 15.5;
      }
    }
    if (s.code?.length) {
      const h = s.code.length * 14 + 16;
      ensure(h + 6);
      ops.push(`0.043 0.063 0.125 rg ${MARGIN} ${y - h + 12} ${PAGE_W - MARGIN * 2} ${h} re f`);
      let cy = y - 4;
      for (const c of s.code) {
        ops.push(`BT /F3 9.8 Tf 0.886 0.910 0.941 rg ${MARGIN + 12} ${cy} Td (${pdfStr(c)}) Tj ET`);
        cy -= 14;
      }
      y -= h + 4;
    }
    y -= 14;
  }
  pages.push(ops);

  // Pastki yozuv (har sahifada)
  pages.forEach((p, i) => {
    p.push(`BT /F1 8.5 Tf 0.58 0.639 0.722 rg ${MARGIN} 32 Td (${pdfStr(`Ziyo - aqlli ta'lim platformasi   |   ${title}`)}) Tj ET`);
    p.push(`BT /F1 8.5 Tf 0.58 0.639 0.722 rg ${PAGE_W - MARGIN - 40} 32 Td (${i + 1} / ${pages.length}) Tj ET`);
  });

  // Obyektlar: 1 katalog, 2 sahifalar, 3-5 shriftlar, keyin har sahifa uchun (page, content).
  const objects = [];
  const pageIds = pages.map((_, i) => 6 + i * 2);
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
  objects[5] = "<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>";
  pages.forEach((p, i) => {
    const pid = pageIds[i];
    const stream = p.join("\n");
    objects[pid] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${pid + 1} 0 R >>`;
    objects[pid + 1] = `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`;
  });

  let out = "%PDF-1.4\n";
  const offsets = [];
  for (let id = 1; id < objects.length; id++) {
    offsets[id] = Buffer.byteLength(out, "latin1");
    out += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xref = Buffer.byteLength(out, "latin1");
  out += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id++) out += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  out += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}
