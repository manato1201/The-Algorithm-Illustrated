---
name: 位相限定相関(ずれを山にする)
category: コンピュータビジョン
subcategory: ロバスト推定
complexity: O(n log n)
summary: "2 枚の写真の周波数の「向き」だけを比べて元に戻すと、ずれた量の所に、とがった 1 本の山が立つ。"
---

## 概要

2 枚の写真のずれを、1 つずつずらして比べると、とても時間がかかり、明るさの違いにも弱い。1975 年、クグリンとハインズは、ずらすことが、周波数の世界では「向きが回る」だけになる性質を使った。大きさを捨てて向きだけを残すので、明るさが違っても 1 回で分かる。衛星写真や手ぶれの補正に使われている。

## 仕組み

1. 2 枚をフーリエ変換する
2. 片方と、もう片方の複素共役を掛ける
3. 大きさで割って、向きだけにする
4. 逆変換すると、ずれの量の所に山が立つ

## 特性・トレードオフ

- **明るさ**: 2 枚の明るさが違っても、山の場所は変わらない

## 実装例

`phaseCorrelation([1,2,6,9,5,2,1,1,3,1,1,1],5)` の結果は `5`(図と同じ入力)。

```python
import math

def phase_correlation(a: list[float], move: int) -> int:
    n = len(a)
    b = [0.0] * n
    peak = [0.0] * n
    # b は、a を move だけずらして、明るさを 2 倍にした物
    for i in range(n):
        b[(i + move) % n] = 2 * a[i]
    for k in range(n):
        ar = 0.0
        ai = 0.0
        br = 0.0
        bi = 0.0
        for i in range(n):
            w = -2 * math.pi * k * i / n
            ar += a[i] * math.cos(w)
            ai += a[i] * math.sin(w)
            br += b[i] * math.cos(w)
            bi += b[i] * math.sin(w)
        # b × a の共役。大きさで割って、向きだけにする
        re = br * ar + bi * ai
        im = bi * ar - br * ai
        len_ = math.hypot(re, im)
        if len_ > 1e-9:
            re /= len_
            im /= len_
        for i in range(n):
            w = 2 * math.pi * k * i / n
            peak[i] += re * math.cos(w) - im * math.sin(w)
    best = 0
    for i in range(1, n):
        if peak[i] > peak[best]:
            best = i
    return best
```

```typescript
function phaseCorrelation(a: number[], move: number): number {
  const n = a.length;
  const b = Array<number>(n).fill(0.0);
  const peak = Array<number>(n).fill(0.0);
  // b は、a を move だけずらして、明るさを 2 倍にした物
  for (let i = 0; i < n; i++) {
    b[(i + move) % n] = 2 * a[i];
  }
  for (let k = 0; k < n; k++) {
    let ar = 0.0;
    let ai = 0.0;
    let br = 0.0;
    let bi = 0.0;
    for (let i = 0; i < n; i++) {
      const w = -2 * Math.PI * k * i / n;
      ar += a[i] * Math.cos(w);
      ai += a[i] * Math.sin(w);
      br += b[i] * Math.cos(w);
      bi += b[i] * Math.sin(w);
    }
    // b × a の共役。大きさで割って、向きだけにする
    let re = br * ar + bi * ai;
    let im = bi * ar - br * ai;
    const len = Math.hypot(re, im);
    if (len > 1e-9) {
      re /= len;
      im /= len;
    }
    for (let i = 0; i < n; i++) {
      const w = 2 * Math.PI * k * i / n;
      peak[i] += re * Math.cos(w) - im * Math.sin(w);
    }
  }
  let best = 0;
  for (let i = 1; i < n; i++) {
    if (peak[i] > peak[best]) {
      best = i;
    }
  }
  return best;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

int phaseCorrelation(const std::vector<double>& a, int move) {
    int n = (int)a.size();
    std::vector<double> b(n, 0.0);
    std::vector<double> peak(n, 0.0);
    // b は、a を move だけずらして、明るさを 2 倍にした物
    for (int i = 0; i < n; i++) {
        b[(i + move) % n] = 2 * a[i];
    }
    for (int k = 0; k < n; k++) {
        double ar = 0.0;
        double ai = 0.0;
        double br = 0.0;
        double bi = 0.0;
        for (int i = 0; i < n; i++) {
            double w = -2 * std::numbers::pi * k * i / n;
            ar += a[i] * std::cos(w);
            ai += a[i] * std::sin(w);
            br += b[i] * std::cos(w);
            bi += b[i] * std::sin(w);
        }
        // b × a の共役。大きさで割って、向きだけにする
        double re = br * ar + bi * ai;
        double im = bi * ar - br * ai;
        double len = std::hypot(re, im);
        if (len > 1e-9) {
            re /= len;
            im /= len;
        }
        for (int i = 0; i < n; i++) {
            double w = 2 * std::numbers::pi * k * i / n;
            peak[i] += re * std::cos(w) - im * std::sin(w);
        }
    }
    int best = 0;
    for (int i = 1; i < n; i++) {
        if (peak[i] > peak[best]) {
            best = i;
        }
    }
    return best;
}
```

```rust
fn phase_correlation(a: &[f64], move_: i32) -> i32 {
    let n = a.len() as i32;
    let mut b = vec![0.0_f64; n as usize];
    let mut peak = vec![0.0_f64; n as usize];
    // b は、a を move だけずらして、明るさを 2 倍にした物
    for i in 0..n {
        b[((i + move_) % n) as usize] = 2.0 * a[i as usize];
    }
    for k in 0..n {
        let mut ar: f64 = 0.0;
        let mut ai: f64 = 0.0;
        let mut br: f64 = 0.0;
        let mut bi: f64 = 0.0;
        for i in 0..n {
            let w = -2.0 * std::f64::consts::PI * k as f64 * i as f64 / n as f64;
            ar += a[i as usize] * w.cos();
            ai += a[i as usize] * w.sin();
            br += b[i as usize] * w.cos();
            bi += b[i as usize] * w.sin();
        }
        // b × a の共役。大きさで割って、向きだけにする
        let mut re = br * ar + bi * ai;
        let mut im = bi * ar - br * ai;
        let len = re.hypot(im);
        if len > 1e-9 {
            re /= len;
            im /= len;
        }
        for i in 0..n {
            let w = 2.0 * std::f64::consts::PI * k as f64 * i as f64 / n as f64;
            peak[i as usize] += re * w.cos() - im * w.sin();
        }
    }
    let mut best: i32 = 0;
    for i in 1..n {
        if peak[i as usize] > peak[best as usize] {
            best = i;
        }
    }
    best
}
```

```csharp
static int PhaseCorrelation(List<double> a, int move)
{
    int n = a.Count;
    List<double> b = Enumerable.Repeat(0.0, n).ToList();
    List<double> peak = Enumerable.Repeat(0.0, n).ToList();
    // b は、a を move だけずらして、明るさを 2 倍にした物
    for (int i = 0; i < n; i++)
    {
        b[(i + move) % n] = 2 * a[i];
    }
    for (int k = 0; k < n; k++)
    {
        double ar = 0.0;
        double ai = 0.0;
        double br = 0.0;
        double bi = 0.0;
        for (int i = 0; i < n; i++)
        {
            double w = -2 * Math.PI * k * i / n;
            ar += a[i] * Math.Cos(w);
            ai += a[i] * Math.Sin(w);
            br += b[i] * Math.Cos(w);
            bi += b[i] * Math.Sin(w);
        }
        // b × a の共役。大きさで割って、向きだけにする
        double re = br * ar + bi * ai;
        double im = bi * ar - br * ai;
        double len = Math.Sqrt(re * re + im * im);
        if (len > 1e-9)
        {
            re /= len;
            im /= len;
        }
        for (int i = 0; i < n; i++)
        {
            double w = 2 * Math.PI * k * i / n;
            peak[i] += re * Math.Cos(w) - im * Math.Sin(w);
        }
    }
    int best = 0;
    for (int i = 1; i < n; i++)
    {
        if (peak[i] > peak[best])
        {
            best = i;
        }
    }
    return best;
}
```
