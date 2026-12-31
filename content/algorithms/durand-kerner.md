---
name: デュラン・カーナー法
category: 数値計算
subcategory: 求根アルゴリズム
complexity: "1 回が O(n²)"
summary: 多項式のすべての根(複素数も)を、互いに反発させながら同時に求める。
---

## 概要

根を 1 つ見つけるたびに多項式を割っていくと、誤差がたまる。初めから根の数だけ点を置き、「ほかの点が正しい根だと思って自分を直す」のを全員で同時にくり返すと、それぞれが別の根に落ち着く。ワイエルシュトラスが 1891 年に示した。

## 仕組み

1. 根の数だけ、複素平面に点を置く
2. 各点の値を「ほかの点との差の積」で割り、その分だけ動かす
3. 全部の点が止まるまでくり返す

## 特性・トレードオフ

- **計算量**: 1 回が O(n²)
- **長所**: 複素数の根も全部求まる。並列に計算できる

## 実装例

`durandKerner([1,0,0,-1],12)` の結果は `[[1,0],[-0.5,0.866],[-0.5,-0.866]]`(図と同じ入力)。

```python
import math

def durand_kerner(c: list[int], rounds: int) -> list[list[float]]:
    # c は次数の高い順。先頭は 1
    n = len(c) - 1
    z: list[list[float]] = []
    for k in range(n):
        z.append([1.2 * math.cos(k * 1.9 + 0.4), 1.2 * math.sin(k * 1.9 + 0.4)])
    for t in range(rounds):
        moved = 0.0
        for k in range(n):
            a = 1.0
            b = 0.0
            p = 1.0
            q = 0.0
            for i in range(1, n + 1):
                u = a * z[k][0] - b * z[k][1] + c[i]
                b = a * z[k][1] + b * z[k][0]
                a = u
            for j in range(n):
                if j == k:
                    continue
                x = z[k][0] - z[j][0]
                y = z[k][1] - z[j][1]
                u = p * x - q * y
                q = p * y + q * x
                p = u
            d = p * p + q * q
            dx = (a * p + b * q) / d
            dy = (b * p - a * q) / d
            z[k] = [z[k][0] - dx, z[k][1] - dy]
            moved = max(moved, abs(dx) + abs(dy))
        if moved < 1e-9:
            break
    return z
```

```typescript
function durandKerner(c: number[], rounds: number): number[][] {
  // c は次数の高い順。先頭は 1
  const n = c.length - 1;
  const z: number[][] = [];
  for (let k = 0; k < n; k++) {
    z.push([1.2 * Math.cos(k * 1.9 + 0.4), 1.2 * Math.sin(k * 1.9 + 0.4)]);
  }
  for (let t = 0; t < rounds; t++) {
    let moved = 0.0;
    for (let k = 0; k < n; k++) {
      let a = 1.0;
      let b = 0.0;
      let p = 1.0;
      let q = 0.0;
      for (let i = 1; i <= n; i++) {
        const u = a * z[k][0] - b * z[k][1] + c[i];
        b = a * z[k][1] + b * z[k][0];
        a = u;
      }
      for (let j = 0; j < n; j++) {
        if (j === k) {
          continue;
        }
        const x = z[k][0] - z[j][0];
        const y = z[k][1] - z[j][1];
        const u = p * x - q * y;
        q = p * y + q * x;
        p = u;
      }
      const d = p * p + q * q;
      const dx = (a * p + b * q) / d;
      const dy = (b * p - a * q) / d;
      z[k] = [z[k][0] - dx, z[k][1] - dy];
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
    }
    if (moved < 1e-9) {
      break;
    }
  }
  return z;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> durandKerner(const std::vector<int>& c, int rounds) {
    // c は次数の高い順。先頭は 1
    int n = (int)c.size() - 1;
    std::vector<std::vector<double>> z;
    for (int k = 0; k < n; k++) {
        z.push_back(std::vector<double>{1.2 * std::cos(k * 1.9 + 0.4), 1.2 * std::sin(k * 1.9 + 0.4)});
    }
    for (int t = 0; t < rounds; t++) {
        double moved = 0.0;
        for (int k = 0; k < n; k++) {
            double a = 1.0;
            double b = 0.0;
            double p = 1.0;
            double q = 0.0;
            for (int i = 1; i <= n; i++) {
                double u = a * z[k][0] - b * z[k][1] + c[i];
                b = a * z[k][1] + b * z[k][0];
                a = u;
            }
            for (int j = 0; j < n; j++) {
                if (j == k) {
                    continue;
                }
                double x = z[k][0] - z[j][0];
                double y = z[k][1] - z[j][1];
                double u = p * x - q * y;
                q = p * y + q * x;
                p = u;
            }
            double d = p * p + q * q;
            double dx = (a * p + b * q) / d;
            double dy = (b * p - a * q) / d;
            z[k] = std::vector<double>{z[k][0] - dx, z[k][1] - dy};
            moved = std::max(moved, std::abs(dx) + std::abs(dy));
        }
        if (moved < 1e-9) {
            break;
        }
    }
    return z;
}
```

```rust
fn durand_kerner(c: &[i32], rounds: i32) -> Vec<Vec<f64>> {
    // c は次数の高い順。先頭は 1
    let n = c.len() as i32 - 1;
    let mut z: Vec<Vec<f64>> = vec![];
    for k in 0..n {
        z.push(vec![1.2 * (k as f64 * 1.9 + 0.4).cos(), 1.2 * (k as f64 * 1.9 + 0.4).sin()]);
    }
    for t in 0..rounds {
        let mut moved: f64 = 0.0;
        for k in 0..n {
            let mut a: f64 = 1.0;
            let mut b: f64 = 0.0;
            let mut p: f64 = 1.0;
            let mut q: f64 = 0.0;
            for i in 1..=n {
                let u = a * z[k as usize][0] - b * z[k as usize][1] + c[i as usize] as f64;
                b = a * z[k as usize][1] + b * z[k as usize][0];
                a = u;
            }
            for j in 0..n {
                if j == k {
                    continue;
                }
                let x = z[k as usize][0] - z[j as usize][0];
                let y = z[k as usize][1] - z[j as usize][1];
                let u = p * x - q * y;
                q = p * y + q * x;
                p = u;
            }
            let d = p * p + q * q;
            let dx = (a * p + b * q) / d;
            let dy = (b * p - a * q) / d;
            z[k as usize] = vec![z[k as usize][0] - dx, z[k as usize][1] - dy];
            moved = moved.max(dx.abs() + dy.abs());
        }
        if moved < 1e-9 {
            break;
        }
    }
    z
}
```

```csharp
static List<List<double>> DurandKerner(List<int> c, int rounds)
{
    // c は次数の高い順。先頭は 1
    int n = c.Count - 1;
    var z = new List<List<double>>();
    for (int k = 0; k < n; k++)
    {
        z.Add(new List<double> { 1.2 * Math.Cos(k * 1.9 + 0.4), 1.2 * Math.Sin(k * 1.9 + 0.4) });
    }
    for (int t = 0; t < rounds; t++)
    {
        double moved = 0.0;
        for (int k = 0; k < n; k++)
        {
            double a = 1.0;
            double b = 0.0;
            double p = 1.0;
            double q = 0.0;
            for (int i = 1; i <= n; i++)
            {
                double u = a * z[k][0] - b * z[k][1] + c[i];
                b = a * z[k][1] + b * z[k][0];
                a = u;
            }
            for (int j = 0; j < n; j++)
            {
                if (j == k)
                {
                    continue;
                }
                double x = z[k][0] - z[j][0];
                double y = z[k][1] - z[j][1];
                double u = p * x - q * y;
                q = p * y + q * x;
                p = u;
            }
            double d = p * p + q * q;
            double dx = (a * p + b * q) / d;
            double dy = (b * p - a * q) / d;
            z[k] = new List<double> { z[k][0] - dx, z[k][1] - dy };
            moved = Math.Max(moved, Math.Abs(dx) + Math.Abs(dy));
        }
        if (moved < 1e-9)
        {
            break;
        }
    }
    return z;
}
```
