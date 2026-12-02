/* Build a printable normal-checklist PDF.
   King Air 350 (data from ../index.html):  node king-air-350/tools/build_checklist_pdf.js
   Another aircraft, from a config module:  node king-air-350/tools/build_checklist_pdf.js king-air-200/checklist/ka200-checklist.js
   A config module exports { sections, pages, title, sub, foot, footer, out }; see ka200-checklist.js.
   Uses the fonts embedded in ../offline/index.html (run build_offline.py first). */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");

function ka350Config() {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const a = html.indexOf("const CK_SRC = ["), b = html.indexOf("\n];\n", a);
  if (a < 0 || b < 0) throw new Error("CK_SRC not found in index.html");
  return {
    sections: new Function(html.slice(a, b + 3) + "\nreturn CK_SRC;")(),
    /* one page per list: ground phases, then flight phases */
    pages: [["engine-start", "before-taxi", "before-takeoff"], ["climb", "cruise", "descent", "before-landing", "after-landing"]],
    title: "King Air 350 · Normal Checklist",
    sub: "B300 · Section 4 Normal Procedures<br>Engine Start to After Landing",
    foot: "Numbers follow the manual, so gaps mark omitted items. Training aid only; the approved AFM checklist governs.",
    footer: "King Air 350 Normal Checklist · training aid only",
    out: path.join(ROOT, "checklist", "ka350-normal-checklist.pdf"),
  };
}
const CFG = process.argv[2] ? require(path.resolve(process.argv[2])) : ka350Config();
const CK_SRC = CFG.sections, PAGES = CFG.pages;

/* same line format the site parses: [indent][+|*] num  Item | COMMAND */
const RE = /^( *)([+*])?\s*(\d+[a-z]?\.|[a-z]\.|\d+\)|[a-z]\)|•)?\s*([^|]*?)\s*(?:\|\s*(.*))?$/;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function rowsOf(src) {
  return src.split("\n").filter(l => l.trim()).map(line => {
    const m = line.match(RE), cmd = (m[5] || "").trim(), txt = m[4].trim();
    return { lvl: Math.floor(m[1].length / 2), mark: m[2] || "", num: m[3] || "", t: txt.replace(/:$/, ""), c: cmd, head: !cmd && /:$/.test(txt) };
  });
}
function rowHtml(r) {
  const mk = r.mark ? `<span class="mk">${r.mark}</span>` : "";
  return `<div class="row l${r.lvl}${r.head ? " head" : ""}">` +
    `<span class="box">${r.head ? "" : "<i></i>"}</span><span class="num">${mk}${esc(r.num)}</span>` +
    `<span class="body"><span class="item">${esc(r.t)}</span>${r.head ? "" : `<span class="dots"></span><span class="cmd">${esc(r.c)}</span>`}</span></div>`;
}
function sectionHtml(sec) {
  const groups = sec.groups.map(([gt, src]) => {
    const rows = rowsOf(src), blocks = [];
    rows.forEach(r => { if (r.lvl === 0 || !blocks.length) blocks.push([r]); else blocks[blocks.length - 1].push(r); });
    return (gt ? `<div class="gh">${esc(gt)}</div>` : "") + blocks.map(bl => `<div class="blk">${bl.map(rowHtml).join("")}</div>`).join("");
  }).join("");
  const n = sec.groups.reduce((k, [, src]) => k + rowsOf(src).length, 0);
  return `<section class="sec${n <= 12 ? " keep" : ""}"><h2>${esc(sec.t)}</h2>${groups}</section>`;
}

const offline = fs.readFileSync(path.join(ROOT, "offline", "index.html"), "utf8");
const fontCss = (offline.match(/<style>\s*(@font-face[\s\S]*?)<\/style>/) || [, ""])[1];

const secOf = id => {
  const s = CK_SRC.find(x => x.id === id);
  if (!s) throw new Error("missing section " + id);
  return s;
};

const page = `<!doctype html><html><head><meta charset="utf-8"><style>
${fontCss}
@page { size: Letter; margin: 0.5in 0.45in 0.55in; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Source Sans 3", "Segoe UI", sans-serif; color: #111; font-size: 8.6pt; line-height: 1.22; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2.5pt solid #3b4148; padding-bottom: 4pt; margin-bottom: 8pt; }
header h1 { font-family: "Barlow Condensed", sans-serif; font-weight: 700; font-size: 20pt; letter-spacing: .02em; text-transform: uppercase; line-height: 1; }
header .sub { font-family: "JetBrains Mono", monospace; font-size: 6.8pt; color: #555; text-align: right; line-height: 1.45; }
/* page 1: fixed-height columns filled left then right; page 2: balanced columns */
.cols { column-count: 2; column-gap: 0.3in; column-rule: 0.5pt solid #ccd4dc; }
header + .cols { column-fill: auto; height: 9.38in; }
.sec { margin-bottom: 9pt; }
.sec.keep { break-inside: avoid; }
.cols + .cols { break-before: page; }
h2 { break-after: avoid; font-family: "Barlow Condensed", sans-serif; font-weight: 700; font-size: 11.5pt; letter-spacing: .08em; text-transform: uppercase; color: #fff; background: #3b4148; padding: 2.5pt 6pt 1.5pt; border-radius: 2pt; margin-bottom: 2pt; }
.gh { break-after: avoid; font-family: "Barlow Condensed", sans-serif; font-weight: 600; font-size: 8.8pt; letter-spacing: .12em; text-transform: uppercase; color: #3b4148; border-bottom: 0.75pt solid #3b4148; padding: 4pt 0 1pt; margin-bottom: 1pt; }
.blk { break-inside: avoid; border-bottom: 0.4pt solid #e1e6eb; padding: 1.2pt 0; }
.row { display: grid; grid-template-columns: 9pt 2.1em minmax(0, 1fr); column-gap: 3pt; align-items: baseline; padding: 0.6pt 0; }
.row.l1 { grid-template-columns: 9pt 3.1em minmax(0, 1fr); }
.row.l2 { grid-template-columns: 9pt 4.1em minmax(0, 1fr); }
.row.l3 { grid-template-columns: 9pt 5em minmax(0, 1fr); }
.row.l1 .num { padding-left: 1em; }
.row.l2 .num { padding-left: 2em; }
.row.l3 .num { padding-left: 2.9em; }
.box i { display: inline-block; width: 6.5pt; height: 6.5pt; border: 0.8pt solid #333; border-radius: 1pt; transform: translateY(0.5pt); }
.num { font-family: "JetBrains Mono", monospace; font-size: 7pt; color: #444; white-space: nowrap; }
.mk { color: #a8690f; font-weight: 700; margin-right: 1pt; }
.body { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 3pt; min-width: 0; }
.item { min-width: 0; }
.head .item { font-style: italic; color: #333; }
.dots { flex: 1 1 10pt; min-width: 8pt; border-bottom: 0.9pt dotted #888; transform: translateY(-2pt); }
.cmd { font-family: "JetBrains Mono", monospace; font-weight: 700; font-size: 7.3pt; text-align: right; margin-left: auto; }
.l0 > .body .item { font-weight: 600; }
.foot { break-inside: avoid; margin-top: 4pt; font-size: 6.8pt; color: #555; border-top: 0.5pt solid #ccd4dc; padding-top: 3pt; }
</style></head><body>
<header><h1>${esc(CFG.title)}</h1><div class="sub">${CFG.sub}</div></header>
${PAGES.map((ids, i) => `<div class="cols">
${ids.map(id => sectionHtml(secOf(id))).join("\n")}
${i === PAGES.length - 1 ? `<p class="foot">${CFG.foot}</p>` : ""}
</div>`).join("\n")}
</body></html>`;

(async () => {
  fs.mkdirSync(path.dirname(CFG.out), { recursive: true });
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(page, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  /* refuse to write a PDF that drops items: each page's columns must hold all of its content */
  await p.setViewportSize({ width: 730, height: 1000 });
  await p.emulateMedia({ media: "print" });
  const over = await p.$$eval(".cols", cs => cs.map((c, i) => c.scrollWidth > c.clientWidth + 1 ? i + 1 : 0).filter(Boolean));
  if (over.length) throw new Error("content overflows page(s) " + over.join(", ") + "; shrink the type or move a section");
  const out = CFG.out;
  await p.pdf({
    path: out, format: "Letter", printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: "<span></span>",
    footerTemplate: `<div style="width:100%;font-family:Arial,sans-serif;font-size:7px;color:#666;padding:0 0.45in;display:flex;justify-content:space-between"><span>${esc(CFG.footer)}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  /* a page that spills onto an extra sheet means the layout needs adjusting */
  const n = (fs.readFileSync(out, "latin1").match(/\/Type\s*\/Page\b/g) || []).length;
  if (n !== PAGES.length) throw new Error(`expected ${PAGES.length} pages, got ${n}; rebalance the pages list`);
  if (process.env.CK_HTML) fs.writeFileSync(process.env.CK_HTML, page);
  await browser.close();
  console.log("wrote", out);
})();
