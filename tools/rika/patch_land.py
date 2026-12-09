# 理科プリント:A4 よこ の プリント(観察カード など)を 出せる ように する。1回だけ 使う
#  - 問題に land: true が あると、その プリント(sheet.land)は A4 よこ(297×210mm)
#  - 印刷は @page land(Chrome の 名前つき ページ)で その ページだけ よこ。PDF も ページごとに たて・よこ
#  - 観察カードの 種類「記録シート」の 名前を「観察カード」に
import pathlib
p = pathlib.Path('src/template.html'); s = p.read_text(encoding='utf-8')
def R(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80])
    s = s.replace(a, b)
# 紙の 大きさ
R('''/* 見出し:単元名のカード・番号の星・日にちと名前 */
.sheet { --frame''', '''/* A4 よこ(観察カード など):その ページだけ よこに 印刷する */
.sheet.land { --paper-w: 297mm; --paper-h: 210mm; page: land; }
@page land { size: A4 landscape; margin: 0; }
/* 見出し:単元名のカード・番号の星・日にちと名前 */
.sheet { --frame''')
# プリントの 印
R('''    if (sheet.fill) gc += " fillpage";''', '''    if (sheet.fill) gc += " fillpage";
    if (sheet.land) gc += " land";''')
R('''      answerStyle: kind === "yoji" ? "filled" : null,
      sections,''', '''      answerStyle: kind === "yoji" ? "filled" : null,
      land: sections.some((s) => s.problems.some((p) => p.land)),
      sections,''')
# スマホで 見る ときの 大きさ(よこの プリントが あれば その はばで)
R('''    const paper = 210 * 96 / 25.4;''', '''    const paper = (el.preview.querySelector("article.sheet.land") ? 297 : 210) * 96 / 25.4;''')
# PDF:ページごとに たて・よこ
R('''      if (pdf) {
        if (pageNo > 1) pdf.addPage();
        pdf.addImage(canvas, "JPEG", 0, 0, 210, 297, void 0, "FAST");
      } else if (opt.out === "pdfs") {
        const one = new window.jspdf.jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
        one.addImage(canvas, "JPEG", 0, 0, 210, 297, void 0, "FAST");''', '''      const land = article.classList.contains("land");
      if (pdf) {
        pdfPage(pdf, pageNo, land);
        pdf.addImage(canvas, "JPEG", 0, 0, land ? 297 : 210, land ? 210 : 297, void 0, "FAST");
      } else if (opt.out === "pdfs") {
        const one = new window.jspdf.jsPDF({ unit: "mm", format: "a4", orientation: land ? "landscape" : "portrait", compress: true });
        one.addImage(canvas, "JPEG", 0, 0, land ? 297 : 210, land ? 210 : 297, void 0, "FAST");''')
R('''  async function pageCanvas(article) {''', '''  // PDF の n ページめを 用意する(よこの ページは よこ向きで。1ページめが よこの ときは、たての 1ページめと 入れかえる)
  function pdfPage(pdf, n, land) {
    if (n > 1) pdf.addPage("a4", land ? "landscape" : "portrait");
    else if (land) { pdf.addPage("a4", "landscape"); pdf.deletePage(1); }
  }
  async function pageCanvas(article) {''')
R('''        const canvas = await pageCanvas(c2);
        if (i) pdf.addPage();
        pdf.addImage(canvas, "JPEG", 0, 0, 210, 297, void 0, "FAST");''', '''        const canvas = await pageCanvas(c2);
        const land = a.classList.contains("land");
        pdfPage(pdf, i + 1, land);
        pdf.addImage(canvas, "JPEG", 0, 0, land ? 297 : 210, land ? 210 : 297, void 0, "FAST");''')
# 種類の 名前
R('''    record: { label: "記録シート", sheetLabel: "{記録|きろく}シート", counts: null, defaultCount: null },''', '''    record: { label: "観察カード", sheetLabel: "", counts: null, defaultCount: null },''')
R('''record: "記録シート", matome:''', '''record: "観察カード", matome:''')
p.write_text(s, encoding='utf-8')
print('ok')
