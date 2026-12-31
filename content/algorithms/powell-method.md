---
name: パウエル法
category: 最適化・確率的手法
subcategory: 局所探索
complexity: "1 回が 変数の数 × 直線探索"
summary: 微分を使わず、直線の上の探索だけで谷を下り、進む向きも学んでいく。
---

## 概要

測定の結果のように、式が分からず微分できない関数もある。軸の向きに順番に下ると、斜めの谷で細かく折れ曲がる。1 周で進んだ全体の向きを新しい向きに加えると、谷に沿ってまっすぐ進めるようになる。1964 年の方法。

## 仕組み

1. いまの向きの組で、1 本ずつ直線の上の最小へ動く
2. 1 周の始まりから終わりへの向きを、新しい向きにする
3. 新しい向きの上でも最小へ動き、古い向きと入れ替えてくり返す

## 特性・トレードオフ

- **長所**: 微分がいらない。2 次の谷なら、変数の数だけ周れば着く
- **弱点**: 変数が多いと、直線の探索の回数が増える

## 実装例

`powell([-4,-2],3)` の結果は `[1,2]`(図と同じ入力)。

```python
import math

def value(x: float, y: float) -> float:
    return (x - 1) * (x - 1) + 2 * (y - 2) * (y - 2) + 2 * (x - 1) * (y - 2)


# 直線の上では 2 次式なので、3 点の値から頂点が分かる
def line_min(x: float, y: float, dx: float, dy: float) -> float:
    a = value(x - dx, y - dy)
    b = value(x, y)
    c = value(x + dx, y + dy)
    return 0 if a - 2 * b + c == 0 else (a - c) / (2 * (a - 2 * b + c))


def powell(start: list[int], rounds: int) -> list[float]:
    x = start[0] + 0.0
    y = start[1] + 0.0
    dir = [[1.0, 0.0], [0.0, 1.0]]
    for k in range(rounds):
        x0 = x
        y0 = y
        for i in range(2):
            dx = dir[i][0]
            dy = dir[i][1]
            t = line_min(x, y, dx, dy)
            x += t * dx
            y += t * dy
        ux = x - x0
        uy = y - y0
        len_ = math.sqrt(ux * ux + uy * uy)
        if len_ < 1e-6:
            break
        dir[0] = dir[1]
        dir[1] = [ux / len_, uy / len_]
        go = line_min(x, y, ux / len_, uy / len_)
        x += go * (ux / len_)
        y += go * (uy / len_)
    return [x, y]
```

```typescript
function value(x: number, y: number): number {
  return (x - 1) * (x - 1) + 2 * (y - 2) * (y - 2) + 2 * (x - 1) * (y - 2);
}

// 直線の上では 2 次式なので、3 点の値から頂点が分かる
function lineMin(x: number, y: number, dx: number, dy: number): number {
  const a = value(x - dx, y - dy);
  const b = value(x, y);
  const c = value(x + dx, y + dy);
  return a - 2 * b + c === 0 ? 0 : (a - c) / (2 * (a - 2 * b + c));
}

function powell(start: number[], rounds: number): number[] {
  let x = start[0] + 0.0;
  let y = start[1] + 0.0;
  const dir: number[][] = [[1.0, 0.0], [0.0, 1.0]];
  for (let k = 0; k < rounds; k++) {
    const x0 = x;
    const y0 = y;
    for (let i = 0; i < 2; i++) {
      const dx = dir[i][0];
      const dy = dir[i][1];
      const t = lineMin(x, y, dx, dy);
      x += t * dx;
      y += t * dy;
    }
    const ux = x - x0;
    const uy = y - y0;
    const len = Math.sqrt(ux * ux + uy * uy);
    if (len < 1e-6) {
      break;
    }
    dir[0] = dir[1];
    dir[1] = [ux / len, uy / len];
    const go = lineMin(x, y, ux / len, uy / len);
    x += go * (ux / len);
    y += go * (uy / len);
  }
  return [x, y];
}
```

```cpp
#include <cmath>
#include <vector>

double value(double x, double y) {
    return (x - 1) * (x - 1) + 2 * (y - 2) * (y - 2) + 2 * (x - 1) * (y - 2);
}

// 直線の上では 2 次式なので、3 点の値から頂点が分かる
double lineMin(double x, double y, double dx, double dy) {
    double a = value(x - dx, y - dy);
    double b = value(x, y);
    double c = value(x + dx, y + dy);
    return a - 2 * b + c == 0 ? 0.0 : (a - c) / (2 * (a - 2 * b + c));
}

std::vector<double> powell(const std::vector<int>& start, int rounds) {
    double x = start[0] + 0.0;
    double y = start[1] + 0.0;
    std::vector<std::vector<double>> dir = {std::vector<double>{1.0, 0.0}, std::vector<double>{0.0, 1.0}};
    for (int k = 0; k < rounds; k++) {
        double x0 = x;
        double y0_ = y;
        for (int i = 0; i < 2; i++) {
            double dx = dir[i][0];
            double dy = dir[i][1];
            double t = lineMin(x, y, dx, dy);
            x += t * dx;
            y += t * dy;
        }
        double ux = x - x0;
        double uy = y - y0_;
        double len = std::sqrt(ux * ux + uy * uy);
        if (len < 1e-6) {
            break;
        }
        dir[0] = dir[1];
        dir[1] = std::vector<double>{ux / len, uy / len};
        double go = lineMin(x, y, ux / len, uy / len);
        x += go * (ux / len);
        y += go * (uy / len);
    }
    return std::vector<double>{x, y};
}
```

```rust
fn value(x: f64, y: f64) -> f64 {
    (x - 1.0) * (x - 1.0) + 2.0 * (y - 2.0) * (y - 2.0) + 2.0 * (x - 1.0) * (y - 2.0)
}

// 直線の上では 2 次式なので、3 点の値から頂点が分かる
fn line_min(x: f64, y: f64, dx: f64, dy: f64) -> f64 {
    let a = value(x - dx, y - dy);
    let b = value(x, y);
    let c = value(x + dx, y + dy);
    if a - 2.0 * b + c == 0.0 { 0.0 } else { (a - c) / (2.0 * (a - 2.0 * b + c)) }
}

fn powell(start: &[i32], rounds: i32) -> Vec<f64> {
    let mut x = start[0] as f64 + 0.0;
    let mut y = start[1] as f64 + 0.0;
    let mut dir: Vec<Vec<f64>> = vec![vec![1.0, 0.0], vec![0.0, 1.0]];
    for k in 0..rounds {
        let x0 = x;
        let y0 = y;
        for i in 0..2 {
            let dx = dir[i as usize][0];
            let dy = dir[i as usize][1];
            let t = line_min(x, y, dx, dy);
            x += t * dx;
            y += t * dy;
        }
        let ux = x - x0;
        let uy = y - y0;
        let len = (ux * ux + uy * uy).sqrt();
        if len < 1e-6 {
            break;
        }
        dir[0] = dir[1].clone();
        dir[1] = vec![ux / len, uy / len];
        let go = line_min(x, y, ux / len, uy / len);
        x += go * (ux / len);
        y += go * (uy / len);
    }
    vec![x, y]
}
```

```csharp
static double Value(double x, double y)
{
    return (x - 1) * (x - 1) + 2 * (y - 2) * (y - 2) + 2 * (x - 1) * (y - 2);
}

// 直線の上では 2 次式なので、3 点の値から頂点が分かる
static double LineMin(double x, double y, double dx, double dy)
{
    double a = Value(x - dx, y - dy);
    double b = Value(x, y);
    double c = Value(x + dx, y + dy);
    return a - 2 * b + c == 0 ? 0.0 : (a - c) / (2 * (a - 2 * b + c));
}

static List<double> Powell(List<int> start, int rounds)
{
    double x = start[0] + 0.0;
    double y = start[1] + 0.0;
    var dir = new List<List<double>> { new List<double> { 1.0, 0.0 }, new List<double> { 0.0, 1.0 } };
    for (int k = 0; k < rounds; k++)
    {
        double x0 = x;
        double y0 = y;
        for (int i = 0; i < 2; i++)
        {
            double dx = dir[i][0];
            double dy = dir[i][1];
            double t = LineMin(x, y, dx, dy);
            x += t * dx;
            y += t * dy;
        }
        double ux = x - x0;
        double uy = y - y0;
        double len = Math.Sqrt(ux * ux + uy * uy);
        if (len < 1e-6)
        {
            break;
        }
        dir[0] = dir[1];
        dir[1] = new List<double> { ux / len, uy / len };
        double go = LineMin(x, y, ux / len, uy / len);
        x += go * (ux / len);
        y += go * (uy / len);
    }
    return new List<double> { x, y };
}
```
