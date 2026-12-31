---
name: 動的輪郭モデル(スネーク)
category: コンピュータビジョン
subcategory: セグメンテーション・追跡
complexity: "1 回が O(点の数)"
summary: 輪ゴムのように縮もうとする輪を画像に置き、物の輪郭で止まらせて形を取る。
---

## 概要

輪郭検出の結果はとぎれとぎれで、1 つの形にならないことが多い。1987 年、カスたちは「なめらかでいたい」という力と「輪郭に引き寄せられる」力の両方を持つ曲線を置く方法を考えた。動く様子から、蛇(スネーク)と呼ばれる。

## 仕組み

1. 物のまわりに、点をつないだ輪を置く
2. 各点を、近くの場所のうち「なめらかさ・縮み・輪郭の強さ」の合計が最もよい所へ動かす
3. 動かなくなるまでくり返す

## 特性・トレードオフ

- **長所**: 途切れた輪郭も、なめらかにつながる
- **弱点**: 初めの置き方で結果が変わる。深いくぼみには入りにくい

## 実装例

`snake(16,40)` の結果は `[[3,0],[2.7933,1.0461],[1.9926,2.2426],[1.0461,2.7933],[0,3],[-1.0461,2.7933],[-2.2426,1.9926],[-2.7933,1.0461],[-3,0],[-2.7933,-1.0461],[-1.9926,-2.2…`(図と同じ入力)。

```python
import math

def snake(n: int, rounds: int) -> list[list[float]]:
    out: list[list[float]] = []
    for i in range(n):
        out.append([6 * math.cos(2 * math.pi * i / n), 6 * math.sin(2 * math.pi * i / n)])
    for t in range(rounds):
        moved = 0
        for i in range(n):
            a = out[(i + n - 1) % n]
            b = out[(i + 1) % n]
            best = out[i]
            low = 1e18
            for k in range(9):
                x = out[i][0] + (k // 3 - 1) * 0.25
                y = out[i][1] + (k % 3 - 1) * 0.25
                # 縮もうとする力(となりとの距離)と、なめらかさ
                mx = (a[0] + b[0]) / 2 - x
                my = (a[1] + b[1]) / 2 - y
                gap = (a[0] - x) * (a[0] - x) + (a[1] - y) * (a[1] - y) + (b[0] - x) * (b[0] - x) + (b[1] - y) * (b[1] - y)
                r = math.sqrt(x * x + y * y) - 3
                # 半径 3 の円が物の輪郭。近いほど強く引き寄せる
                e = 0.3 * gap + 0.5 * (mx * mx + my * my) - 6 * math.exp(-r * r * 6)
                if e < low - 1e-9 or k == 4 and e < low + 1e-9:
                    low = e
                    best = [x, y]
            if abs(best[0] - out[i][0]) + abs(best[1] - out[i][1]) > 0.01:
                moved += 1
            out[i] = best
        if moved == 0:
            break
    return out
```

```typescript
function snake(n: number, rounds: number): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < n; i++) {
    out.push([6 * Math.cos(2 * Math.PI * i / n), 6 * Math.sin(2 * Math.PI * i / n)]);
  }
  for (let t = 0; t < rounds; t++) {
    let moved = 0;
    for (let i = 0; i < n; i++) {
      const a = out[(i + n - 1) % n];
      const b = out[(i + 1) % n];
      let best = out[i];
      let low = 1e18;
      for (let k = 0; k < 9; k++) {
        const x = out[i][0] + (Math.floor(k / 3) - 1) * 0.25;
        const y = out[i][1] + (k % 3 - 1) * 0.25;
        // 縮もうとする力(となりとの距離)と、なめらかさ
        const mx = (a[0] + b[0]) / 2 - x;
        const my = (a[1] + b[1]) / 2 - y;
        const gap = (a[0] - x) * (a[0] - x) + (a[1] - y) * (a[1] - y) + (b[0] - x) * (b[0] - x) + (b[1] - y) * (b[1] - y);
        const r = Math.sqrt(x * x + y * y) - 3;
        // 半径 3 の円が物の輪郭。近いほど強く引き寄せる
        const e = 0.3 * gap + 0.5 * (mx * mx + my * my) - 6 * Math.exp(-r * r * 6);
        if (e < low - 1e-9 || k === 4 && e < low + 1e-9) {
          low = e;
          best = [x, y];
        }
      }
      if (Math.abs(best[0] - out[i][0]) + Math.abs(best[1] - out[i][1]) > 0.01) {
        moved++;
      }
      out[i] = best;
    }
    if (moved === 0) {
      break;
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<std::vector<double>> snake(int n, int rounds) {
    std::vector<std::vector<double>> out;
    for (int i = 0; i < n; i++) {
        out.push_back(std::vector<double>{6 * std::cos(2 * std::numbers::pi * i / n), 6 * std::sin(2 * std::numbers::pi * i / n)});
    }
    for (int t = 0; t < rounds; t++) {
        int moved = 0;
        for (int i = 0; i < n; i++) {
            std::vector<double> a = out[(i + n - 1) % n];
            std::vector<double> b = out[(i + 1) % n];
            std::vector<double> best = out[i];
            double low = 1e18;
            for (int k = 0; k < 9; k++) {
                double x = out[i][0] + (k / 3 - 1) * 0.25;
                double y = out[i][1] + (k % 3 - 1) * 0.25;
                // 縮もうとする力(となりとの距離)と、なめらかさ
                double mx = (a[0] + b[0]) / 2 - x;
                double my = (a[1] + b[1]) / 2 - y;
                double gap = (a[0] - x) * (a[0] - x) + (a[1] - y) * (a[1] - y) + (b[0] - x) * (b[0] - x) + (b[1] - y) * (b[1] - y);
                double r = std::sqrt(x * x + y * y) - 3;
                // 半径 3 の円が物の輪郭。近いほど強く引き寄せる
                double e = 0.3 * gap + 0.5 * (mx * mx + my * my) - 6 * std::exp(-r * r * 6);
                if (e < low - 1e-9 || k == 4 && e < low + 1e-9) {
                    low = e;
                    best = std::vector<double>{x, y};
                }
            }
            if (std::abs(best[0] - out[i][0]) + std::abs(best[1] - out[i][1]) > 0.01) {
                moved++;
            }
            out[i] = best;
        }
        if (moved == 0) {
            break;
        }
    }
    return out;
}
```

```rust
fn snake(n: i32, rounds: i32) -> Vec<Vec<f64>> {
    let mut out: Vec<Vec<f64>> = vec![];
    for i in 0..n {
        out.push(vec![6.0 * (2.0 * std::f64::consts::PI * i as f64 / n as f64).cos(), 6.0 * (2.0 * std::f64::consts::PI * i as f64 / n as f64).sin()]);
    }
    for t in 0..rounds {
        let mut moved: i32 = 0;
        for i in 0..n {
            let a = out[((i + n - 1) % n) as usize].clone();
            let b = out[((i + 1) % n) as usize].clone();
            let mut best = out[i as usize].clone();
            let mut low: f64 = 1e18;
            for k in 0..9 {
                let x = out[i as usize][0] + (k / 3 - 1) as f64 * 0.25;
                let y = out[i as usize][1] + (k % 3 - 1) as f64 * 0.25;
                // 縮もうとする力(となりとの距離)と、なめらかさ
                let mx = (a[0] + b[0]) / 2.0 - x;
                let my = (a[1] + b[1]) / 2.0 - y;
                let gap = (a[0] - x) * (a[0] - x) + (a[1] - y) * (a[1] - y) + (b[0] - x) * (b[0] - x) + (b[1] - y) * (b[1] - y);
                let r = (x * x + y * y).sqrt() - 3.0;
                // 半径 3 の円が物の輪郭。近いほど強く引き寄せる
                let e = 0.3 * gap + 0.5 * (mx * mx + my * my) - 6.0 * (-r * r * 6.0).exp();
                if e < low - 1e-9 || k == 4 && e < low + 1e-9 {
                    low = e;
                    best = vec![x, y];
                }
            }
            if (best[0] - out[i as usize][0]).abs() + (best[1] - out[i as usize][1]).abs() > 0.01 {
                moved += 1;
            }
            out[i as usize] = best.clone();
        }
        if moved == 0 {
            break;
        }
    }
    out
}
```

```csharp
static List<List<double>> Snake(int n, int rounds)
{
    var @out = new List<List<double>>();
    for (int i = 0; i < n; i++)
    {
        @out.Add(new List<double> { 6 * Math.Cos(2 * Math.PI * i / n), 6 * Math.Sin(2 * Math.PI * i / n) });
    }
    for (int t = 0; t < rounds; t++)
    {
        int moved = 0;
        for (int i = 0; i < n; i++)
        {
            List<double> a = @out[(i + n - 1) % n];
            List<double> b = @out[(i + 1) % n];
            List<double> best = @out[i];
            double low = 1e18;
            for (int k = 0; k < 9; k++)
            {
                double x = @out[i][0] + (k / 3 - 1) * 0.25;
                double y = @out[i][1] + (k % 3 - 1) * 0.25;
                // 縮もうとする力(となりとの距離)と、なめらかさ
                double mx = (a[0] + b[0]) / 2 - x;
                double my = (a[1] + b[1]) / 2 - y;
                double gap = (a[0] - x) * (a[0] - x) + (a[1] - y) * (a[1] - y) + (b[0] - x) * (b[0] - x) + (b[1] - y) * (b[1] - y);
                double r = Math.Sqrt(x * x + y * y) - 3;
                // 半径 3 の円が物の輪郭。近いほど強く引き寄せる
                double e = 0.3 * gap + 0.5 * (mx * mx + my * my) - 6 * Math.Exp(-r * r * 6);
                if (e < low - 1e-9 || k == 4 && e < low + 1e-9)
                {
                    low = e;
                    best = new List<double> { x, y };
                }
            }
            if (Math.Abs(best[0] - @out[i][0]) + Math.Abs(best[1] - @out[i][1]) > 0.01)
            {
                moved++;
            }
            @out[i] = best;
        }
        if (moved == 0)
        {
            break;
        }
    }
    return @out;
}
```
