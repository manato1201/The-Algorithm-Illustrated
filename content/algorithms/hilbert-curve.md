---
name: Hilbert曲線
category: データ構造
subcategory: 空間分割構造
complexity: O(order)(1セルの符号化・復号)
summary: 2次元の格子を1本の曲線で埋め、平面で近いセルが1次元の番号でも近くに来るようにする空間充填曲線。
---

## 概要

2次元のデータを1次元のキーで並べたい場面は多い。データベースの索引、画像の走査、キャッシュに載せるタイルの順序などである。単純な行優先の順序では、上下に隣り合うセルが番号の上では行の幅だけ離れてしまう。

Hilbert曲線は、正方形を4分割して再帰的に辿る空間充填曲線で、連続する番号のセルが必ず辺で隣り合う。平面上の近さが1次元の近さにかなり良く保存されるため、区間クエリで空間的なまとまりを取り出しやすい。

## 仕組み

次数kの曲線は、一辺2^kの格子を埋める。構成は再帰的で、4つの小正方形をコの字型に辿り、各小正方形の中では向きを回転・反転させた小さい曲線を辿る。

番号から座標への変換は、番号を2ビットずつ下位から読み、各階層で「どの象限か」と「向きの反転」を適用していくことで行える。実装例はその反復版である。座標から番号への変換も対称な手順で書ける。

## 特性・トレードオフ

- **計算量**: 1セルの変換は次数に対してO(order)。ビット演算だけで済む
- **局所性の保存**: 連続番号は必ず隣接し、番号の近い区間は空間的にもまとまりやすい。Morton順序より跳躍がない分、局所性は良い
- **代償**: 変換はMorton順序のビット交互配置より複雑で、並列化やベクトル化もしにくい
- **使いどころ**: 空間索引(S2 Geometryなど)、画像・タイルの走査順、キャッシュ効率を意識したデータ配置など

## 使うときの注意

「番号が近い⇒平面で近い」は成り立ちやすいが、「平面で近い⇒番号が近い」は保証されない。隣り合うセルでも、大きな象限の境界をまたぐと番号が大きく離れることがある。近傍検索に使う場合は、区間を複数に分けて取りこぼしを防ぐ設計が要る。

## 実装例

```python
def hilbert_d2xy(order, d):
    # 次数 order のHilbert曲線で、番号 d のセルの座標 (x, y) を返す
    x = y = 0
    t = d
    s = 1
    while s < 2 ** order:
        rx = 1 & (t >> 1)
        ry = 1 & (t ^ rx)
        if ry == 0:
            if rx == 1:
                x = s - 1 - x
                y = s - 1 - y
            x, y = y, x
        x += s * rx
        y += s * ry
        t >>= 2
        s *= 2
    return x, y
```

```typescript
function hilbertD2XY(order: number, d: number): [number, number] {
  // 次数 order のHilbert曲線で、番号 d のセルの座標を返す
  let x = 0;
  let y = 0;
  let t = d;
  for (let s = 1; s < 2 ** order; s *= 2) {
    const rx = 1 & (t >> 1);
    const ry = 1 & (t ^ rx);
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      [x, y] = [y, x];
    }
    x += s * rx;
    y += s * ry;
    t >>= 2;
  }
  return [x, y];
}
```

```cpp
#include <utility>

// 次数 order のHilbert曲線で、番号 d のセルの座標を返す
std::pair<int, int> hilbertD2XY(int order, int d) {
    int x = 0, y = 0, t = d;
    for (int s = 1; s < (1 << order); s *= 2) {
        int rx = 1 & (t >> 1);
        int ry = 1 & (t ^ rx);
        if (ry == 0) {
            if (rx == 1) {
                x = s - 1 - x;
                y = s - 1 - y;
            }
            std::swap(x, y);
        }
        x += s * rx;
        y += s * ry;
        t >>= 2;
    }
    return {x, y};
}
```

```rust
// 次数 order のHilbert曲線で、番号 d のセルの座標を返す
fn hilbert_d2xy(order: u32, d: u32) -> (u32, u32) {
    let (mut x, mut y, mut t) = (0u32, 0u32, d);
    let mut s = 1u32;
    while s < (1 << order) {
        let rx = 1 & (t >> 1);
        let ry = 1 & (t ^ rx);
        if ry == 0 {
            if rx == 1 {
                x = s - 1 - x;
                y = s - 1 - y;
            }
            std::mem::swap(&mut x, &mut y);
        }
        x += s * rx;
        y += s * ry;
        t >>= 2;
        s *= 2;
    }
    (x, y)
}
```

```csharp
// 次数 order のHilbert曲線で、番号 d のセルの座標を返す
static (int x, int y) HilbertD2XY(int order, int d)
{
    int x = 0, y = 0, t = d;
    for (int s = 1; s < (1 << order); s *= 2)
    {
        int rx = 1 & (t >> 1);
        int ry = 1 & (t ^ rx);
        if (ry == 0)
        {
            if (rx == 1)
            {
                x = s - 1 - x;
                y = s - 1 - y;
            }
            (x, y) = (y, x);
        }
        x += s * rx;
        y += s * ry;
        t >>= 2;
    }
    return (x, y);
}
```
