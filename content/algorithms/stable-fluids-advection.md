---
name: さかのぼって運ぶ流れ(ステイブルフルイド)
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: "1 歩が O(マスの数)"
summary: マスごとに「この場所の煙は、少し前にどこにいたか」をさかのぼって読み取り、どんなに大きな歩幅でも壊れない流れを作る。
---

## 概要

煙を前へ運ぶふつうの計算は、歩幅を大きくすると値が暴れて爆発してしまう。1999 年、スタムは、マスの中心から流れを逆にたどり、元の場所の値を混ぜて読む方法を示した。混ぜた値は元の最大を超えないので、必ず安定する。ゲームや映像で、その場で計算する煙や炎が当たり前になった。

## 仕組み

1. マスの中心から、流れを歩幅の分だけ逆にたどる
2. 着いた所の、まわりのマスの値を混ぜて読む
3. それを新しい値にする
4. 全部のマスで行い、くり返す

## 特性・トレードオフ

- **代わりに失う物**: 混ぜるたびに、細かい渦や形がぼやける

## 実装例

`advect(11,24,0.5)` の結果は `[[0.0049,0.0043,0.0034,0.0027,0.0019,0.0009,0.0004,0.0002,0.0001,0,0],[0.011,0.01,0.0094,0.0091,0.0071,0.0036,0.0015,0.0005,0.0001,0,0],[0.0228,0.0227…`(図と同じ入力)。

```python
import math

def advect(n: int, steps: int, dt: float) -> list[list[float]]:
    d = [[0.0] * n for _ in range(n)]
    mid = (n - 1) / 2
    for r in range(1, 4):
        for c in range(4, 7):
            d[r][c] = 1
    for t in range(steps + 1):
        next_ = [[0.0] * n for _ in range(n)]
        for r in range(n):
            for c in range(n):
                # 渦の流れ: 中心のまわりを回る
                u = -(r - mid) * 0.35
                v = (c - mid) * 0.35
                x = max(0, min(n - 1.001, c - u * dt))
                y = max(0, min(n - 1.001, r - v * dt))
                x0 = math.floor(x)
                y0 = math.floor(y)
                a = x - x0
                b = y - y0
                next_[r][c] = (1 - b) * ((1 - a) * d[y0][x0] + a * d[y0][x0 + 1]) + b * ((1 - a) * d[y0 + 1][x0] + a * d[y0 + 1][x0 + 1])
        d = next_
    return d
```

```typescript
function advect(n: number, steps: number, dt: number): number[][] {
  let d = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  const mid = (n - 1) / 2;
  for (let r = 1; r < 4; r++) {
    for (let c = 4; c < 7; c++) {
      d[r][c] = 1;
    }
  }
  for (let t = 0; t <= steps; t++) {
    const next = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        // 渦の流れ: 中心のまわりを回る
        const u = -(r - mid) * 0.35;
        const v = (c - mid) * 0.35;
        const x = Math.max(0, Math.min(n - 1.001, c - u * dt));
        const y = Math.max(0, Math.min(n - 1.001, r - v * dt));
        const x0 = Math.floor(x);
        const y0 = Math.floor(y);
        const a = x - x0;
        const b = y - y0;
        next[r][c] = (1 - b) * ((1 - a) * d[y0][x0] + a * d[y0][x0 + 1]) + b * ((1 - a) * d[y0 + 1][x0] + a * d[y0 + 1][x0 + 1]);
      }
    }
    d = next;
  }
  return d;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> advect(int n, int steps, double dt) {
    std::vector<std::vector<double>> d(n, std::vector<double>(n, 0.0));
    double mid = (n - 1) / 2.0;
    for (int r = 1; r < 4; r++) {
        for (int c = 4; c < 7; c++) {
            d[r][c] = 1.0;
        }
    }
    for (int t = 0; t <= steps; t++) {
        std::vector<std::vector<double>> next(n, std::vector<double>(n, 0.0));
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                // 渦の流れ: 中心のまわりを回る
                double u = -(r - mid) * 0.35;
                double v = (c - mid) * 0.35;
                double x = std::max<double>(0.0, std::min(n - 1.001, c - u * dt));
                double y = std::max<double>(0.0, std::min(n - 1.001, r - v * dt));
                int x0 = (int)std::floor(x);
                int y0_ = (int)std::floor(y);
                double a = x - x0;
                double b = y - y0_;
                next[r][c] = (1 - b) * ((1 - a) * d[y0_][x0] + a * d[y0_][x0 + 1]) + b * ((1 - a) * d[y0_ + 1][x0] + a * d[y0_ + 1][x0 + 1]);
            }
        }
        d = next;
    }
    return d;
}
```

```rust
fn advect(n: i32, steps: i32, dt: f64) -> Vec<Vec<f64>> {
    let mut d = vec![vec![0.0_f64; n as usize]; n as usize];
    let mid = (n - 1) as f64 / 2.0;
    for r in 1..4 {
        for c in 4..7 {
            d[r as usize][c as usize] = 1.0;
        }
    }
    for t in 0..=steps {
        let mut next = vec![vec![0.0_f64; n as usize]; n as usize];
        for r in 0..n {
            for c in 0..n {
                // 渦の流れ: 中心のまわりを回る
                let u = -(r as f64 - mid) * 0.35;
                let v = (c as f64 - mid) * 0.35;
                let x = 0.0_f64.max((n as f64 - 1.001).min(c as f64 - u * dt));
                let y = 0.0_f64.max((n as f64 - 1.001).min(r as f64 - v * dt));
                let x0 = x.floor() as i32;
                let y0 = y.floor() as i32;
                let a = x - x0 as f64;
                let b = y - y0 as f64;
                next[r as usize][c as usize] = (1.0 - b) * ((1.0 - a) * d[y0 as usize][x0 as usize] + a * d[y0 as usize][(x0 + 1) as usize]) + b * ((1.0 - a) * d[(y0 + 1) as usize][x0 as usize] + a * d[(y0 + 1) as usize][(x0 + 1) as usize]);
            }
        }
        d = next.clone();
    }
    d
}
```

```csharp
static List<List<double>> Advect(int n, int steps, double dt)
{
    List<List<double>> d = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    double mid = (n - 1) / 2.0;
    for (int r = 1; r < 4; r++)
    {
        for (int c = 4; c < 7; c++)
        {
            d[r][c] = 1.0;
        }
    }
    for (int t = 0; t <= steps; t++)
    {
        List<List<double>> next = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
        for (int r = 0; r < n; r++)
        {
            for (int c = 0; c < n; c++)
            {
                // 渦の流れ: 中心のまわりを回る
                double u = -(r - mid) * 0.35;
                double v = (c - mid) * 0.35;
                double x = Math.Max(0.0, Math.Min(n - 1.001, c - u * dt));
                double y = Math.Max(0.0, Math.Min(n - 1.001, r - v * dt));
                int x0 = (int)Math.Floor(x);
                int y0 = (int)Math.Floor(y);
                double a = x - x0;
                double b = y - y0;
                next[r][c] = (1 - b) * ((1 - a) * d[y0][x0] + a * d[y0][x0 + 1]) + b * ((1 - a) * d[y0 + 1][x0] + a * d[y0 + 1][x0 + 1]);
            }
        }
        d = next;
    }
    return d;
}
```
