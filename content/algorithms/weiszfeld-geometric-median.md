---
name: 幾何中央値(ワイズフェルド法)
category: 計算幾何
subcategory: 凸包・多角形
complexity: "1 回が O(点の数)"
summary: 全部の家からの道のりの合計がいちばん短い場所を、「近い家ほど強く引く」重み付きの平均をくり返して求める。
---

## 概要

3 つの点なら、17 世紀にフェルマーが出した問いにトリチェリが作図で答えた。点が増えると、式や作図では求まらないことが分かっている。1937 年、16 歳のヴァイスフェルドが、距離で割った重みの平均を取り続けるだけで着くことを示した。倉庫の場所決めや、外れた値に強い平均として使われる。

## 仕組み

1. ただの平均の場所から始める
2. 家ごとに、重み 1 ÷ 距離 を付ける
3. 重み付きの平均へ動く
4. 動かなくなったら終わり

## 特性・トレードオフ

- **ただの平均との違い**: 遠くに 1 軒だけあっても、ほとんど引っぱられない
- **注意**: ちょうど家の上に乗ると、割り算ができなくなる

## 実装例

`median([[1,1],[2,3],[1.5,4.5],[3,2],[9,7],[2.6,3.6]])` の結果は `[2.3149,3.167]`(図と同じ入力)。

```python
import math

def median(pts: list[list[float]]) -> list[float]:
    x = 0.0
    y = 0.0
    for p in pts:
        x += p[0] / len(pts)
        y += p[1] / len(pts)
    for t in range(1, 41):
        wx = 0.0
        wy = 0.0
        w = 0.0
        all = 0.0
        for p in pts:
            d = max(1e-9, math.hypot(p[0] - x, p[1] - y))
            wx += p[0] / d
            wy += p[1] / d
            w += 1 / d
            all += d
        x = wx / w
        y = wy / w
    return [x, y]
```

```typescript
function median(pts: number[][]): number[] {
  let x = 0.0;
  let y = 0.0;
  for (const p of pts) {
    x += p[0] / pts.length;
    y += p[1] / pts.length;
  }
  for (let t = 1; t <= 40; t++) {
    let wx = 0.0;
    let wy = 0.0;
    let w = 0.0;
    let all = 0.0;
    for (const p of pts) {
      const d = Math.max(1e-9, Math.hypot(p[0] - x, p[1] - y));
      wx += p[0] / d;
      wy += p[1] / d;
      w += 1 / d;
      all += d;
    }
    x = wx / w;
    y = wy / w;
  }
  return [x, y];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> median(const std::vector<std::vector<double>>& pts) {
    double x = 0.0;
    double y = 0.0;
    for (const std::vector<double>& p : pts) {
        x += p[0] / (int)pts.size();
        y += p[1] / (int)pts.size();
    }
    for (int t = 1; t <= 40; t++) {
        double wx = 0.0;
        double wy = 0.0;
        double w = 0.0;
        double all = 0.0;
        for (const std::vector<double>& p : pts) {
            double d = std::max(1e-9, std::hypot(p[0] - x, p[1] - y));
            wx += p[0] / d;
            wy += p[1] / d;
            w += 1 / d;
            all += d;
        }
        x = wx / w;
        y = wy / w;
    }
    return std::vector<double>{x, y};
}
```

```rust
fn median(pts: &[Vec<f64>]) -> Vec<f64> {
    let mut x: f64 = 0.0;
    let mut y: f64 = 0.0;
    for p in pts {
        x += p[0] / (pts.len() as i32) as f64;
        y += p[1] / (pts.len() as i32) as f64;
    }
    for t in 1..=40 {
        let mut wx: f64 = 0.0;
        let mut wy: f64 = 0.0;
        let mut w: f64 = 0.0;
        let mut all: f64 = 0.0;
        for p in pts {
            let d = 1e-9_f64.max((p[0] - x).hypot(p[1] - y));
            wx += p[0] / d;
            wy += p[1] / d;
            w += 1.0 / d;
            all += d;
        }
        x = wx / w;
        y = wy / w;
    }
    vec![x, y]
}
```

```csharp
static List<double> Median(List<List<double>> pts)
{
    double x = 0.0;
    double y = 0.0;
    foreach (List<double> p in pts)
    {
        x += p[0] / pts.Count;
        y += p[1] / pts.Count;
    }
    for (int t = 1; t <= 40; t++)
    {
        double wx = 0.0;
        double wy = 0.0;
        double w = 0.0;
        double all = 0.0;
        foreach (List<double> p in pts)
        {
            double d = Math.Max(1e-9, Math.Sqrt((p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y)));
            wx += p[0] / d;
            wy += p[1] / d;
            w += 1 / d;
            all += d;
        }
        x = wx / w;
        y = wy / w;
    }
    return new List<double> { x, y };
}
```
