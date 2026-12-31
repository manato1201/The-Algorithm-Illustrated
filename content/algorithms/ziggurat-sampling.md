---
name: ジッグラト法(積んだ箱でくじを引く)
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: 平均 O(1)
summary: 山形の下を、同じ広さの横長の箱で段々に覆っておき、ほとんどの場合に箱の中かどうかを見るだけで、正規分布の数を引く。
---

## 概要

正規分布の数を大量に使う計算では、対数や三角関数の手間が積もる。1984 年と 2000 年に、マルサグリアとツァンは、古代メソポタミアの段々の塔(ジッグラト)のように箱を積む方法を発表した。ほとんどの場合、掛け算 1 回と比べる 1 回だけで済み、多くの言語の標準の道具に入っている。

## 仕組み

1. 山形の下を、同じ広さの箱に分けておく
2. 箱を 1 つ、くじで選ぶ
3. 箱の中の横の位置をくじで決める
4. すぐ上の段より内側なら、そのまま決まり
5. 外側なら、山形の下かどうかを確かめる。だめならやり直す

## 特性・トレードオフ

- **大事な点**: 箱の広さが同じなので、選び方はどれも同じ確率

## 実装例

`ziggurat(8,400,3)` の結果は `[0.7307,0.8637,0.0441,1.4101,0.1199,0.3686,0.6352,1.016,0.43,0.4912,0.731,0.2979,1.2267,0.361,1.2085,0.2491,0.6492,0.1777,0.2392,0.8675,0.7483,0.9299,…`(図と同じ入力)。

```python
import math

def ziggurat(layers: int, times: int, seed: int) -> list[float]:
    # 箱の広さ v がそろう右はし r を、二分探索で決める
    lo = 1.5
    hi = 4.0
    edge = [0.0] * (layers + 1)
    for t in range(60):
        r = (lo + hi) / 2
        # いちばん下の段は [0, r] × f(r) の箱とみなす
        v = r * math.exp(-r * r / 2)
        y = math.exp(-r * r / 2)
        x = r
        over = False
        edge[1] = r
        for k in range(2, layers + 1):
            y += v / x
            if y >= 1:
                over = True
                edge[k] = 0
                continue
            x = math.sqrt(-2 * math.log(y))
            edge[k] = x
        if over:
            lo = r
        else:
            hi = r
    edge[0] = edge[1]
    edge[layers] = 0
    out: list[float] = []
    s = seed
    easy = 0
    tries = 0
    while len(out) < times:
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        k = s // 8 % layers
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        x = edge[k] * s / 2147483647
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        lo2 = 0 if k == 0 else math.exp(-edge[k] * edge[k] / 2)
        hi2 = math.exp(-edge[k + 1] * edge[k + 1] / 2) if k + 1 < layers else 1
        y = lo2 + (hi2 - lo2) * s / 2147483647
        inside = x < edge[k + 1]
        ok = inside or y < math.exp(-x * x / 2)
        tries += 1
        if inside:
            easy += 1
        if ok:
            out.append(x)
    return out
```

```typescript
function ziggurat(layers: number, times: number, seed: number): number[] {
  // 箱の広さ v がそろう右はし r を、二分探索で決める
  let lo = 1.5;
  let hi = 4.0;
  const edge = Array<number>(layers + 1).fill(0.0);
  for (let t = 0; t < 60; t++) {
    const r = (lo + hi) / 2;
    // いちばん下の段は [0, r] × f(r) の箱とみなす
    const v = r * Math.exp(-r * r / 2);
    let y = Math.exp(-r * r / 2);
    let x = r;
    let over = false;
    edge[1] = r;
    for (let k = 2; k <= layers; k++) {
      y += v / x;
      if (y >= 1) {
        over = true;
        edge[k] = 0;
        continue;
      }
      x = Math.sqrt(-2 * Math.log(y));
      edge[k] = x;
    }
    if (over) {
      lo = r;
    } else {
      hi = r;
    }
  }
  edge[0] = edge[1];
  edge[layers] = 0;
  const out: number[] = [];
  let s = seed;
  let easy = 0;
  let tries = 0;
  while (out.length < times) {
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const k = Math.floor(s / 8) % layers;
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const x = edge[k] * s / 2147483647;
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const lo2 = k === 0 ? 0 : Math.exp(-edge[k] * edge[k] / 2);
    const hi2 = k + 1 < layers ? Math.exp(-edge[k + 1] * edge[k + 1] / 2) : 1;
    const y = lo2 + (hi2 - lo2) * s / 2147483647;
    const inside = x < edge[k + 1];
    const ok = inside || y < Math.exp(-x * x / 2);
    tries++;
    if (inside) {
      easy++;
    }
    if (ok) {
      out.push(x);
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> ziggurat(long long layers, long long times, long long seed) {
    // 箱の広さ v がそろう右はし r を、二分探索で決める
    double lo = 1.5;
    double hi = 4.0;
    std::vector<double> edge(layers + 1, 0.0);
    for (long long t = 0; t < 60; t++) {
        double r = (lo + hi) / 2;
        // いちばん下の段は [0, r] × f(r) の箱とみなす
        double v = r * std::exp(-r * r / 2);
        double y = std::exp(-r * r / 2);
        double x = r;
        bool over = false;
        edge[1] = r;
        for (long long k = 2; k <= layers; k++) {
            y += v / x;
            if (y >= 1) {
                over = true;
                edge[k] = 0.0;
                continue;
            }
            x = std::sqrt(-2 * std::log(y));
            edge[k] = x;
        }
        if (over) {
            lo = r;
        } else {
            hi = r;
        }
    }
    edge[0] = edge[1];
    edge[layers] = 0.0;
    std::vector<double> out;
    long long s = seed;
    long long easy = 0;
    long long tries = 0;
    while ((long long)out.size() < times) {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long long k = s / 8 % layers;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double x = edge[k] * s / 2147483647;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double lo2 = k == 0 ? 0.0 : std::exp(-edge[k] * edge[k] / 2);
        double hi2 = k + 1 < layers ? std::exp(-edge[k + 1] * edge[k + 1] / 2) : 1.0;
        double y = lo2 + (hi2 - lo2) * s / 2147483647;
        bool inside = x < edge[k + 1];
        bool ok = inside || y < std::exp(-x * x / 2);
        tries++;
        if (inside) {
            easy++;
        }
        if (ok) {
            out.push_back(x);
        }
    }
    return out;
}
```

```rust
fn ziggurat(layers: i64, times: i64, seed: i64) -> Vec<f64> {
    // 箱の広さ v がそろう右はし r を、二分探索で決める
    let mut lo: f64 = 1.5;
    let mut hi: f64 = 4.0;
    let mut edge = vec![0.0_f64; (layers + 1) as usize];
    for t in 0..60 {
        let r = (lo + hi) / 2.0;
        // いちばん下の段は [0, r] × f(r) の箱とみなす
        let v = r * (-r * r / 2.0).exp();
        let mut y = (-r * r / 2.0).exp();
        let mut x = r;
        let mut over = false;
        edge[1] = r;
        for k in 2..=layers {
            y += v / x;
            if y >= 1.0 {
                over = true;
                edge[k as usize] = 0.0;
                continue;
            }
            x = (-2.0 * y.ln()).sqrt();
            edge[k as usize] = x;
        }
        if over {
            lo = r;
        } else {
            hi = r;
        }
    }
    edge[0] = edge[1];
    edge[layers as usize] = 0.0;
    let mut out: Vec<f64> = vec![];
    let mut s = seed;
    let mut easy: i64 = 0;
    let mut tries: i64 = 0;
    while (out.len() as i64) < times {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let mut k = s / 8 % layers;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let mut x = edge[k as usize] * s as f64 / 2147483647.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let lo2 = if k == 0 { 0.0 } else { (-edge[k as usize] * edge[k as usize] / 2.0).exp() };
        let hi2 = if k + 1 < layers { (-edge[(k + 1) as usize] * edge[(k + 1) as usize] / 2.0).exp() } else { 1.0 };
        let mut y = lo2 + (hi2 - lo2) * s as f64 / 2147483647.0;
        let inside = x < edge[(k + 1) as usize];
        let ok = inside || y < (-x * x / 2.0).exp();
        tries += 1;
        if inside {
            easy += 1;
        }
        if ok {
            out.push(x);
        }
    }
    out
}
```

```csharp
static List<double> Ziggurat(long layers, long times, long seed)
{
    // 箱の広さ v がそろう右はし r を、二分探索で決める
    double lo = 1.5;
    double hi = 4.0;
    List<double> edge = Enumerable.Repeat(0.0, (int)(layers + 1)).ToList();
    for (long t = 0; t < 60; t++)
    {
        double r = (lo + hi) / 2;
        // いちばん下の段は [0, r] × f(r) の箱とみなす
        double v = r * Math.Exp(-r * r / 2);
        double y = Math.Exp(-r * r / 2);
        double x = r;
        bool over = false;
        edge[1] = r;
        for (long k = 2; k <= layers; k++)
        {
            y += v / x;
            if (y >= 1)
            {
                over = true;
                edge[(int)k] = 0.0;
                continue;
            }
            x = Math.Sqrt(-2 * Math.Log(y));
            edge[(int)k] = x;
        }
        if (over)
        {
            lo = r;
        }
        else
        {
            hi = r;
        }
    }
    edge[0] = edge[1];
    edge[(int)layers] = 0.0;
    var @out = new List<double>();
    long s = seed;
    long easy = 0;
    long tries = 0;
    while (@out.Count < times)
    {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long k = s / 8 % layers;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double x = edge[(int)k] * s / 2147483647;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double lo2 = k == 0 ? 0.0 : Math.Exp(-edge[(int)k] * edge[(int)k] / 2);
        double hi2 = k + 1 < layers ? Math.Exp(-edge[(int)(k + 1)] * edge[(int)(k + 1)] / 2) : 1.0;
        double y = lo2 + (hi2 - lo2) * s / 2147483647;
        bool inside = x < edge[(int)(k + 1)];
        bool ok = inside || y < Math.Exp(-x * x / 2);
        tries++;
        if (inside)
        {
            easy++;
        }
        if (ok)
        {
            @out.Add(x);
        }
    }
    return @out;
}
```
