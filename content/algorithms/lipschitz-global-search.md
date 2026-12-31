---
name: 傾きの上限を使う大域探索(ピヤフスキー法)
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: O(調べる点²)
summary: 「これより急な坂はない」と分かっている関数で、調べた点から作る屋根の下の、いちばん低い所を次に調べる。
---

## 概要

谷がいくつもある関数では、坂を下るだけだと浅い谷で止まる。1972 年、ピヤフスキーとシュバートは、坂の急さに上限があれば、調べた点から左右に下がる直線の下には、関数が決して入らないことを使った。残りの可能性がどれだけあるかも分かるので、答えの保証が付く。

## 仕組み

1. 両端の高さを調べる
2. 調べた点ごとに、上限の傾きで左右へ下がる線を引く
3. 線どうしが交わる、いちばん低い谷を次に調べる
4. 見つけた最小と、谷の底の差が小さくなったら終わり

## 特性・トレードオフ

- **長所**: 「あと、どれだけ良くなり得るか」が分かる
- **弱点**: 傾きの上限を知らないと使えない

## 実装例

`piyavskii(0,10,3.2,0.3)` の結果は `-0.9903`(図と同じ入力)。

```python
import math

def piyavskii(lo: float, hi: float, slope: float, gap: float) -> float:
    xs = [lo, hi]
    ys: list[float] = []
    for x in xs:
        ys.append(math.sin(x) + math.sin(10 / 3 * x) * 0.6 + 0.1 * x)
    best = min(ys)
    while True:
        at = 0
        floor = 1.0e9
        i = 0
        while i + 1 < len(xs):
            v = (ys[i] + ys[i + 1]) / 2 - slope * (xs[i + 1] - xs[i]) / 2
            if v < floor:
                floor = v
                at = i
            i += 1
        x = (xs[at] + xs[at + 1]) / 2 + (ys[at] - ys[at + 1]) / (2 * slope)
        if best - floor < gap:
            break
        y = math.sin(x) + math.sin(10 / 3 * x) * 0.6 + 0.1 * x
        xs.insert(at + 1, x)
        ys.insert(at + 1, y)
        best = min(best, y)
    return best
```

```typescript
function piyavskii(lo: number, hi: number, slope: number, gap: number): number {
  const xs = [lo, hi];
  const ys: number[] = [];
  for (const x of xs) {
    ys.push(Math.sin(x) + Math.sin(10 / 3 * x) * 0.6 + 0.1 * x);
  }
  let best = Math.min(...ys);
  while (true) {
    let at = 0;
    let floor = 1.0e9;
    for (let i = 0; i + 1 < xs.length; i++) {
      const v = (ys[i] + ys[i + 1]) / 2 - slope * (xs[i + 1] - xs[i]) / 2;
      if (v < floor) {
        floor = v;
        at = i;
      }
    }
    const x = (xs[at] + xs[at + 1]) / 2 + (ys[at] - ys[at + 1]) / (2 * slope);
    if (best - floor < gap) {
      break;
    }
    const y = Math.sin(x) + Math.sin(10 / 3 * x) * 0.6 + 0.1 * x;
    xs.splice(at + 1, 0, x);
    ys.splice(at + 1, 0, y);
    best = Math.min(best, y);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

double piyavskii(double lo, double hi, double slope, double gap) {
    std::vector<double> xs = {lo, hi};
    std::vector<double> ys;
    for (double x : xs) {
        ys.push_back(std::sin(x) + std::sin(10 / 3.0 * x) * 0.6 + 0.1 * x);
    }
    double best = *std::min_element(ys.begin(), ys.end());
    while (true) {
        int at = 0;
        double floor = 1.0e9;
        for (int i = 0; i + 1 < (int)xs.size(); i++) {
            double v = (ys[i] + ys[i + 1]) / 2 - slope * (xs[i + 1] - xs[i]) / 2;
            if (v < floor) {
                floor = v;
                at = i;
            }
        }
        double x = (xs[at] + xs[at + 1]) / 2 + (ys[at] - ys[at + 1]) / (2 * slope);
        if (best - floor < gap) {
            break;
        }
        double y = std::sin(x) + std::sin(10 / 3.0 * x) * 0.6 + 0.1 * x;
        xs.insert(xs.begin() + (at + 1), x);
        ys.insert(ys.begin() + (at + 1), y);
        best = std::min(best, y);
    }
    return best;
}
```

```rust
fn piyavskii(lo: f64, hi: f64, slope: f64, gap: f64) -> f64 {
    let mut xs = vec![lo, hi];
    let mut ys: Vec<f64> = vec![];
    for &x in &xs {
        ys.push(x.sin() + (10.0 / 3.0 * x).sin() * 0.6 + 0.1 * x);
    }
    let mut best = ys.iter().cloned().fold(f64::INFINITY, f64::min);
    loop {
        let mut at: i32 = 0;
        let mut floor: f64 = 1.0e9;
        let mut i: i32 = 0;
        while i + 1 < xs.len() as i32 {
            let v = (ys[i as usize] + ys[(i + 1) as usize]) / 2.0 - slope * (xs[(i + 1) as usize] - xs[i as usize]) / 2.0;
            if v < floor {
                floor = v;
                at = i;
            }
            i += 1;
        }
        let x = (xs[at as usize] + xs[(at + 1) as usize]) / 2.0 + (ys[at as usize] - ys[(at + 1) as usize]) / (2.0 * slope);
        if best - floor < gap {
            break;
        }
        let y = x.sin() + (10.0 / 3.0 * x).sin() * 0.6 + 0.1 * x;
        xs.insert((at + 1) as usize, x);
        ys.insert((at + 1) as usize, y);
        best = best.min(y);
    }
    best
}
```

```csharp
static double Piyavskii(double lo, double hi, double slope, double gap)
{
    var xs = new List<double> { lo, hi };
    var ys = new List<double>();
    foreach (double x in xs)
    {
        ys.Add(Math.Sin(x) + Math.Sin(10 / 3.0 * x) * 0.6 + 0.1 * x);
    }
    double best = ys.Min();
    while (true)
    {
        int at = 0;
        double floor = 1.0e9;
        for (int i = 0; i + 1 < xs.Count; i++)
        {
            double v = (ys[i] + ys[i + 1]) / 2 - slope * (xs[i + 1] - xs[i]) / 2;
            if (v < floor)
            {
                floor = v;
                at = i;
            }
        }
        double x = (xs[at] + xs[at + 1]) / 2 + (ys[at] - ys[at + 1]) / (2 * slope);
        if (best - floor < gap)
        {
            break;
        }
        double y = Math.Sin(x) + Math.Sin(10 / 3.0 * x) * 0.6 + 0.1 * x;
        xs.Insert((int)(at + 1), x);
        ys.Insert((int)(at + 1), y);
        best = Math.Min(best, y);
    }
    return best;
}
```
