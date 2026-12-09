// 観察カード・実験レポート(A4 よこ):種類「観察カード」(kind: record)
// 左に 大きな スケッチの わく(空の 図・結果の わく)、右に 書く らん。答えは ないので、答えの ページには「自分で 書きます」
// 問題に land: true を つけると、その プリントは A4 よこ に なる(tools/rika/patch_land.py)
var rcard = (() => {
  const { addTopic, noRuby } = RK;
  const len = (t) => [...noRuby(String(t))].length;
  const out = [];
  const W = 262, H = 132;
  const raw = (svg) => ({ t: "raw", svg });
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s: String(s), size, anchor: "start", ...o });
  const hl = (x1, y, x2, w = 0.35, dash = "") => raw(`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#555" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`);
  const box = (x, y, w, h, o = {}) => raw(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 3}" fill="${o.fill || "none"}" stroke="${o.c || "#555"}" stroke-width="${o.w || 0.6}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`);

  // 左の わく
  function leftArea(kind, x, y, w, h, kids, label) {
    const it = [box(x, y, w, h, { w: 0.8 })];
    if (label) it.push(txt(x + 3, y + 6, label, kids ? 5 : 4.2, { color: "#888" }));
    if (kind === "sky") {
      // 空の 図:地面の 線、東・南・西、方位の めもり、建物の かげ
      const gy = y + h - 16;
      it.push(hl(x + 4, gy, x + w - 4, 0.8));
      it.push(raw(`<path d="M${x + 8} ${gy} v-10 h10 v-6 h8 v16 M${x + w - 34} ${gy} v-14 h14 v8 h8 v6" fill="#e8e8e8" stroke="#777" stroke-width="0.4"/>`));
      [["東", 0.12], ["南東", 0.31], ["南", 0.5], ["南西", 0.69], ["西", 0.88]].forEach(([d, k]) => {
        const xx = x + w * k;
        it.push(raw(`<line x1="${xx}" y1="${gy}" x2="${xx}" y2="${gy + 3}" stroke="#555" stroke-width="0.5"/>`), txt(xx, gy + 9, d, 4.2, { anchor: "middle" }));
      });
      // 高さの めやす(点線)
      for (let k = 1; k <= 3; k++) it.push(hl(x + 4, gy - k * (gy - y - 10) / 3.4, x + w - 4, 0.2, "1 1.5"));
    }
    if (kind === "result") {
      // 結果:表(4行)の わく
      const ty = y + 12, rh = 11, cw = (w - 12) / 3;
      for (let r = 0; r <= 5; r++) it.push(hl(x + 6, ty + r * rh, x + w - 6, r === 0 || r === 5 ? 0.6 : 0.3));
      for (let c = 0; c <= 3; c++) it.push(raw(`<line x1="${x + 6 + c * cw}" y1="${ty}" x2="${x + 6 + c * cw}" y2="${ty + 5 * rh}" stroke="#555" stroke-width="${c === 0 || c === 3 ? 0.6 : 0.3}"/>`));
      it.push(txt(x + 3, ty + 5 * rh + 9, "図・グラフ", 4.2, { color: "#888" }), box(x + 6, ty + 5 * rh + 12, w - 12, h - (ty - y) - 5 * rh - 16, { w: 0.3, dash: "2 1.5" }));
    }
    return it;
  }
  // 右の らん:[名前, しゅるい, 数・たんい]
  //  "line":名前 ＿＿＿  "lines":名前(つぎの 行から n 本)  "unit":名前 ＿＿ たんい  "check":□ア □イ …
  function rightArea(fields, x, y, w, kids) {
    const it = [], S = kids ? 5 : 4.2, gap = kids ? 12.5 : 10;
    let cy = y + 5;
    for (const [label, kind, extra] of fields) {
      if (kind === "lines") {
        it.push(txt(x, cy, label, S, { bold: true }));
        for (let i = 0; i < (extra || 2); i++) { cy += gap; it.push(hl(x, cy, x + w)); }
        cy += gap;
      } else if (kind === "check") {
        it.push(txt(x, cy, label, S, { bold: true }));
        let cx = x + len(label) * S * 0.98 + 4;
        for (const o of extra) {
          it.push(box(cx, cy - S * 0.85, S, S, { r: 0.6, w: 0.5 }), txt(cx + S + 1.5, cy, o, S));
          cx += S + 4 + len(o) * S * 0.98;
        }
        cy += gap;
      } else {
        const lw = len(label) * S * 0.98 + 3, uw = kind === "unit" ? len(extra) * S + 2 : 0;
        it.push(txt(x, cy, label, S, { bold: true }), hl(x + lw, cy + 1.2, x + w - uw));
        if (uw) it.push(txt(x + w, cy, extra, S, { anchor: "end" }));
        cy += gap;
      }
    }
    return it;
  }
  function card(id, o) {
    const g = {
      id, instruction: null, defaults: {}, levels: { basic: {}, normal: {}, challenge: {} },
      generate() {
        const LW = o.leftW || 132, kids = !!o.kids;
        const items = [...leftArea(o.left || "sketch", 0.5, 0.5, LW, H - 1, kids, o.leftLabel ?? (kids ? "え" : "スケッチ")), ...rightArea(o.fields, LW + 10, 0.5, W - LW - 11, kids)];
        return { key: `card:${id}`, text: o.text, figure: { type: "draw", w: W, h: H, scaleK: 1, items }, answer: { display: kids ? "(じぶんで かきます)" : "(自分で書きます)" }, workspace: { type: "none" }, noAnswerBox: true, land: true, hideNo: true };
      },
      verify: () => null
    };
    out.push(g);
    return g;
  }

  // ===== カード =====
  const KIDS_TEXT = "よく 見て、えと ことばで かきましょう。";
  const kidsCard = (id, name) => ({ id, kids: true, text: `${name}を ${KIDS_TEXT}`, fields: [["なまえ", "line"], ["てんき", "check", ["はれ", "くもり", "あめ"]], ["いろ", "line"], ["かたち", "line"], ["おおきさ", "line"], ["きづいた こと", "lines", 3]] });
  const spec = (id, o) => ({ id, ...o });
  const C = {
    asagao: kidsCard("sc.asagao", "あさがお"),
    yasai: kidsCard("sc.yasai", "やさい"),
    ikimono: kidsCard("sc.ikimono", "いきもの"),
    shizen: spec("rc.shizen", { text: "見つけた 生き物を よく 見て、絵と 文で かきましょう。", fields: [["名前", "line"], ["見つけた ところ", "line"], ["天気", "check", ["晴れ", "くもり", "雨"]], ["色", "line"], ["形", "line"], ["大きさ", "line"], ["気づいた こと", "lines", 3]] }),
    plant: spec("rc.plant", { text: "植物の 育つ ようすを、絵と 文で かきましょう。", fields: [["植物の 名前", "line"], ["草たけ(高さ)", "unit", "cm"], ["葉の 数", "unit", "まい"], ["葉の 色・形", "line"], ["前と くらべて 気づいた こと", "lines", 3]] }),
    insect: spec("rc.insect", { text: "こん虫の 育つ ようすを、絵と 文で かきましょう。", fields: [["こん虫の 名前", "line"], ["すがた", "check", ["たまご", "よう虫", "さなぎ", "成虫"]], ["体の 長さ", "unit", "mm"], ["食べて いる もの", "line"], ["気づいた こと", "lines", 3]] }),
    season: spec("rc.season", { text: "季節の 生き物の ようすを、絵と 文で 書きましょう。", fields: [["時こく", "line"], ["天気", "check", ["晴れ", "くもり", "雨"]], ["気温", "unit", "℃"], ["生き物の 名前", "line"], ["前と くらべて 気づいた こと", "lines", 3]] }),
    moon: spec("rc.moon", { text: "月(星)の 見える 位置と 形を、時こくを かえて 記録しましょう。", left: "sky", leftLabel: "空", leftW: 150, fields: [["見た 場所", "line"], ["1回めの 時こく", "line"], ["2回めの 時こく", "line"], ["3回めの 時こく", "line"], ["月(星)の 形", "line"], ["気づいた こと", "lines", 2]] }),
    cloud: spec("rc.cloud", { text: "空の 雲の ようすを、絵と 文で 記録しましょう。", left: "sky", leftLabel: "空の ようす", leftW: 150, fields: [["時こく", "line"], ["天気", "check", ["晴れ", "くもり", "雨"]], ["雲の 量(0〜10)", "line"], ["雲の 形・色", "line"], ["雲の 動き(方位)", "line"], ["気づいた こと", "lines", 2]] }),
    insectBody: spec("rc.insectBody", { text: "こん虫の 体の つくりを よく 見て、絵と 文で かきましょう。", fields: [["こん虫の 名前", "line"], ["体の 分かれ方", "check", ["頭", "むね", "はら"]], ["あしの 数", "unit", "本"], ["あしが ついて いる ところ", "line"], ["はねの 数", "unit", "まい"], ["気づいた こと", "lines", 2]] }),
    report: spec("rc.report", { text: "実験の 記録を 書きましょう。", left: "result", leftLabel: "結果(表)", leftW: 132, fields: [["調べる こと", "lines", 1], ["予想", "lines", 1], ["方法(条件)", "lines", 2], ["わかった こと(考察)", "lines", 3]] })
  };
  // ===== 単元に たす =====
  const PLACE = [
    ["s1-02", "あさがおの かんさつカード", C.asagao], ["s2-01", "やさいの かんさつカード", C.yasai], ["s2-03", "いきものの かんさつカード", C.ikimono],
    ["r3-01", "生き物の 観察カード", C.shizen], ["r3-02", "植物の 観察カード", C.plant], ["r3-03", "こん虫の 観察カード", C.insect], ["r3-05", "こん虫の 体の 観察カード", C.insectBody],
    ["r4-01", "季節の 観察カード", C.season], ["r4-05", "月や 星の 観察カード", C.moon],
    ["r5-01", "雲の 観察カード", C.cloud], ["r5-02", "実験レポート", C.report], ["r5-07", "実験レポート", C.report], ["r5-10", "実験レポート", C.report],
    ["r6-01", "実験レポート", C.report], ["r6-08", "実験レポート", C.report], ["r6-10", "実験レポート", C.report],
    ["k1-04", "実験レポート", C.report], ["k1-10", "実験レポート", C.report], ["k2-03", "実験レポート", C.report], ["k2-11", "実験レポート", C.report], ["k3-03", "実験レポート", C.report], ["k3-08", "実験レポート", C.report]
  ];
  const grades = [r1sei1Grade, r2sei2Grade, r3Grade, r4Grade, r5Grade, r6Grade, r7chu1Grade, r8chu2Grade, r9chu3Grade];
  // 単元ごとに べつの 部品に する(特別支援の 段階で 2つの 単元が いっしょに なっても、同じ 問題に ならない ように)
  for (const [uid, label, sp] of PLACE) {
    const u = grades.flatMap((g) => g.units).find((x) => x.id === uid);
    if (!u) throw new Error("観察カードの 単元が ない: " + uid);
    const gen = card(`${sp.id}.${uid}`, sp);
    addTopic(u, label, gen.id, "r");
  }
  return out;
})();
