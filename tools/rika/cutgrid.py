# 4×4 のイラスト集を切り分けて assets/pic/名前.webp(160×160、白い背景)にする
# 使い方: python3 tools/rika/cutgrid.py 画像.png 名前1,名前2,…(16こ、左上から右へ)
import sys, numpy as np
from PIL import Image
src, names = sys.argv[1], sys.argv[2].split(',')
assert len(names) == 16
im = Image.open(src).convert('RGBA')
bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert('RGB')
a = np.asarray(im).astype(int)
ink = (a.min(axis=2) < 238)
def cuts(prof, n):
    L = len(prof); out = [0]
    for k in range(1, n):
        c = L * k // n; w = L // 10
        seg = prof[c - w:c + w]
        out.append(c - w + int(np.argmin(seg)))
    return out + [L]
xs = cuts(ink.mean(0), 4); ys = cuts(ink.mean(1), 4)
for r in range(4):
    for c in range(4):
        cell = ink[ys[r]:ys[r + 1], xs[c]:xs[c + 1]]
        cols = np.where(cell.mean(0) > 0.004)[0]; rows = np.where(cell.mean(1) > 0.004)[0]
        # となりの絵が少し入ったとき(土星の輪など)は、いちばん大きいまとまりの列だけにする
        runs = np.split(cols, np.where(np.diff(cols) > 12)[0] + 1)
        cols = max(runs, key=lambda r: cell[:, r].sum())
        x0, x1 = xs[c] + cols.min(), xs[c] + cols.max() + 1; y0, y1 = ys[r] + rows.min(), ys[r] + rows.max() + 1
        piece = im.crop((x0, y0, x1, y1))
        w, h = piece.size; s = max(w, h)
        sq = Image.new('RGB', (int(s * 1.06), int(s * 1.06)), (255, 255, 255))
        sq.paste(piece, ((sq.size[0] - w) // 2, (sq.size[1] - h) // 2))
        sq.resize((160, 160), Image.LANCZOS).save(f'assets/pic/{names[r * 4 + c]}.webp', 'WEBP', quality=88)
print('ok', xs, ys)
