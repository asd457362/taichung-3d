"""破圖（z-fighting）偵測：比較同一鏡頭「原位」和「往前微移幾公分」兩張截圖。

正常的視差只會讓邊緣移動一兩個像素，差異是連續的一條線；
z-fighting 的兩個共面表面會互相搶，差異會是一整片碎點或條紋。
所以把差異圖切成 16x16 小格，找「變動像素比例中等、而且變動點很碎（交界很多）」的格子。
走動的人車也會造成差異，但通常是成塊的，交界比例低，不容易誤判。

用法：python3 -I zfight.py a.png b.png out_overlay.jpg
輸出 JSON：{"blocks": 可疑格數, "score": 可疑格佔比, "boxes": [[x,y],...]}
"""
import sys, json
import numpy as np
from PIL import Image, ImageDraw

a_path, b_path, out_path = sys.argv[1:4]
A = np.asarray(Image.open(a_path).convert('RGB')).astype(np.int16)
B = np.asarray(Image.open(b_path).convert('RGB')).astype(np.int16)
d = np.abs(A - B).max(axis=2) > 40
H, W = d.shape
S = 16
boxes = []
for y in range(0, H - S + 1, S):
    for x in range(0, W - S + 1, S):
        m = d[y:y + S, x:x + S]
        f = m.mean()
        if f < 0.12 or f > 0.9:
            continue
        # 交界數：水平＋垂直相鄰像素狀態不同的次數，除以變動像素數
        tr = (m[:, 1:] != m[:, :-1]).sum() + (m[1:, :] != m[:-1, :]).sum()
        if tr / max(m.sum(), 1) > 1.1:
            boxes.append([x, y])

# 孤立的單格多半是雜訊，至少要和另一格相鄰才算
keep = []
bs = {(x, y) for x, y in boxes}
for x, y in boxes:
    if any((x + dx, y + dy) in bs for dx in (-S, 0, S) for dy in (-S, 0, S) if dx or dy):
        keep.append([x, y])

im = Image.open(a_path).convert('RGB')
dr = ImageDraw.Draw(im)
for x, y in keep:
    dr.rectangle([x, y, x + S - 1, y + S - 1], outline=(255, 0, 255), width=2)
im.save(out_path, quality=80)
total = (H // S) * (W // S)
print(json.dumps({"blocks": len(keep), "score": round(len(keep) / total, 4), "boxes": keep[:200]}))
