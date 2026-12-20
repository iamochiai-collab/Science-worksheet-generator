# 引き継ぎメモ(ほかの会話で続きをするとき)

この会話をはじめたら、まずこのファイルを読んでください。作っている人は 落合聡一(小学校・特別支援学校の先生)。返事はやさしい日本語で、短めに。

## 1. これは何か
- 1ファイルで動く理科プリントのアプリ「理科プリント」(第1版 2026-11-04、第2版 2026-11-26 でホームを算数プリントと同じ形に)。算数プリント(iamochiai-collab/Math-worksheet-generator)の template をもとに作った
- GitHub: `iamochiai-collab/Science-worksheet-generator`(main)。公開は Settings → Pages → main の `/docs`
- ポータル「メガネプリント教材庫」(iamochiai-collab/megane-print)の 理科 から リンクしている

## 2. しくみ
- 問題は `content/*.js` にふつうの日本語で書く → `node tools/rika/annotate.js` で ふりがなをつけて `src/generators/<名前>/part1.js` へ → `python3 tools/build.py`
  - `content/r0lib.js` … 共通の道具 `RK`(bank:ことばの問題、figs:図の問題、calc:計算、grade:学年のデータ、fig/T/line…:図をかく道具)
  - `content/r0lib2.js` … 共通の図 `RD`(かん電池・豆電球・回路記号・じしゃく・方位じしん・温度計・メスシリンダー・ビーカー・アルコールランプ・ガスバーナー・こん虫・植物・月の形)
  - `content/r1sei.js`(小1・2 生活)、`r3`〜`r6`(小3〜6)、`r7chu1`・`r8chu2`・`r9chu3`(中1〜3)、`rzstage.js`(特別支援の段階 `tokushiStages`)
- 問題の書き方(bank): 1行1問 `むずかしさ|問い|答え`。`（　　　）` は答えの四角になる。`=正しい|ちがう|ちがう` はえらぶ問題、`>1番目|2番目|…` はならべる問題
  - `2|〜（　　　）〜（　　　）〜|答え1|答え2|-まぎらわしいことば` は〔ことば〕からえらぶ穴うめ、`1|?文|○` は○×、`2|!指示文|もの=○|もの=×|…` はいくつかに○×をつける問題
  - `content/rsum.js` … 単元ごとの「まとめ(ことばをえらぶ・○×)」。各単元の小単元のさいごに足している
  - `content/rmore.js` … まとめにくわえる ○× (`rmoreTf`)。`RK.bank` は「〜を何といいますか。|A」などから ○× の文を自動で作る(`deriveTf`。まちがいの文は FAM のなかまのことば)。作った ○× は、もとの問題と同じ key(同じプリントに出ない)
  - `content/rfig.js` … 図のなかった単元の図・表・絵の問題と、実験の考え方の問題。`RK.addTopic(単元, 名前, 部品, "f")` で単元に足す(はじめての図なら、テストは図1問30点)
  - `content/rorder.js` … 教科書会社の単元の順(`PUB_ORDER`)。メニューの「教科書の順」(`tools/rika/patch_pub.py`)。えらんだものは localStorage の `rika-print:pub`
  - 文で書いて答える問題(なぜ・1つ答えましょう など)の答えには、自動で「(例)」がつく(`exAns`)
- イラスト:`assets/pic/*.webp`(4×4のイラスト集を切り分けた128こ。名前は asagao・monshiro・g_cho1 など)と `assets/fig/*.webp`(scope・burner・lamp・tenbin・aburana・arm・insect・nekukiha)。build で `/*PICMAP*/{}` に 名前→[data URI, はば, 高さ] が入る
  - 問題のよこの絵は `r0lib.js` の `PICS`(問いのことば→絵の名前)。イラストにない名前は絵文字のまま出る
  - `RK.labeled(名前, はばmm, [[x, y, "L"か"R", 記号], …])` … 図に ア・イ… と引き出し線をつける(x, y は assets/fig の画像の点)
  - `RK.picRow([名前, …])` … 絵をならべて下に ア・イ… をつける(じゅんばん・えらぶ問題)
- 練習プリント(kind `practice`):`RK.practicePlan(level, kids)` の順に、bank の問題を形(`cat`:bank・tf・tfl・pick・why・word)でしぼって作る。template の buildSheet の `kind === "practice"`(`tools/rika/patch_practice.py`)
- 図の中の SVG に日本語を直接書かない(ふりがなの記法が入るため)。ことばは `T(x, y, ことば)` で書く
- 文の中に「□」を書かない(答えの四角になってしまう)
- 読みのまちがい(例:日かげ、金星)は `tools/rika/yomi.txt` に `ことば=かきかた` で足す。`tools/rika/yomi-report.txt` に自動でつけた読みの一覧が出る
- template.html の理科用の変更は `tools/rika/patch_template.py` にまとめてある(算数の template を新しくしたときにもう一度あてる)

- 算数・国語の アップデートを 入れた(2026-12-10):算数の template(前に 入れた `9b36253`)を base、算数の さいしん を theirs、理科の template を ours に して `git merge-file` → ぶつかった 7か所を 手で(理科の 名前・{{VERSION}}・教科書の順・item-pic)
  - 入った もの:まとめて宿題(つまみ・バー・一覧・PDF、スマホは「まと宿」)、プリント番号(右下の「番号」で どの 端末でも 同じ プリント)、タブレットで とく、図の 大きさを ページごとに そろえる、ボタンの 絵(assets/ui/ic_*)、答えの 四角を 大きく(ようじ〜2年・特別支援)、リクエストボタン(REQUEST_URL に フォームの URL を 入れると 出る)、オフライン(assets/pwa の sw.js・manifest。キャッシュの 名前は rika-)
  - 版は ビルドで 自動(「第N版(日づけ)」。git の 日と CHANGES の 日の 数)
  - キャラの ポーズ hello・hwhold・hwput・hwdone は 理科の キャラに ないので、build.py の CHARA_ALT で 近い ポーズに している(フラスコの子の 新しい ポーズが できたら assets/chara に 入れる)
  - おしらせ(まとめて宿題、12/22 まで)の 見本は `node tools/rika/hwslides.js 出力先` で とった 理科の 画面(assets/ui/how_hw1〜3.webp)
  - 「絵で答える」の ○・点・線は 図の 部品(raw でない)に した → タブレットで とく でも ○を つける・線で むすぶ が できる
  - テスト:算数の answers.js・batchsame.js・figsize.js・seed.js・tablet.js も 入れた(seed.js の「ちがう番号で おなじ」は 図の プリントでは 出ても よい)
- 観察カード・実験レポート(2026-12-10、`content/rcard.js`):種類「観察カード」(kind: record)。A4 よこ(問題に land: true → sheet.land → article.sheet.land。印刷は @page land、PDF も ページごとに たて・よこ。`tools/rika/patch_land.py`)。左に スケッチ(空の 図・結果の 表)、右に 書く らん。単元ごとに べつの 部品(特別支援の 段階で 2つの 単元が いっしょに なっても ぶつからない)
- 絵で答える(2026-11-28、`content/ryoji.js`):1・2年の生活科の単元に、種類「絵で答える」(kind: yoji)の小単元を足した。算数・国語の ようじ と同じで、字を書かずに 絵に ○・線で むすぶ・□に数字。答えのページは赤で書きこむ(answer.figure)。★1・★2 は 同じ小単元が2問以上のとき 1問目を「れい」(うすい灰色)に
  - 5つの形:えらんで○(pickGen)・なかまに ぜんぶ○(groupGen)・ひとつだけ ちがう(oddGen)・せんで むすぶ(matchGen。名前 / いる ところ)・そだつ じゅんばん(orderGen)。絵のなかまは ryoji.js の `def(...)`
  - 絵は小さめに作り、ページがあくと テンプレートが 1.5ばいまで 大きくする(growFigures)。3問で だいたい1まい
  - 種類のならびの いちばん前に「絵で答える」(`tools/rika/patch_yoji.py`)。特別支援の小学部の段階にも そのまま入る
- ホーム(2026-11-26):算数プリントの新しいホーム(ロゴ・3つのタブ・お気に入り・あたらしくなったこと・カードの見本・ページボタン・うごく UI・おしらせポップアップ・下があいたプリントを大きく・まとめて作るの「画面に出す」)を入れた
  - やりかた:社会プリント(算数の template とマージずみ)の マージ前(`bf33656^`)を base、マージ後(`bf33656`)を theirs、理科の template を ours にして `git merge-file` → ぶつかった所は社会の方をとる → `tools/rika/patch_ui.py`(名前・分野べつ・CHANGES・教科のボタン・保存の名前)
  - `assets/ui/`:logo(理科プリント。社会のロゴの「社会」を Noto Sans CJK Black の「理科」にかえた)・タブの絵・bell・new は算数/社会から。分野べつの絵(dm_*)は assets/pic から。how_fav1〜3 は `node tools/rika/favslides.js 出力先` で作った画面
  - 分野べつ = 特別支援の内容(生命・地球・自然・物質・エネルギー・社会の仕組みと公共施設)。`rzstage.js` の単元の `domain` に「A 生命」のように書く
  - あたらしくなったこと = template の `CHANGES`(上ほど新しい、10こまで)。おしらせ = `NOTICE`(id と until と #noticeDlg の中身)
  - 端末への保存は `rika-print:`(算数・社会と同じアドレスなので、お気に入りがまざらないように 名前を分けた。前の設定は1回だけ消える)

- ちびむすドリルと 見くらべて(2026-12-20、`tools/rika/patch_nodup.py`。算数の template を 入れなおしたら もう一度 あてる):
  - 1まいの プリントに 同じ問題を 2回 出さない(もとの 問題が 同じかを key の「#数」を とって みる)。ちがう 問題が なくなったら くり返さずに 止める(小単元だけの プリントと 単元まとめテストは、点数や 数を そろえるため いままでどおり となりを さけて くり返す)
  - 「下が あいたら ふやす」は 問題が ふえなく なったら 止める
  - となりの 問題と 同じ 絵(item-pic)は 出さない(はじめの 1つだけ)
  - プリントの 左下に 学年と 教科(`sheet.subLabel` = 学年の note。特別支援の 段階には 出さない)

- 余白(2026-12-20、`tools/rika/patch_margin.py`):紙の まわりの 余白 `--margin` を 14mm → 11mm(ちびむすは 9〜10mm)。カード(`cards`)だけの プリントは 答えの ページと QR を つけない

## 3. 検査(変えたら必ず)
```sh
node tools/rika/annotate.js && python3 tools/build.py
node tools/rika/check.js build/test.html 150          # problems 0 になること
node tools/test/layout.js docs/index.html 結果.json 1,2,3,4,5   # fails 0・overflow 0
node tools/test/layout.js docs/index.html 結果.json 6,7,8,9
node tools/test/layout.js docs/index.html 結果.json 21,22,23,24,25,26,27
node tools/test/firstopen.js docs/index.html
node tools/test/overlap.js docs/index.html 結果.json 4      # 算数からもらった見た目の検査
```

## 4. 先生の希望(算数プリントと同じ)
- 1ページの形はすらすらぷりんと風。問題は少なめ・大きめ
- 特別支援: 段階名をプリントに書かない
- 前の版は消さない(大きく変えるときはブランチで保存)

## 5. まだやっていないこと(案)
- 図の問題をふやす(人の体の図、天気図、星座 など)
- 生活科の内容をふやす(じぶんの せいちょう、きせつの あそび など)
- 教科書会社ごとの単元の順
