---
name: FXAA(輪郭を探してぼかす)
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: O(画素数)
summary: 描き終わった絵だけを見て、明るさが急に変わる向きを探し、縁に沿って混ぜて、ぎざぎざを消す。
---

## 概要

画素を何度も計算し直す方法は、記憶も時間も何倍もかかる。2009 年ごろ、できあがった絵の明るさの差だけを頼りに縁をなめらかにする方法が発表された。どんな描き方の絵にも後から 1 回かけるだけで済むので、力の弱い機械でも使えた。細かい模様が少しぼけるのが代わりの代金。

## 仕組み

1. 画素とまわりの明るさの差を求める。小さければ何もしない
2. 縦の変化と横の変化を比べ、縁の向きを決める
3. 縁をまたぐ向きのとなりと、少し混ぜる

## 特性・トレードオフ

- **計算量**: ほとんどの画素は、最初の差だけで終わる
- **弱点**: 文字のような細い線もぼける

## 実装例

`fxaa(9,3)` の結果は `14`(図と同じ入力)。

```python
def fxaa(n: int, limit: int) -> int:
    img = [[0] * n for _ in range(n)]
    out = [[0] * n for _ in range(n)]
    for y in range(n):
        for x in range(n):
            img[y][x] = 9 if x * 2 + 1 > y * 3 - 3 else 0
            out[y][x] = img[y][x]
    edges = 0
    for y in range(1, n - 1):
        for x in range(1, n - 1):
            up = img[y - 1][x]
            down = img[y + 1][x]
            left = img[y][x - 1]
            right = img[y][x + 1]
            me = img[y][x]
            high = max(me, max(max(up, down), max(left, right)))
            low = min(me, min(min(up, down), min(left, right)))
            if high - low < limit:
                continue
            edges += 1
            v = abs(up + down - 2 * me)
            h = abs(left + right - 2 * me)
            dy = 0
            dx = 0
            if v >= h:
                dy = -1 if abs(up - me) > abs(down - me) else 1
            else:
                dx = -1 if abs(left - me) > abs(right - me) else 1
            out[y][x] = (me * 2 + img[y + dy][x + dx]) // 3
    return edges
```

```typescript
function fxaa(n: number, limit: number): number {
  const img = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const out = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      img[y][x] = x * 2 + 1 > y * 3 - 3 ? 9 : 0;
      out[y][x] = img[y][x];
    }
  }
  let edges = 0;
  for (let y = 1; y < n - 1; y++) {
    for (let x = 1; x < n - 1; x++) {
      const up = img[y - 1][x];
      const down = img[y + 1][x];
      const left = img[y][x - 1];
      const right = img[y][x + 1];
      const me = img[y][x];
      const high = Math.max(me, Math.max(Math.max(up, down), Math.max(left, right)));
      const low = Math.min(me, Math.min(Math.min(up, down), Math.min(left, right)));
      if (high - low < limit) {
        continue;
      }
      edges++;
      const v = Math.abs(up + down - 2 * me);
      const h = Math.abs(left + right - 2 * me);
      let dy = 0;
      let dx = 0;
      if (v >= h) {
        dy = Math.abs(up - me) > Math.abs(down - me) ? -1 : 1;
      } else {
        dx = Math.abs(left - me) > Math.abs(right - me) ? -1 : 1;
      }
      out[y][x] = Math.floor((me * 2 + img[y + dy][x + dx]) / 3);
    }
  }
  return edges;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

int fxaa(int n, int limit) {
    std::vector<std::vector<int>> img(n, std::vector<int>(n, 0));
    std::vector<std::vector<int>> out(n, std::vector<int>(n, 0));
    for (int y = 0; y < n; y++) {
        for (int x = 0; x < n; x++) {
            img[y][x] = x * 2 + 1 > y * 3 - 3 ? 9 : 0;
            out[y][x] = img[y][x];
        }
    }
    int edges = 0;
    for (int y = 1; y < n - 1; y++) {
        for (int x = 1; x < n - 1; x++) {
            int up = img[y - 1][x];
            int down = img[y + 1][x];
            int left = img[y][x - 1];
            int right = img[y][x + 1];
            int me = img[y][x];
            int high = std::max(me, std::max(std::max(up, down), std::max(left, right)));
            int low = std::min(me, std::min(std::min(up, down), std::min(left, right)));
            if (high - low < limit) {
                continue;
            }
            edges++;
            int v = std::abs(up + down - 2 * me);
            int h = std::abs(left + right - 2 * me);
            int dy = 0;
            int dx = 0;
            if (v >= h) {
                dy = std::abs(up - me) > std::abs(down - me) ? -1 : 1;
            } else {
                dx = std::abs(left - me) > std::abs(right - me) ? -1 : 1;
            }
            out[y][x] = (me * 2 + img[y + dy][x + dx]) / 3;
        }
    }
    return edges;
}
```

```rust
fn fxaa(n: i32, limit: i32) -> i32 {
    let mut img = vec![vec![0; n as usize]; n as usize];
    let mut out = vec![vec![0; n as usize]; n as usize];
    for y in 0..n {
        for x in 0..n {
            img[y as usize][x as usize] = if x * 2 + 1 > y * 3 - 3 { 9 } else { 0 };
            out[y as usize][x as usize] = img[y as usize][x as usize];
        }
    }
    let mut edges: i32 = 0;
    for y in 1..n - 1 {
        for x in 1..n - 1 {
            let up = img[(y - 1) as usize][x as usize];
            let down = img[(y + 1) as usize][x as usize];
            let left = img[y as usize][(x - 1) as usize];
            let right = img[y as usize][(x + 1) as usize];
            let me = img[y as usize][x as usize];
            let high = me.max(up.max(down).max(left.max(right)));
            let low = me.min(up.min(down).min(left.min(right)));
            if high - low < limit {
                continue;
            }
            edges += 1;
            let v = (up + down - 2 * me).abs();
            let h = (left + right - 2 * me).abs();
            let mut dy: i32 = 0;
            let mut dx: i32 = 0;
            if v >= h {
                dy = if (up - me).abs() > (down - me).abs() { -1 } else { 1 };
            } else {
                dx = if (left - me).abs() > (right - me).abs() { -1 } else { 1 };
            }
            out[y as usize][x as usize] = (me * 2 + img[(y + dy) as usize][(x + dx) as usize]) / 3;
        }
    }
    edges
}
```

```csharp
static int Fxaa(int n, int limit)
{
    List<List<int>> img = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<List<int>> @out = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    for (int y = 0; y < n; y++)
    {
        for (int x = 0; x < n; x++)
        {
            img[y][x] = x * 2 + 1 > y * 3 - 3 ? 9 : 0;
            @out[y][x] = img[y][x];
        }
    }
    int edges = 0;
    for (int y = 1; y < n - 1; y++)
    {
        for (int x = 1; x < n - 1; x++)
        {
            int up = img[y - 1][x];
            int down = img[y + 1][x];
            int left = img[y][x - 1];
            int right = img[y][x + 1];
            int me = img[y][x];
            int high = Math.Max(me, Math.Max(Math.Max(up, down), Math.Max(left, right)));
            int low = Math.Min(me, Math.Min(Math.Min(up, down), Math.Min(left, right)));
            if (high - low < limit)
            {
                continue;
            }
            edges++;
            int v = Math.Abs(up + down - 2 * me);
            int h = Math.Abs(left + right - 2 * me);
            int dy = 0;
            int dx = 0;
            if (v >= h)
            {
                dy = Math.Abs(up - me) > Math.Abs(down - me) ? -1 : 1;
            }
            else
            {
                dx = Math.Abs(left - me) > Math.Abs(right - me) ? -1 : 1;
            }
            @out[y][x] = (me * 2 + img[y + dy][x + dx]) / 3;
        }
    }
    return edges;
}
```
