// このファイルは tools/rika/annotate.js が content/ryoji.js から作ったもの。直すときは content/ryoji.js を直して作りなおす。
// 小さい子(1・2年の生活科、特別支援の小学部)の「絵で答える」プリント
// 算数プリントの ようじ・国語プリントの ようじ と同じ形:
//   字を書かずに、絵に ○ をつける・線で むすぶ・□に 数字を書く。絵と字を大きく、1まいの問題は少なく。
//   ★☆☆・★★☆ は 1問目を「れい」(うすい ○ や線のお手本)にする。答えのページは、プリントに 赤で 答えを 書きこんだもの。
// 単元のおわり(まとめ のあと)に、種類「絵で答える」(kind: yoji)の小単元として足す
var ryoji = (() => {
  const { img, LET, addTopic } = RK;
  const W = 172, RED = "#d7263d", GRAY = "#bdbdbd";
  const out = [];
  const add = (g) => (out.push(g), g);
  const raw = (svg) => ({ t: "raw", svg });
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s: String(s), size, ...o });
  const panel = (x, y, w, h) => raw(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" ry="3" fill="#fff" stroke="#9aa" stroke-width="0.45"/>`);
  const ring = (cx, cy, r, c) => raw(`<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="none" stroke="${c}" stroke-width="1.2"/>`);
  const dot = (x, y) => raw(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.6" fill="#000"/>`);
  const pickN = (rng, a, n) => rng.shuffle(a.slice()).slice(0, n);

  // ===== 絵のなかま(名前は ひらがな・カタカナ) =====
  const P = {};
  const def = (cat, list) => list.split(" ").forEach((x) => {
    const [n, k] = x.split(":");
    P[n] = P[n] || { n, k: k.replace(/_/g, " "), cats: new Set() };
    P[n].cats.add(cat);
  });
  def("yasai", "nasu:なす kyuuri:きゅうり minitomato:ミニトマト piman:ピーマン ninjin:にんじん");
  def("hana", "asagao:あさがお himawari:ひまわり tulip:チューリップ sakura:さくら");
  def("mushi", "ari:あり batta:ばった tentou:てんとうむし semi:せみ tonbo:とんぼ kabuto:かぶとむし monshiro:ちょう koorogi:こおろぎ");
  def("ikimono", "dangomushi:だんごむし katatsumuri:かたつむり medaka:めだか zarigani:ざりがに kaeru:かえる usagi:うさぎ inu:いぬ tsubame:つばめ spider:くも");
  def("mizu", "medaka:めだか zarigani:ざりがに");
  def("haru", "sakura:さくら tulip:チューリップ");
  def("natsu", "himawari:ひまわり semi:せみ asagao:あさがお");
  def("aki", "momiji:もみじ donguri:どんぐり ichou:いちょう koorogi:こおろぎ");
  def("fuyu", "yukidaruma:ゆきだるま");
  def("tenki", "taiyou:はれ kumo:くもり kasa:あめ");
  def("omocha", "fuusen:ふうせん kazaguruma:かざぐるま gomucar:ゴムの_くるま itodenwa:いとでんわ");
  def("machi", "post:ポスト kouban:こうばん byouin:びょういん shoubousho:しょうぼうしょ kouen:こうえん toshokan:としょかん eki:えき super:スーパー panya:パンや");
  def("gakkou", "toshoshitsu:としょしつ hokenshitsu:ほけんしつ kyuushokushitsu:きゅうしょくしつ shokuinshitsu:しょくいんしつ ongakushitsu:おんがくしつ rikashitsu:りかしつ koutei:こうてい taiikukan:たいいくかん");
  const CAT = { yasai: "やさい", hana: "はな", mushi: "むし", mizu: "みずの なかに すむ いきもの", haru: "はるの もの", natsu: "なつの もの", aki: "あきの もの", fuyu: "ふゆの もの", omocha: "おもちゃ", machi: "まちの ところ", gakkou: "がっこうの へや" };
  const inCat = (c) => Object.values(P).filter((x) => x.cats.has(c)).map((x) => x.n);
  const kana = (n) => P[n].k;
  const SEASON = ["haru", "natsu", "aki", "fuyu"];
  // 「○○で ない もの」に使う絵(まぎらわしい ものは 入れない)
  // きせつ → ほかの きせつの もの、みずの いきもの → りくの いきもの・むし(かえるは 入れない)
  function noPool(c) {
    if (SEASON.includes(c)) return SEASON.filter((x) => x !== c).flatMap(inCat).filter((x) => !P[x].cats.has(c));
    if (c === "mizu") return [...inCat("mushi"), ...inCat("ikimono")].filter((x) => !P[x].cats.has("mizu") && x !== "kaeru");
    // 生き物・植物の なかまは、まちがいの絵も 生き物・植物から(へやや たてものは まぜない)
    const BIO = ["yasai", "hana", "mushi", "ikimono", "haru", "natsu", "aki"];
    if (BIO.includes(c)) return Object.keys(P).filter((x) => !P[x].cats.has(c) && BIO.some((b) => P[x].cats.has(b)));
    return Object.keys(P).filter((x) => !P[x].cats.has(c));
  }
  // そだつ じゅんばん
  const ORDER = {
    asagao: ["あさがお", ["g_asagaotane", "mebae", "asagao"]],
    tomato: ["ミニトマト", ["g_tomato1", "g_tomato2", "g_tomato3", "g_tomato4"]],
    cho: ["ちょう", ["g_cho1", "g_cho2", "g_cho3", "g_cho4"]],
    medaka: ["めだか", ["g_medaka1", "g_medaka2", "g_medaka3", "g_medaka4"]],
    tonbo: ["とんぼ", ["g_tonbo1", "g_tonbo2", "g_tonbo3"]]
  };
  // どこに いるかな(いきもの → いる ところ)
  const HOME = [["medaka", "kawa", "かわ"], ["dangomushi", "ishi", "いしの した"], ["semi", "mori", "きの みき"], ["tsubame", "machi", "いえの のきした"], ["kaeru", "tanbo", "たんぼ"]];

  // 問題と答えの図をまとめて作る(算数プリントの ようじ と同じ)
  function made(p, ctx, { key, softKey, text, h, items, ans }) {
    const example = !!p.example && ctx && ctx.index === 0;
    const fig = (extra) => ({ type: "draw", w: W + 4, h: h + 3, scaleK: 1, items: [...items, ...extra] });
    return { key: (example ? "ex:" : "") + key, softKey, text, figure: fig(example ? ans(GRAY) : []), answer: { display: "", figure: fig(ans(RED)) }, workspace: { type: "none" }, example };
  }
  const LV = { basic: { n: 3, example: true }, normal: { n: 4, example: true }, challenge: { n: 4, example: false, hard: true } };
  // 絵を よこに ならべる(n こ、1つの大きさ S)
  function row(names, S, y0, o = {}) {
    const gap = o.gap ?? 8, n = names.length, tw = n * S + (n - 1) * gap, x0 = (W - tw) / 2 + 2;
    const items = [], cs = [];
    names.forEach((nm, i) => {
      const x = x0 + i * (S + gap);
      items.push(panel(x, y0, S, S), img(nm, x + S * 0.08, y0 + S * 0.08, S * 0.84, S * 0.84));
      if (o.names) items.push(txt(x + S / 2, y0 + S + 6, kana(nm), 4.6));
      cs.push([x + S / 2, y0 + S / 2]);
    });
    return { items, cs };
  }

  // ===== 1 えらんで ○ =====
  function pickGen(id, cats) {
    return add({
      id, instruction: null, defaults: LV.basic, levels: LV,
      generate(rng, p, ctx) {
        const c = rng.pick(cats), pool = inCat(c);
        const ans = rng.pick(pool);
        // ほかの絵は、なかまの ちがう ものも まぜる(★3 は 同じ なかまだけ)
        const same = pool.filter((x) => x !== ans), other = noPool(c).filter((x) => x !== ans);
        const k = p.n - 1, fromSame = p.hard ? Math.min(k, same.length) : Math.min(same.length, Math.ceil(k / 2));
        const names = rng.shuffle([ans, ...pickN(rng, same, fromSame), ...pickN(rng, other, k - fromSame)]);
        const S = p.n === 3 ? 32 : 28, r = row(names, S, 2);
        const [cx, cy] = r.cs[names.indexOf(ans)];
        return made(p, ctx, { key: `pk:${names.join(",")}`, softKey: ans, text: `「${kana(ans)}」は どれですか。○を つけましょう。`, h: S + 4, items: r.items, ans: (col) => [ring(cx, cy, S * 0.6, col)] });
      }
    });
  }
  // ===== 2 なかまに ぜんぶ ○ =====
  function groupGen(id, cats) {
    return add({
      id, instruction: null, defaults: LV.basic, levels: LV,
      generate(rng, p, ctx) {
        const c = rng.pick(cats), pool = inCat(c);
        const nYes = Math.min(pool.length, p.n === 3 ? 2 : 3), total = p.n === 3 ? 5 : 6;
        const yes = pickN(rng, pool, nYes), no = pickN(rng, noPool(c), total - nYes);
        const names = rng.shuffle([...yes, ...no]);
        const S = 23, half = Math.ceil(names.length / 2);
        const r1 = row(names.slice(0, half), S, 2, { gap: 12 }), r2 = row(names.slice(half), S, S + 8, { gap: 12 });
        const cs = [...r1.cs, ...r2.cs];
        return made(p, ctx, { key: `gp:${c}:${names.join(",")}`, softKey: c, text: `${CAT[c]}に ぜんぶ ○を つけましょう。`, h: 2 * S + 10, items: [...r1.items, ...r2.items], ans: (col) => yes.map((y) => ring(cs[names.indexOf(y)][0], cs[names.indexOf(y)][1], S * 0.62, col)) });
      }
    });
  }
  // ===== 3 ひとつだけ ちがう =====
  function oddGen(id, cats) {
    return add({
      id, instruction: null, defaults: LV.basic, levels: LV,
      generate(rng, p, ctx) {
        const c = rng.pick(cats), pool = inCat(c);
        const same = pickN(rng, pool, Math.min(pool.length, p.n - 1));
        const odd = rng.pick(noPool(c).filter((x) => (p.hard ? !["machi", "gakkou", "tenki"].some((k) => P[x].cats.has(k)) : true)));
        const names = rng.shuffle([...same, odd]);
        const S = names.length === 3 ? 32 : 28, r = row(names, S, 2);
        const [cx, cy] = r.cs[names.indexOf(odd)];
        return made(p, ctx, { key: `od:${names.join(",")}`, softKey: odd, text: `ひとつだけ「${CAT[c]}」で ない ものが あります。○を つけましょう。`, h: S + 4, items: r.items, ans: (col) => [ring(cx, cy, S * 0.6, col)] });
      }
    });
  }
  // ===== 4 えと なまえを せんで むすぼう =====
  function matchGen(id, cats, o = {}) {
    return add({
      id, instruction: null, defaults: LV.basic, levels: LV,
      generate(rng, p, ctx) {
        let left, right, text, keyOf;
        if (o.home) {
          const pairs = pickN(rng, HOME, p.n);
          left = pairs.map((x) => x[0]);
          right = rng.shuffle(pairs.map((x) => [x[1], x[2]]));
          keyOf = (i) => right.findIndex((r) => r[0] === pairs[i][1]);
          text = "いきものと、いる ところを せんで むすびましょう。";
        } else {
          const c = rng.pick(cats);
          left = pickN(rng, inCat(c), Math.min(p.n, inCat(c).length));
          right = rng.shuffle(left.map((n) => [null, kana(n)]));
          keyOf = (i) => right.findIndex((r) => r[1] === kana(left[i]));
          text = "えと なまえを せんで むすびましょう。";
        }
        const n = left.length, S = n === 3 ? 25 : 21, RH = S + 4, items = [], L = [], R = [];
        left.forEach((nm, i) => {
          const y = 2 + i * RH;
          items.push(panel(14, y, S, S), img(nm, 14 + S * 0.08, y + S * 0.08, S * 0.84, S * 0.84), dot(14 + S + 6, y + S / 2));
          L.push([14 + S + 6, y + S / 2]);
        });
        right.forEach(([pic, word], i) => {
          const y = 2 + i * RH, x = W - 66;
          if (pic) items.push(panel(x + 8, y, S, S), img(pic, x + 8 + S * 0.08, y + S * 0.08, S * 0.84, S * 0.84), txt(x + 8 + S + 2, y + S / 2 + 2, word, 5, { anchor: "start" }));
          else items.push(raw(`<rect x="${x + 6}" y="${y + S / 2 - 8}" width="56" height="16" rx="3" fill="#fff" stroke="#9aa" stroke-width="0.45"/>`), txt(x + 34, y + S / 2 + 2.2, word, 6));
          items.push(dot(x + 2, y + S / 2));
          R.push([x + 2, y + S / 2]);
        });
        return made(p, ctx, { key: `mt:${left.join(",")}:${right.map((r) => r[1]).join(",")}`, softKey: left.join(","), text, h: n * RH, items, ans: (col) => left.map((_, i) => raw(`<line x1="${L[i][0]}" y1="${L[i][1]}" x2="${R[keyOf(i)][0]}" y2="${R[keyOf(i)][1]}" stroke="${col}" stroke-width="1.1" stroke-linecap="round"/>`)) });
      }
    });
  }
  // ===== 5 そだつ じゅんばんに 1・2・3 =====
  function orderGen(id, keys) {
    return add({
      id, instruction: null, defaults: LV.basic, levels: LV,
      generate(rng, p, ctx) {
        const k = rng.pick(keys), [name, seq0] = ORDER[k];
        const seq = p.n === 3 && seq0.length === 4 ? [seq0[0], seq0[1], seq0[3]] : seq0;
        let names;
        do names = rng.shuffle(seq.slice()); while (names.every((x, i) => x === seq[i]));
        const S = names.length === 3 ? 32 : 28, r = row(names, S, 2);
        const B = 11;
        r.cs.forEach(([cx]) => r.items.push(raw(`<rect x="${cx - B / 2}" y="${2 + S + 4}" width="${B}" height="${B}" fill="#fff" stroke="#000" stroke-width="0.7"/>`)));
        return made(p, ctx, { key: `or:${k}:${names.join(",")}`, softKey: k, text: `${name}が そだつ じゅんに、□に 1・2・3${seq.length === 4 ? "・4" : ""}を かきましょう。`, h: S + 4 + B + 3, items: r.items, ans: (col) => names.map((nm, i) => txt(r.cs[i][0], 2 + S + 4 + B * 0.82, seq.indexOf(nm) + 1, 9.5, { color: col, bold: true })) });
      }
    });
  }

  // ===== 単元に たす =====
  const UNITS = [
    ["s1-01", [["がっこうの へやは どれ(○)", pickGen("sy.s1-01.pick", ["gakkou"])], ["えと なまえを せんで むすぼう", matchGen("sy.s1-01.match", ["gakkou"])]]],
    ["s1-02", [["はなは どれ(○)", pickGen("sy.s1-02.pick", ["hana"])], ["あさがおの そだつ じゅんばん", orderGen("sy.s1-02.order", ["asagao"])], ["はなに ぜんぶ ○", groupGen("sy.s1-02.group", ["hana"])]]],
    ["s1-03", [["いきものは どれ(○)", pickGen("sy.s1-03.pick", ["mushi", "ikimono"])], ["むしに ぜんぶ ○", groupGen("sy.s1-03.group", ["mushi"])], ["えと なまえを せんで むすぼう", matchGen("sy.s1-03.match", ["mushi", "ikimono"])]]],
    ["s1-04", [["きせつの ものに ○", groupGen("sy.s1-04.group", ["haru", "natsu", "aki"])], ["ひとつだけ ちがう もの", oddGen("sy.s1-04.odd", ["haru", "natsu", "aki"])], ["てんきは どれ(○)", pickGen("sy.s1-04.pick", ["tenki"])]]],
    ["s2-01", [["やさいは どれ(○)", pickGen("sy.s2-01.pick", ["yasai"])], ["ミニトマトの そだつ じゅんばん", orderGen("sy.s2-01.order", ["tomato"])], ["やさいに ぜんぶ ○", groupGen("sy.s2-01.group", ["yasai"])], ["ひとつだけ ちがう もの", oddGen("sy.s2-01.odd", ["yasai", "hana"])]]],
    ["s2-02", [["まちの ところは どれ(○)", pickGen("sy.s2-02.pick", ["machi"])], ["えと なまえを せんで むすぼう", matchGen("sy.s2-02.match", ["machi"])]]],
    ["s2-03", [["いきものは どれ(○)", pickGen("sy.s2-03.pick", ["ikimono", "mushi"])], ["いる ところを せんで むすぼう", matchGen("sy.s2-03.home", [], { home: true })], ["そだつ じゅんばん", orderGen("sy.s2-03.order", ["cho", "medaka", "tonbo"])], ["みずの なかの いきものに ○", groupGen("sy.s2-03.group", ["mizu", "mushi"])]]],
    ["s2-04", [["おもちゃは どれ(○)", pickGen("sy.s2-04.pick", ["omocha"])], ["えと なまえを せんで むすぼう", matchGen("sy.s2-04.match", ["omocha"])]]]
  ];
  const grades = [r1sei1Grade, r2sei2Grade];
  for (const [uid, list] of UNITS) {
    const u = grades.flatMap((g) => g.units).find((x) => x.id === uid);
    if (!u) throw new Error("{絵|え}で{答|こた}える{単元|たんげん}がない: " + uid);
    for (const [label, gen] of list) addTopic(u, label, gen.id, "y");
  }
  return out;
})();
