---
name: ミュラー法
category: 数値計算
subcategory: 求根アルゴリズム
complexity: "1 回が O(1)"
summary: "3 点を通る放物線を描き、それが軸を横切る場所へ進む。"
---

## 概要

割線法は 2 点を直線で結ぶが、曲線には曲がり具合がある。3 点を通る放物線を使えば、もっとよく寄り添える。放物線の根は 2 次方程式の公式で求まり、複素数の根へも自然に進めるので、多項式の根を求めるのによく使われた(1956 年)。

## 仕組み

1. いまの 3 点を通る放物線を求める
2. 放物線の根のうち、近い方へ進む
3. いちばん古い点を捨てて、くり返す

## 特性・トレードオフ

- **速さ**: 正しい桁が 1 回で約 1.84 倍
- **長所**: 微分がいらず、複素数の根も見つかる

## 実装例

`muller([0.5,1.5,3])` の結果は `0.7892`(図と同じ入力)。

```python
import math

def muller(start: list[float]) -> float:
    a = start[0]
    b = start[1]
    c = start[2]
    for t in range(12):
        fa = a * a * a - 4 * a * a + 2
        fb = b * b * b - 4 * b * b + 2
        fc = c * c * c - 4 * c * c + 2
        d1 = (fb - fa) / (b - a)
        d2 = (fc - fb) / (c - b)
        p = (d2 - d1) / (c - a)
        q = d2 + (c - b) * p
        root = math.sqrt(max(0, q * q - 4 * p * fc))
        base = q + root if abs(q + root) > abs(q - root) else q - root
        next_ = c - 2 * fc / base
        a = b
        b = c
        c = next_
        if abs(c - b) < 1e-10:
            break
    return c
```

```typescript
function muller(start: number[]): number {
  let a = start[0];
  let b = start[1];
  let c = start[2];
  for (let t = 0; t < 12; t++) {
    const fa = a * a * a - 4 * a * a + 2;
    const fb = b * b * b - 4 * b * b + 2;
    const fc = c * c * c - 4 * c * c + 2;
    const d1 = (fb - fa) / (b - a);
    const d2 = (fc - fb) / (c - b);
    const p = (d2 - d1) / (c - a);
    const q = d2 + (c - b) * p;
    const root = Math.sqrt(Math.max(0, q * q - 4 * p * fc));
    const base = Math.abs(q + root) > Math.abs(q - root) ? q + root : q - root;
    const next = c - 2 * fc / base;
    a = b;
    b = c;
    c = next;
    if (Math.abs(c - b) < 1e-10) {
      break;
    }
  }
  return c;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

double muller(const std::vector<double>& start) {
    double a = start[0];
    double b = start[1];
    double c = start[2];
    for (int t = 0; t < 12; t++) {
        double fa = a * a * a - 4 * a * a + 2;
        double fb = b * b * b - 4 * b * b + 2;
        double fc = c * c * c - 4 * c * c + 2;
        double d1 = (fb - fa) / (b - a);
        double d2 = (fc - fb) / (c - b);
        double p = (d2 - d1) / (c - a);
        double q = d2 + (c - b) * p;
        double root = std::sqrt(std::max<double>(0.0, q * q - 4 * p * fc));
        double base = std::abs(q + root) > std::abs(q - root) ? q + root : q - root;
        double next = c - 2 * fc / base;
        a = b;
        b = c;
        c = next;
        if (std::abs(c - b) < 1e-10) {
            break;
        }
    }
    return c;
}
```

```rust
fn muller(start: &[f64]) -> f64 {
    let mut a = start[0];
    let mut b = start[1];
    let mut c = start[2];
    for t in 0..12 {
        let fa = a * a * a - 4.0 * a * a + 2.0;
        let fb = b * b * b - 4.0 * b * b + 2.0;
        let fc = c * c * c - 4.0 * c * c + 2.0;
        let d1 = (fb - fa) / (b - a);
        let d2 = (fc - fb) / (c - b);
        let p = (d2 - d1) / (c - a);
        let q = d2 + (c - b) * p;
        let root = 0.0_f64.max(q * q - 4.0 * p * fc).sqrt();
        let base = if (q + root).abs() > (q - root).abs() { q + root } else { q - root };
        let next = c - 2.0 * fc / base;
        a = b;
        b = c;
        c = next;
        if (c - b).abs() < 1e-10 {
            break;
        }
    }
    c
}
```

```csharp
static double Muller(List<double> start)
{
    double a = start[0];
    double b = start[1];
    double c = start[2];
    for (int t = 0; t < 12; t++)
    {
        double fa = a * a * a - 4 * a * a + 2;
        double fb = b * b * b - 4 * b * b + 2;
        double fc = c * c * c - 4 * c * c + 2;
        double d1 = (fb - fa) / (b - a);
        double d2 = (fc - fb) / (c - b);
        double p = (d2 - d1) / (c - a);
        double q = d2 + (c - b) * p;
        double root = Math.Sqrt(Math.Max(0.0, q * q - 4 * p * fc));
        double @base = Math.Abs(q + root) > Math.Abs(q - root) ? q + root : q - root;
        double next = c - 2 * fc / @base;
        a = b;
        b = c;
        c = next;
        if (Math.Abs(c - b) < 1e-10)
        {
            break;
        }
    }
    return c;
}
```
