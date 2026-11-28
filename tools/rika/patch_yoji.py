# 理科プリント:小さい子の「絵で答える」(kind: yoji)を、種類のいちばん前に出し、名前を「絵で答える」にする。1回だけ使う
import pathlib
p = pathlib.Path('src/template.html'); s = p.read_text(encoding='utf-8')
a = '''  var KINDS9 = {
    // sheetLabel はプリントの見出し用({漢字|かな} の記法。学年の配当漢字に合わせて表示)
'''
b = '''  var KINDS9 = {
    // sheetLabel はプリントの見出し用({漢字|かな} の記法。学年の配当漢字に合わせて表示)
    // 絵で答える(1・2年の生活科・特別支援の小学部):絵に ○・線で むすぶ・□に 数字。あれば いちばん前に出す
    yoji: { label: "絵で答える", sheetLabel: "", counts: [2, 3, 4, 6], defaultCount: 3 },
'''
assert s.count(a) == 1
s = s.replace(a, b)
a = '''    test: { label: "単元まとめテスト", sheetLabel: "{単元|たんげん}まとめテスト", counts: null, defaultCount: null },
    yoji: { label: "プリント", sheetLabel: "", counts: [2, 3, 4, 6], defaultCount: 3 }
  };'''
assert s.count(a) == 1
s = s.replace(a, '''    test: { label: "単元まとめテスト", sheetLabel: "{単元|たんげん}まとめテスト", counts: null, defaultCount: null }
  };''')
p.write_text(s, encoding='utf-8')
print('ok')
# カードのボタンの名前・特別支援の段階での問題数
s = p.read_text(encoding='utf-8')
a = 'test: "まとめテスト", yoji: "プリントを つくる" };'
assert s.count(a) == 1
s = s.replace(a, 'test: "まとめテスト", yoji: "絵で答える" };')
a = '      else if (el.kind.value === "yoji") counts = [1, 2, 3, 4], def = 2;'
assert s.count(a) == 1
s = s.replace(a, '      else if (el.kind.value === "yoji") counts = [2, 3, 4, 6], def = 3;')
p.write_text(s, encoding='utf-8')
print('ok2')
