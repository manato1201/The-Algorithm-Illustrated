---
name: 重みの初めの決め方(ザビエル)
category: 機械学習
subcategory: 最適化基礎
complexity: O(層の数 × 部品の数²)
summary: 初めの重みの広がりを、つながりの数の平方根に反比例させ、何層通しても値が消えたり爆発したりしないようにする。
---

## 概要

初めの重みが少し大きいだけで、層を重ねると値は何万倍にもなり、少し小さいと 0 に消えて学べない。2010 年、グロロットとベンジオは、層の前後で値の広がりを保つ条件から、ちょうどよい大きさを式で出した。深いネットワークを、初めから学べるようにした地味で大切な工夫。

## 仕組み

1. つながりの数 n を数える
2. 広がりが 1 ÷ √n になるように、くじで重みを決める
3. 層を通しても、値の広がりが 1 のまま保たれる

## 特性・トレードオフ

- **負を 0 にする関数を使うとき**: 半分が消えるので √(2/n) にする(He の方法)
- **ずれると**: 1.5 倍なら 10 層で約 58 倍、0.6 倍なら約 1/165

## 実装例

`spreadThrough(24,10,3)` の結果は `[0.5437,31.3527,0.0033]`(図と同じ入力)。

```python
import math

def spread_through(n: int, layers: int, seed: int) -> list[float]:
    out: list[float] = []
    scale = [1.0, 1.5, 0.6]
    for k in scale:
        s = seed
        x: list[float] = []
        wide = 1.0
        for i in range(n):
            x.append(1.0 if i % 2 == 0 else -1.0)
        for l in range(1, layers + 1):
            y: list[float] = []
            wide = 0
            for i in range(n):
                v = 0.0
                for q in x:
                    s = s * 16807 % 2147483647
                    u = s / 2147483647
                    s = s * 16807 % 2147483647
                    v += q * k * math.sqrt(-2 * math.log(u)) * math.cos(2 * math.pi * s / 2147483647) / math.sqrt(n)
                y.append(v)
                wide += v * v / n
            x = y
            wide = math.sqrt(wide)
        out.append(wide)
    return out
```

```typescript
function spreadThrough(n: number, layers: number, seed: number): number[] {
  const out: number[] = [];
  const scale = [1.0, 1.5, 0.6];
  for (const k of scale) {
    let s = seed;
    let x: number[] = [];
    let wide = 1.0;
    for (let i = 0; i < n; i++) {
      x.push(i % 2 === 0 ? 1.0 : -1.0);
    }
    for (let l = 1; l <= layers; l++) {
      const y: number[] = [];
      wide = 0;
      for (let i = 0; i < n; i++) {
        let v = 0.0;
        for (const q of x) {
          s = (s * 16807) % 2147483647;
          const u = s / 2147483647;
          s = (s * 16807) % 2147483647;
          v += q * k * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * s / 2147483647) / Math.sqrt(n);
        }
        y.push(v);
        wide += v * v / n;
      }
      x = y;
      wide = Math.sqrt(wide);
    }
    out.push(wide);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> spreadThrough(long long n, long long layers, long long seed) {
    std::vector<double> out;
    std::vector<double> scale = {1.0, 1.5, 0.6};
    for (double k : scale) {
        long long s = seed;
        std::vector<double> x;
        double wide = 1.0;
        for (long long i = 0; i < n; i++) {
            x.push_back(i % 2 == 0 ? 1.0 : -1.0);
        }
        for (long long l = 1; l <= layers; l++) {
            std::vector<double> y;
            wide = 0.0;
            for (long long i = 0; i < n; i++) {
                double v = 0.0;
                for (double q : x) {
                    s = s * 16807 % 2147483647;
                    double u = s / 2147483647.0;
                    s = s * 16807 % 2147483647;
                    v += q * k * std::sqrt(-2 * std::log(u)) * std::cos(2 * std::numbers::pi * s / 2147483647) / std::sqrt(n);
                }
                y.push_back(v);
                wide += v * v / n;
            }
            x = y;
            wide = std::sqrt(wide);
        }
        out.push_back(wide);
    }
    return out;
}
```

```rust
fn spread_through(n: i64, layers: i64, seed: i64) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let scale = vec![1.0, 1.5, 0.6];
    for &k in &scale {
        let mut s = seed;
        let mut x: Vec<f64> = vec![];
        let mut wide: f64 = 1.0;
        for i in 0..n {
            x.push(if i % 2 == 0 { 1.0 } else { -1.0 });
        }
        for l in 1..=layers {
            let mut y: Vec<f64> = vec![];
            wide = 0.0;
            for i in 0..n {
                let mut v: f64 = 0.0;
                for &q in &x {
                    s = s * 16807 % 2147483647;
                    let u = s as f64 / 2147483647.0;
                    s = s * 16807 % 2147483647;
                    v += q * k * (-2.0 * u.ln()).sqrt() * (2.0 * std::f64::consts::PI * s as f64 / 2147483647.0).cos() / (n as f64).sqrt();
                }
                y.push(v);
                wide += v * v / n as f64;
            }
            x = y.clone();
            wide = wide.sqrt();
        }
        out.push(wide);
    }
    out
}
```

```csharp
static List<double> SpreadThrough(long n, long layers, long seed)
{
    var @out = new List<double>();
    var scale = new List<double> { 1.0, 1.5, 0.6 };
    foreach (double k in scale)
    {
        long s = seed;
        var x = new List<double>();
        double wide = 1.0;
        for (long i = 0; i < n; i++)
        {
            x.Add(i % 2 == 0 ? 1.0 : -1.0);
        }
        for (long l = 1; l <= layers; l++)
        {
            var y = new List<double>();
            wide = 0.0;
            for (long i = 0; i < n; i++)
            {
                double v = 0.0;
                foreach (double q in x)
                {
                    s = s * 16807 % 2147483647;
                    double u = s / 2147483647.0;
                    s = s * 16807 % 2147483647;
                    v += q * k * Math.Sqrt(-2 * Math.Log(u)) * Math.Cos(2 * Math.PI * s / 2147483647) / Math.Sqrt(n);
                }
                y.Add(v);
                wide += v * v / n;
            }
            x = y;
            wide = Math.Sqrt(wide);
        }
        @out.Add(wide);
    }
    return @out;
}
```
