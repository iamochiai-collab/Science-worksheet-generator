# 算数プリントの新しいホーム(タブ・お気に入り・あたらしくなったこと・分野べつ など)を入れたあとの、理科プリント用の書きかえ
# やりかた:社会プリントが 算数の template とマージした 前(base)・後(theirs)と、理科の template(ours)で git merge-file
#   → ぶつかった所は 社会の方をとる → このファイルを 1回だけ あてる(HANDOFF.md)
import pathlib, re
p = pathlib.Path('src/template.html')
s = p.read_text(encoding='utf-8')
def R(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)
# 名前・版
R('alt="社会プリント"', 'alt="理科プリント"')
R('    <h1>社会プリント</h1>\n    <span class="subtitle" id="subtitle">小学校3〜6年 社会</span>', '    <h1>理科プリント</h1>\n    <span class="subtitle" id="subtitle">小学校3〜6年 理科</span>')
R('<footer class="site-footer">社会プリント', '<footer class="site-footer">理科プリント')
s = re.sub(r'第1\.1版\(2026-11-26\)', '第2版(2026-11-26)', s)
# ほかの教科へのボタン(理科を いまの教科に)
R('<a class="xsite-a" style="--xc:#2E8A57" href="https://iamochiai-collab.github.io/Science-worksheet-generator/">理科</a><span class="xsite-a on" style="--xc:#A87F00" aria-current="page">社会</span>',
  '<span class="xsite-a on" style="--xc:#2E8A57" aria-current="page">理科</span><a class="xsite-a" style="--xc:#A87F00" href="https://iamochiai-collab.github.io/Social-worksheet-generator/">社会</a>')
# プリントの種類の名前
R('var SUB_KIND = { drill: "一問一答", word: "基本", figure: "地図・資料", yoji: "え" };', 'var SUB_KIND = { drill: "計算", word: "基本", figure: "図・実験", yoji: "え" };')
R('drill: "一問一答", word: "基本問題", figure: "地図・資料", record:', 'drill: "計算問題", word: "基本問題", figure: "図・実験", record:')
# 分野べつ:特別支援(知的障害)理科の内容 A〜C と、生活科の「社会の仕組みと公共施設」
R('var DOMAINS = ["社会参加ときまり", "公共施設と制度", "地域の安全", "産業と生活", "我が国の地理や歴史", "外国の様子"];', 'var DOMAINS = ["生命", "地球・自然", "物質・エネルギー", "社会の仕組みと公共施設"];')
R('  // 社会:小分類はまだない\n', '  // 理科:小分類はまだない\n')
i = s.index('  var DOMAIN_ICON = {'); j = s.index('\n', i)
s = s[:i] + '  var DOMAIN_ICON = { "生命": "{{UI:dm_seimei}}", "地球・自然": "{{UI:dm_chikyu}}", "物質・エネルギー": "{{UI:dm_busshitsu}}", "社会の仕組みと公共施設": "{{UI:dm_machi}}" };' + s[j:]
R('sub: "小学校・中学(地理・歴史・公民)", icon:', 'sub: "小学校(生活・理科)・中学", icon:')
R('単元・小単元をさがす(れい:地図記号、都道府県、江戸時代)', '単元・小単元をさがす(れい:こん虫、電流、天気)')
# あたらしく なったこと(理科プリント)
i = s.index('  var CHANGES = ['); j = s.index('  ].slice(0, 10);', i)
s = s[:i] + '''  var CHANGES = [
    { d: "26/12/10", t: "まとめて宿題:右はしの「まとめて宿題」から、えらんだ プリントを 1つの 宿題に まとめて 印刷・PDF(どの ページも 上に 宿題の 題と 通し番号。答えを うしろに まとめて つけることも できます)。スマホでは つまみが「まと宿」", tag: "まとめて宿題", hw: true },
    { d: "26/12/10", t: "プリントの 番号を 国語・算数プリントと おなじ しくみに しました。右下の「番号」を「くわしい設定」の「番号」に 入れると、どの 端末でも 同じ プリントに なります。「作り直し」は つぎの 番号です", tag: "ホーム" },
    { d: "26/12/10", t: "タブレットで とく:1問ずつ 大きく 出して、その場で ○×(算数プリントと 同じ)", tag: "タブレット" },
    { d: "26/12/10", t: "図の 大きさを ページごとに そろえる・まとめて作る ときも 1まいめと 同じ ならびに・問題数を 多く しても 1まいに 入る ぶんだけに", tag: "プリント" },
    { d: "26/12/10", t: "ボタンの 絵文字を 絵に・ホーム画面に 入れると ネットが なくても ひらける・版の 表示を 自動に", tag: "ホーム" },
    { d: "26/11/28", t: "絵で答える:「〜は どれ? ○を つけよう」・せんで むすぼう・そだつ じゅんばん(1・2年 生活科・特別支援の 小学部)", g: 2, unit: "s2-01", kind: "yoji" },
    { d: "26/11/26", t: "ChatGPT の 絵を 足す(まちの しせつ・学校の へや・惑星・火山・子宮・ダニエル電池・日本地図 など)", g: 9, unit: "k3-12", kind: "figure" },
    { d: "26/11/26", t: "ホームを 算数プリントと おなじ 形に(ロゴ・3つの タブ・お気に入り・カードの 見本・うごく UI)", tag: "ホーム" },
    { d: "26/11/26", t: "分野べつ:特別支援の 内容を 生命・地球・自然・物質・エネルギーの 分野ごとに 見られる", domain: "生命" },
    { d: "26/11/26", t: "まとめて作る:「画面に 出す」・プリント画面の 下に ページの ボタン", tag: "プリント" },
    { d: "26/11/20", t: "メニューの 上に、ほかの 教科(国語・算数・社会)へ 移れる ボタン", tag: "ホーム" },
    { d: "26/11/04", t: "教科書の 順:東京書籍・啓林館・大日本図書・学校図書・教育出版の 単元の 順に ならべかえ", tag: "ホーム" },
    { d: "26/11/04", t: "図の なかった 単元に 図・表・絵の 問題(注しゃ器の 実験 など)", g: 4, unit: "r4-07", kind: "figure" },
    { d: "26/11/04", t: "実験の 考え方(どれと どれを くらべるか・わかること)", g: 5, unit: "r5-02", kind: "figure" },
    { d: "26/11/04", t: "○×を 1単元 8問 以上に・書いて 答える 答えに「(例)」", g: 6, unit: "r6-03", kind: "word" },
    { d: "26/11/04", t: "練習プリント(図→ことば→○×→えらぶ→記述を 1〜2まいに)", g: 5, unit: "r5-03", kind: "practice" },
    { d: "26/11/04", t: "理科プリント 第1版(小1・2 生活科〜中学3年 理科)", g: 3, unit: "r3-05", kind: "figure" }
''' + s[j:]
# 記録:データの保存は 理科だけの名前で(算数・社会と 同じ アドレスなので、お気に入りが まざらないように)
s = s.replace('localStorage.getItem("sansu-print:" + k)', 'localStorage.getItem("rika-print:" + k)').replace('localStorage.setItem("sansu-print:" + k, v)', 'localStorage.setItem("rika-print:" + k, v)')
assert 'shakai-print:' not in s and '"sansu-print:"' not in s, 'storage key'
p.write_text(s, encoding='utf-8')
print('ok')
