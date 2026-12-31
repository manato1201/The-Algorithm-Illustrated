---
name: 制御変量法(答えの分かる物で直す)
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(引く数)
summary: 平均が分かっている似た関数も同じくじで計算し、その外れ具合を使って、知りたい平均の見積もりを直す。
---

## 概要

くじの見積もりのぶれを半分にするには、4 倍の数を引かなければならない。だが、答えの分かっている似た問題を同じくじで解けば、「今回のくじはどちらへ外れたか」が分かる。その分を引けば、引く数を増やさずにぶれが減る。金融の値段の計算で、特に効果が大きい。

## 仕組み

1. 同じくじ u で、知りたい f(u) と、似た g(u) を計算する
2. g の平均の、正しい値からの外れを測る
3. f の平均 − c × 外れ が、直した見積もり
4. c = f と g のそろい方 ÷ g の散らばり が最良

## 特性・トレードオフ

- **効き目**: f と g がよくそろうほど、ぶれが減る

## 実装例

`controlVariate(40,1)` の結果は `[1.659,1.7242]`(図と同じ入力)。

```python
import math

def control_variate(n: int, seed: int) -> list[float]:
    s = seed
    sf = 0.0
    sg = 0.0
    sgg = 0.0
    sfg = 0.0
    out = [0.0, 0.0]
    for k in range(1, n + 1):
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        u = s / 2147483647
        y = math.exp(u)
        g = 1 + u
        sf += y
        sg += g
        sgg += g * g
        sfg += y * g
        if k < 3:
            continue
        mf = sf / k
        mg = sg / k
        c = (sfg / k - mf * mg) / (sgg / k - mg * mg)
        # g = 1 + u の平均は、ちょうど 1.5
        out = [mf, mf - c * (mg - 1.5)]
    return out
```

```typescript
function controlVariate(n: number, seed: number): number[] {
  let s = seed;
  let sf = 0.0;
  let sg = 0.0;
  let sgg = 0.0;
  let sfg = 0.0;
  let out = [0.0, 0.0];
  for (let k = 1; k <= n; k++) {
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const u = s / 2147483647;
    const y = Math.exp(u);
    const g = 1 + u;
    sf += y;
    sg += g;
    sgg += g * g;
    sfg += y * g;
    if (k < 3) {
      continue;
    }
    const mf = sf / k;
    const mg = sg / k;
    const c = (sfg / k - mf * mg) / (sgg / k - mg * mg);
    // g = 1 + u の平均は、ちょうど 1.5
    out = [mf, mf - c * (mg - 1.5)];
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> controlVariate(long long n, long long seed) {
    long long s = seed;
    double sf = 0.0;
    double sg = 0.0;
    double sgg = 0.0;
    double sfg = 0.0;
    std::vector<double> out = {0.0, 0.0};
    for (long long k = 1; k <= n; k++) {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double u = s / 2147483647.0;
        double y = std::exp(u);
        double g = 1 + u;
        sf += y;
        sg += g;
        sgg += g * g;
        sfg += y * g;
        if (k < 3) {
            continue;
        }
        double mf = sf / k;
        double mg = sg / k;
        double c = (sfg / k - mf * mg) / (sgg / k - mg * mg);
        // g = 1 + u の平均は、ちょうど 1.5
        out = std::vector<double>{mf, mf - c * (mg - 1.5)};
    }
    return out;
}
```

```rust
fn control_variate(n: i64, seed: i64) -> Vec<f64> {
    let mut s = seed;
    let mut sf: f64 = 0.0;
    let mut sg: f64 = 0.0;
    let mut sgg: f64 = 0.0;
    let mut sfg: f64 = 0.0;
    let mut out = vec![0.0, 0.0];
    for k in 1..=n {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let u = s as f64 / 2147483647.0;
        let y = u.exp();
        let g = 1.0 + u;
        sf += y;
        sg += g;
        sgg += g * g;
        sfg += y * g;
        if k < 3 {
            continue;
        }
        let mf = sf / k as f64;
        let mg = sg / k as f64;
        let c = (sfg / k as f64 - mf * mg) / (sgg / k as f64 - mg * mg);
        // g = 1 + u の平均は、ちょうど 1.5
        out = vec![mf, mf - c * (mg - 1.5)];
    }
    out
}
```

```csharp
static List<double> ControlVariate(long n, long seed)
{
    long s = seed;
    double sf = 0.0;
    double sg = 0.0;
    double sgg = 0.0;
    double sfg = 0.0;
    var @out = new List<double> { 0.0, 0.0 };
    for (long k = 1; k <= n; k++)
    {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double u = s / 2147483647.0;
        double y = Math.Exp(u);
        double g = 1 + u;
        sf += y;
        sg += g;
        sgg += g * g;
        sfg += y * g;
        if (k < 3)
        {
            continue;
        }
        double mf = sf / k;
        double mg = sg / k;
        double c = (sfg / k - mf * mg) / (sgg / k - mg * mg);
        // g = 1 + u の平均は、ちょうど 1.5
        @out = new List<double> { mf, mf - c * (mg - 1.5) };
    }
    return @out;
}
```
