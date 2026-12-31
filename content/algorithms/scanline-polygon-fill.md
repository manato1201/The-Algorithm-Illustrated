---
name: 走査線による多角形の塗りつぶし
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: O(高さ × 辺の数)
summary: 横の線を 1 行ずつ動かし、辺との交点を左から並べて、1 つ目と 2 つ目の間、3 つ目と 4 つ目の間を塗る。
---

## 概要

1 画素ずつ「中か外か」を調べると、画素の数だけ計算がいる。1967 年、ワイリーたちは、1 行の中では辺を越えるたびに内と外が入れ替わることを使った。へこんだ形も穴のある形も、交点を並べて 1 つおきに塗るだけで正しく塗れる。文字の描画の基本でもある。

## 仕組み

1. 行ごとに、横の線と交わる辺を集める
2. 交点の x を小さい順に並べる
3. 1 番目と 2 番目、3 番目と 4 番目…の間を塗る

## 特性・トレードオフ

- **速くする工夫**: 交わる辺の表を、行ごとに少しだけ直す
- **注意**: 頂点を 2 度数えないよう、辺の上の端は含めない

## 実装例

`polygonFill([[1,0],[6,4],[11,0],[11,9],[6,6],[1,9]],9,12)` の結果は `55`(図と同じ入力)。

```python
def polygon_fill(p: list[list[int]], h: int, w: int) -> int:
    img = [[0] * w for _ in range(h)]
    count = 0
    for y in range(h):
        mid = y + 0.5
        xs: list[float] = []
        for i in range(len(p)):
            a = p[i]
            b = p[(i + 1) % len(p)]
            if (a[1] <= mid) != (b[1] <= mid):
                xs.append(a[0] + (mid - a[1]) * (b[0] - a[0]) / (b[1] - a[1]))
        xs.sort()
        k = 0
        while k + 1 < len(xs):
            for x in range(w):
                if x + 0.5 >= xs[k] and x + 0.5 < xs[k + 1]:
                    img[y][x] = 1
                    count += 1
            k += 2
    return count
```

```typescript
function polygonFill(p: number[][], h: number, w: number): number {
  const img = Array.from({ length: h }, () => Array<number>(w).fill(0));
  let count = 0;
  for (let y = 0; y < h; y++) {
    const mid = y + 0.5;
    const xs: number[] = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      if (a[1] <= mid !== b[1] <= mid) {
        xs.push(a[0] + (mid - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
    }
    xs.sort((x, y) => x - y);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = 0; x < w; x++) {
        if (x + 0.5 >= xs[k] && x + 0.5 < xs[k + 1]) {
          img[y][x] = 1;
          count++;
        }
      }
    }
  }
  return count;
}
```

```cpp
#include <algorithm>
#include <vector>

int polygonFill(const std::vector<std::vector<int>>& p, int h, int w) {
    std::vector<std::vector<int>> img(h, std::vector<int>(w, 0));
    int count = 0;
    for (int y = 0; y < h; y++) {
        double mid = y + 0.5;
        std::vector<double> xs;
        for (int i = 0; i < (int)p.size(); i++) {
            std::vector<int> a = p[i];
            std::vector<int> b = p[(i + 1) % (int)p.size()];
            if (a[1] <= mid != b[1] <= mid) {
                xs.push_back(a[0] + (mid - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
            }
        }
        std::sort(xs.begin(), xs.end());
        for (int k = 0; k + 1 < (int)xs.size(); k += 2) {
            for (int x = 0; x < w; x++) {
                if (x + 0.5 >= xs[k] && x + 0.5 < xs[k + 1]) {
                    img[y][x] = 1;
                    count++;
                }
            }
        }
    }
    return count;
}
```

```rust
fn polygon_fill(p: &[Vec<i32>], h: i32, w: i32) -> i32 {
    let mut img = vec![vec![0; w as usize]; h as usize];
    let mut count: i32 = 0;
    for y in 0..h {
        let mid = y as f64 + 0.5;
        let mut xs: Vec<f64> = vec![];
        for i in 0..p.len() as i32 {
            let a = p[i as usize].clone();
            let b = p[((i + 1) % p.len() as i32) as usize].clone();
            if (a[1] as f64 <= mid) != (b[1] as f64 <= mid) {
                xs.push(a[0] as f64 + (mid - a[1] as f64) * (b[0] - a[0]) as f64 / (b[1] - a[1]) as f64);
            }
        }
        xs.sort_by(|x, y| x.partial_cmp(y).unwrap());
        let mut k: i32 = 0;
        while k + 1 < xs.len() as i32 {
            for x in 0..w {
                if x as f64 + 0.5 >= xs[k as usize] && x as f64 + 0.5 < xs[(k + 1) as usize] {
                    img[y as usize][x as usize] = 1;
                    count += 1;
                }
            }
            k += 2;
        }
    }
    count
}
```

```csharp
static int PolygonFill(List<List<int>> p, int h, int w)
{
    List<List<int>> img = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    int count = 0;
    for (int y = 0; y < h; y++)
    {
        double mid = y + 0.5;
        var xs = new List<double>();
        for (int i = 0; i < p.Count; i++)
        {
            List<int> a = p[i];
            List<int> b = p[(i + 1) % p.Count];
            if (a[1] <= mid != b[1] <= mid)
            {
                xs.Add(a[0] + (mid - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
            }
        }
        xs.Sort();
        for (int k = 0; k + 1 < xs.Count; k += 2)
        {
            for (int x = 0; x < w; x++)
            {
                if (x + 0.5 >= xs[k] && x + 0.5 < xs[k + 1])
                {
                    img[y][x] = 1;
                    count++;
                }
            }
        }
    }
    return count;
}
```
