---
name: ロトカ・ヴォルテラの方程式
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(歩数)
summary: ウサギとキツネの数が、追いかけ合うように増えたり減ったりする様子を計算する。
---

## 概要

第一次大戦で漁が減った間に、アドリア海では食べる側の魚の割合が増えた。ヴォルテラは 1926 年、食べる・食べられるの関係だけの簡単な式から、数が波のようにくり返すことを示した。ロトカも、ほぼ同じころに同じ式を見つけている。

## 仕組み

1. ウサギは増えようとし、キツネに出会うと減る
2. キツネはウサギを食べると増え、放っておくと減る
3. 4 次のルンゲ・クッタ法で、少しずつ進める

## 特性・トレードオフ

- **形**: ひと回りすると、もとの数に戻る
- **意外な結果**: 両方を同じ割合で捕ると、食べられる側の平均が増える

## 実装例

`lotkaVolterra([3,1],0.12,70)` の結果は `[2.7531,0.9568]`(図と同じ入力)。

```python
def rate(x: float, y: float) -> list[float]:
    return [x - 0.5 * x * y, 0.3 * x * y - 0.6 * y]


def lotka_volterra(start: list[int], h: float, steps: int) -> list[float]:
    x = start[0] + 0.0
    y = start[1] + 0.0
    for t in range(1, steps + 1):
        a = rate(x, y)
        b = rate(x + h * a[0] / 2, y + h * a[1] / 2)
        c = rate(x + h * b[0] / 2, y + h * b[1] / 2)
        d = rate(x + h * c[0], y + h * c[1])
        x += h * (a[0] + 2 * b[0] + 2 * c[0] + d[0]) / 6
        y += h * (a[1] + 2 * b[1] + 2 * c[1] + d[1]) / 6
    return [x, y]
```

```typescript
function rate(x: number, y: number): number[] {
  return [x - 0.5 * x * y, 0.3 * x * y - 0.6 * y];
}

function lotkaVolterra(start: number[], h: number, steps: number): number[] {
  let x = start[0] + 0.0;
  let y = start[1] + 0.0;
  for (let t = 1; t <= steps; t++) {
    const a = rate(x, y);
    const b = rate(x + h * a[0] / 2, y + h * a[1] / 2);
    const c = rate(x + h * b[0] / 2, y + h * b[1] / 2);
    const d = rate(x + h * c[0], y + h * c[1]);
    x += h * (a[0] + 2 * b[0] + 2 * c[0] + d[0]) / 6;
    y += h * (a[1] + 2 * b[1] + 2 * c[1] + d[1]) / 6;
  }
  return [x, y];
}
```

```cpp
#include <vector>

std::vector<double> rate(double x, double y) {
    return std::vector<double>{x - 0.5 * x * y, 0.3 * x * y - 0.6 * y};
}

std::vector<double> lotkaVolterra(const std::vector<int>& start, double h, int steps) {
    double x = start[0] + 0.0;
    double y = start[1] + 0.0;
    for (int t = 1; t <= steps; t++) {
        std::vector<double> a = rate(x, y);
        std::vector<double> b = rate(x + h * a[0] / 2, y + h * a[1] / 2);
        std::vector<double> c = rate(x + h * b[0] / 2, y + h * b[1] / 2);
        std::vector<double> d = rate(x + h * c[0], y + h * c[1]);
        x += h * (a[0] + 2 * b[0] + 2 * c[0] + d[0]) / 6;
        y += h * (a[1] + 2 * b[1] + 2 * c[1] + d[1]) / 6;
    }
    return std::vector<double>{x, y};
}
```

```rust
fn rate(x: f64, y: f64) -> Vec<f64> {
    vec![x - 0.5 * x * y, 0.3 * x * y - 0.6 * y]
}

fn lotka_volterra(start: &[i32], h: f64, steps: i32) -> Vec<f64> {
    let mut x = start[0] as f64 + 0.0;
    let mut y = start[1] as f64 + 0.0;
    for t in 1..=steps {
        let a = rate(x, y);
        let b = rate(x + h * a[0] / 2.0, y + h * a[1] / 2.0);
        let c = rate(x + h * b[0] / 2.0, y + h * b[1] / 2.0);
        let d = rate(x + h * c[0], y + h * c[1]);
        x += h * (a[0] + 2.0 * b[0] + 2.0 * c[0] + d[0]) / 6.0;
        y += h * (a[1] + 2.0 * b[1] + 2.0 * c[1] + d[1]) / 6.0;
    }
    vec![x, y]
}
```

```csharp
static List<double> Rate(double x, double y)
{
    return new List<double> { x - 0.5 * x * y, 0.3 * x * y - 0.6 * y };
}

static List<double> LotkaVolterra(List<int> start, double h, int steps)
{
    double x = start[0] + 0.0;
    double y = start[1] + 0.0;
    for (int t = 1; t <= steps; t++)
    {
        List<double> a = Rate(x, y);
        List<double> b = Rate(x + h * a[0] / 2, y + h * a[1] / 2);
        List<double> c = Rate(x + h * b[0] / 2, y + h * b[1] / 2);
        List<double> d = Rate(x + h * c[0], y + h * c[1]);
        x += h * (a[0] + 2 * b[0] + 2 * c[0] + d[0]) / 6;
        y += h * (a[1] + 2 * b[1] + 2 * c[1] + d[1]) / 6;
    }
    return new List<double> { x, y };
}
```
