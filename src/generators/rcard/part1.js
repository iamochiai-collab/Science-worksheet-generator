// このファイルは tools/rika/annotate.js が content/rcard.js から作ったもの。直すときは content/rcard.js を直して作りなおす。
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
      [["{東|ひがし}", 0.12], ["{南東|なんとう}", 0.31], ["{南|みなみ}", 0.5], ["{南西|なんせい}", 0.69], ["{西|にし}", 0.88]].forEach(([d, k]) => {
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
      it.push(txt(x + 3, ty + 5 * rh + 9, "{図|ず}・グラフ", 4.2, { color: "#888" }), box(x + 6, ty + 5 * rh + 12, w - 12, h - (ty - y) - 5 * rh - 16, { w: 0.3, dash: "2 1.5" }));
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
        return { key: `card:${id}`, text: o.text, figure: { type: "draw", w: W, h: H, scaleK: 1, items }, answer: { display: kids ? "(じぶんで かきます)" : "({自分|じぶん}で{書|か}きます)" }, workspace: { type: "none" }, noAnswerBox: true, land: true, hideNo: true };
      },
      verify: () => null
    };
    out.push(g);
    return g;
  }

  // ===== カード =====
  const KIDS_TEXT = "よく {見|み}て、えと ことばで かきましょう。";
  const kidsCard = (id, name) => ({ id, kids: true, text: `${name}を ${KIDS_TEXT}`, fields: [["なまえ", "line"], ["てんき", "check", ["はれ", "くもり", "あめ"]], ["いろ", "line"], ["かたち", "line"], ["おおきさ", "line"], ["きづいた こと", "lines", 3]] });
  const spec = (id, o) => ({ id, ...o });
  const C = {
    asagao: kidsCard("sc.asagao", "あさがお"),
    yasai: kidsCard("sc.yasai", "やさい"),
    ikimono: kidsCard("sc.ikimono", "いきもの"),
    shizen: spec("rc.shizen", { text: "{見|み}つけた {生|い}き{物|もの}を よく {見|み}て、{絵|え}と {文|ぶん}で かきましょう。", fields: [["{名前|なまえ}", "line"], ["{見|み}つけた ところ", "line"], ["{天気|てんき}", "check", ["{晴|は}れ", "くもり", "{雨|あめ}"]], ["{色|いろ}", "line"], ["{形|かたち}", "line"], ["{大|おお}きさ", "line"], ["{気|き}づいた こと", "lines", 3]] }),
    plant: spec("rc.plant", { text: "{植物|しょくぶつ}の {育|そだ}つ ようすを、{絵|え}と {文|ぶん}で かきましょう。", fields: [["{植物|しょくぶつ}の {名前|なまえ}", "line"], ["{草|くさ}たけ({高|たか}さ)", "unit", "cm"], ["{葉|は}の {数|かず}", "unit", "まい"], ["{葉|は}の {色|いろ}・{形|かたち}", "line"], ["{前|まえ}と くらべて {気|き}づいた こと", "lines", 3]] }),
    insect: spec("rc.insect", { text: "こん{虫|ちゅう}の {育|そだ}つ ようすを、{絵|え}と {文|ぶん}で かきましょう。", fields: [["こん{虫|ちゅう}の {名前|なまえ}", "line"], ["すがた", "check", ["たまご", "よう{虫|むし}", "さなぎ", "{成虫|せいちゅう}"]], ["{体|からだ}の {長|なが}さ", "unit", "mm"], ["{食|た}べて いる もの", "line"], ["{気|き}づいた こと", "lines", 3]] }),
    season: spec("rc.season", { text: "{季節|きせつ}の {生|い}き{物|もの}の ようすを、{絵|え}と {文|ぶん}で {書|か}きましょう。", fields: [["{時|じ}こく", "line"], ["{天気|てんき}", "check", ["{晴|は}れ", "くもり", "{雨|あめ}"]], ["{気温|きおん}", "unit", "℃"], ["{生|い}き{物|もの}の {名前|なまえ}", "line"], ["{前|まえ}と くらべて {気|き}づいた こと", "lines", 3]] }),
    moon: spec("rc.moon", { text: "{月|つき}({星|ほし})の {見|み}える {位置|いち}と {形|かたち}を、{時|じ}こくを かえて {記録|きろく}しましょう。", left: "sky", leftLabel: "{空|そら}", leftW: 150, fields: [["{見|み}た {場所|ばしょ}", "line"], ["1{回|かい}めの {時|じ}こく", "line"], ["2{回|かい}めの {時|じ}こく", "line"], ["3{回|かい}めの {時|じ}こく", "line"], ["{月|つき}({星|ほし})の {形|かたち}", "line"], ["{気|き}づいた こと", "lines", 2]] }),
    cloud: spec("rc.cloud", { text: "{空|そら}の {雲|くも}の ようすを、{絵|え}と {文|ぶん}で {記録|きろく}しましょう。", left: "sky", leftLabel: "{空|そら}の ようす", leftW: 150, fields: [["{時|じ}こく", "line"], ["{天気|てんき}", "check", ["{晴|は}れ", "くもり", "{雨|あめ}"]], ["{雲|くも}の {量|りょう}(0〜10)", "line"], ["{雲|くも}の {形|かたち}・{色|いろ}", "line"], ["{雲|くも}の {動|うご}き({方位|ほうい})", "line"], ["{気|き}づいた こと", "lines", 2]] }),
    insectBody: spec("rc.insectBody", { text: "こん{虫|ちゅう}の {体|からだ}の つくりを よく {見|み}て、{絵|え}と {文|ぶん}で かきましょう。", fields: [["こん{虫|ちゅう}の {名前|なまえ}", "line"], ["{体|からだ}の {分|わ}かれ{方|かた}", "check", ["{頭|あたま}", "むね", "はら"]], ["あしの {数|かず}", "unit", "{本|ほん}"], ["あしが ついて いる ところ", "line"], ["はねの {数|かず}", "unit", "まい"], ["{気|き}づいた こと", "lines", 2]] }),
    report: spec("rc.report", { text: "{実験|じっけん}の {記録|きろく}を {書|か}きましょう。", left: "result", leftLabel: "{結果|けっか}({表|ひょう})", leftW: 132, fields: [["{調|しら}べる こと", "lines", 1], ["{予想|よそう}", "lines", 1], ["{方法|ほうほう}({条件|じょうけん})", "lines", 2], ["わかった こと({考察|こうさつ})", "lines", 3]] })
  };
  // ===== 単元に たす =====
  const PLACE = [
    ["s1-02", "あさがおの かんさつカード", C.asagao], ["s2-01", "やさいの かんさつカード", C.yasai], ["s2-03", "いきものの かんさつカード", C.ikimono],
    ["r3-01", "{生|い}き{物|もの}の {観察|かんさつ}カード", C.shizen], ["r3-02", "{植物|しょくぶつ}の {観察|かんさつ}カード", C.plant], ["r3-03", "こん{虫|ちゅう}の {観察|かんさつ}カード", C.insect], ["r3-05", "こん{虫|ちゅう}の {体|からだ}の {観察|かんさつ}カード", C.insectBody],
    ["r4-01", "{季節|きせつ}の {観察|かんさつ}カード", C.season], ["r4-05", "{月|つき}や {星|ほし}の {観察|かんさつ}カード", C.moon],
    ["r5-01", "{雲|くも}の {観察|かんさつ}カード", C.cloud], ["r5-02", "{実験|じっけん}レポート", C.report], ["r5-07", "{実験|じっけん}レポート", C.report], ["r5-10", "{実験|じっけん}レポート", C.report],
    ["r6-01", "{実験|じっけん}レポート", C.report], ["r6-08", "{実験|じっけん}レポート", C.report], ["r6-10", "{実験|じっけん}レポート", C.report],
    ["k1-04", "{実験|じっけん}レポート", C.report], ["k1-10", "{実験|じっけん}レポート", C.report], ["k2-03", "{実験|じっけん}レポート", C.report], ["k2-11", "{実験|じっけん}レポート", C.report], ["k3-03", "{実験|じっけん}レポート", C.report], ["k3-08", "{実験|じっけん}レポート", C.report]
  ];
  const grades = [r1sei1Grade, r2sei2Grade, r3Grade, r4Grade, r5Grade, r6Grade, r7chu1Grade, r8chu2Grade, r9chu3Grade];
  // 単元ごとに べつの 部品に する(特別支援の 段階で 2つの 単元が いっしょに なっても、同じ 問題に ならない ように)
  for (const [uid, label, sp] of PLACE) {
    const u = grades.flatMap((g) => g.units).find((x) => x.id === uid);
    if (!u) throw new Error("{観察|かんさつ}カードの {単元|たんげん}が ない: " + uid);
    const gen = card(`${sp.id}.${uid}`, sp);
    addTopic(u, label, gen.id, "r");
  }
  return out;
})();
