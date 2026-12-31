---
name: カブシュ法(重ね合わせ)
category: バイオインフォマティクス
subcategory: 構造予測
complexity: O(点の数)
summary: "2 つの形を、重心を合わせてから最もよく重なる角度に回し、形の違いを距離で測る。"
---

## 概要

予想したたんぱく質の形が、本物とどれだけ似ているかを測りたい。向きが違うだけでは「違う形」とは言えないので、まず最もよく重なるように動かす。1976 年、カブシュは、その回し方が行列の計算 1 回で決まることを示した。

## 仕組み

1. 両方の重心を、原点に移す
2. 対応する点の、掛け算の合計から最もよい角度を求める
3. 回してから、点どうしの距離の 2 乗平均の平方根(RMSD)を計算する

## 特性・トレードオフ

- **計算量**: 点の数に比例
- **3 次元では**: 3×3 の行列の特異値分解を使う

## 実装例

`kabsch([[0,0],[2,0],[3,2],[2,4],[0,4]],0.9,6)` の結果は `0.0964`(図と同じ入力)。

```python
import math

def kabsch(shape: list[list[int]], turn: float, frames: int) -> float:
    n = len(shape)
    a: list[list[float]] = []
    b: list[list[float]] = []
    ax = 0.0
    ay = 0.0
    for p in shape:
        ax += p[0] / n
        ay += p[1] / n
    for i in range(n):
        x = shape[i][0] - ax
        y = shape[i][1] - ay
        a.append([x, y])
        # 回して、少しだけゆがめた形を「予想」とする
        b.append([x * math.cos(turn) - y * math.sin(turn) + i % 2 * 0.2 - 0.08, x * math.sin(turn) + y * math.cos(turn)])
    s = 0.0
    c = 0.0
    for i in range(n):
        c += b[i][0] * a[i][0] + b[i][1] * a[i][1]
        s += b[i][0] * a[i][1] - b[i][1] * a[i][0]
    w = math.atan2(s, c)
    e = 0.0
    for i in range(n):
        x = b[i][0] * math.cos(w) - b[i][1] * math.sin(w)
        y = b[i][0] * math.sin(w) + b[i][1] * math.cos(w)
        e += (x - a[i][0]) * (x - a[i][0]) + (y - a[i][1]) * (y - a[i][1])
    return math.sqrt(e / n)
```

```typescript
function kabsch(shape: number[][], turn: number, frames: number): number {
  const n = shape.length;
  const a: number[][] = [];
  const b: number[][] = [];
  let ax = 0.0;
  let ay = 0.0;
  for (const p of shape) {
    ax += p[0] / n;
    ay += p[1] / n;
  }
  for (let i = 0; i < n; i++) {
    const x = shape[i][0] - ax;
    const y = shape[i][1] - ay;
    a.push([x, y]);
    // 回して、少しだけゆがめた形を「予想」とする
    b.push([x * Math.cos(turn) - y * Math.sin(turn) + i % 2 * 0.2 - 0.08, x * Math.sin(turn) + y * Math.cos(turn)]);
  }
  let s = 0.0;
  let c = 0.0;
  for (let i = 0; i < n; i++) {
    c += b[i][0] * a[i][0] + b[i][1] * a[i][1];
    s += b[i][0] * a[i][1] - b[i][1] * a[i][0];
  }
  const w = Math.atan2(s, c);
  let e = 0.0;
  for (let i = 0; i < n; i++) {
    const x = b[i][0] * Math.cos(w) - b[i][1] * Math.sin(w);
    const y = b[i][0] * Math.sin(w) + b[i][1] * Math.cos(w);
    e += (x - a[i][0]) * (x - a[i][0]) + (y - a[i][1]) * (y - a[i][1]);
  }
  return Math.sqrt(e / n);
}
```

```cpp
#include <cmath>
#include <vector>

double kabsch(const std::vector<std::vector<int>>& shape, double turn, int frames) {
    int n = (int)shape.size();
    std::vector<std::vector<double>> a;
    std::vector<std::vector<double>> b;
    double ax = 0.0;
    double ay = 0.0;
    for (const std::vector<int>& p : shape) {
        ax += (double)p[0] / n;
        ay += (double)p[1] / n;
    }
    for (int i = 0; i < n; i++) {
        double x = shape[i][0] - ax;
        double y = shape[i][1] - ay;
        a.push_back(std::vector<double>{x, y});
        // 回して、少しだけゆがめた形を「予想」とする
        b.push_back(std::vector<double>{x * std::cos(turn) - y * std::sin(turn) + i % 2 * 0.2 - 0.08, x * std::sin(turn) + y * std::cos(turn)});
    }
    double s = 0.0;
    double c = 0.0;
    for (int i = 0; i < n; i++) {
        c += b[i][0] * a[i][0] + b[i][1] * a[i][1];
        s += b[i][0] * a[i][1] - b[i][1] * a[i][0];
    }
    double w = std::atan2(s, c);
    double e = 0.0;
    for (int i = 0; i < n; i++) {
        double x = b[i][0] * std::cos(w) - b[i][1] * std::sin(w);
        double y = b[i][0] * std::sin(w) + b[i][1] * std::cos(w);
        e += (x - a[i][0]) * (x - a[i][0]) + (y - a[i][1]) * (y - a[i][1]);
    }
    return std::sqrt(e / n);
}
```

```rust
fn kabsch(shape: &[Vec<i32>], turn: f64, frames: i32) -> f64 {
    let n = shape.len() as i32;
    let mut a: Vec<Vec<f64>> = vec![];
    let mut b: Vec<Vec<f64>> = vec![];
    let mut ax: f64 = 0.0;
    let mut ay: f64 = 0.0;
    for p in shape {
        ax += p[0] as f64 / n as f64;
        ay += p[1] as f64 / n as f64;
    }
    for i in 0..n {
        let x = shape[i as usize][0] as f64 - ax;
        let y = shape[i as usize][1] as f64 - ay;
        a.push(vec![x, y]);
        // 回して、少しだけゆがめた形を「予想」とする
        b.push(vec![x * turn.cos() - y * turn.sin() + (i % 2) as f64 * 0.2 - 0.08, x * turn.sin() + y * turn.cos()]);
    }
    let mut s: f64 = 0.0;
    let mut c: f64 = 0.0;
    for i in 0..n {
        c += b[i as usize][0] * a[i as usize][0] + b[i as usize][1] * a[i as usize][1];
        s += b[i as usize][0] * a[i as usize][1] - b[i as usize][1] * a[i as usize][0];
    }
    let w = s.atan2(c);
    let mut e: f64 = 0.0;
    for i in 0..n {
        let x = b[i as usize][0] * w.cos() - b[i as usize][1] * w.sin();
        let y = b[i as usize][0] * w.sin() + b[i as usize][1] * w.cos();
        e += (x - a[i as usize][0]) * (x - a[i as usize][0]) + (y - a[i as usize][1]) * (y - a[i as usize][1]);
    }
    (e / n as f64).sqrt()
}
```

```csharp
static double Kabsch(List<List<int>> shape, double turn, int frames)
{
    int n = shape.Count;
    var a = new List<List<double>>();
    var b = new List<List<double>>();
    double ax = 0.0;
    double ay = 0.0;
    foreach (List<int> p in shape)
    {
        ax += (double)p[0] / n;
        ay += (double)p[1] / n;
    }
    for (int i = 0; i < n; i++)
    {
        double x = shape[i][0] - ax;
        double y = shape[i][1] - ay;
        a.Add(new List<double> { x, y });
        // 回して、少しだけゆがめた形を「予想」とする
        b.Add(new List<double> { x * Math.Cos(turn) - y * Math.Sin(turn) + i % 2 * 0.2 - 0.08, x * Math.Sin(turn) + y * Math.Cos(turn) });
    }
    double s = 0.0;
    double c = 0.0;
    for (int i = 0; i < n; i++)
    {
        c += b[i][0] * a[i][0] + b[i][1] * a[i][1];
        s += b[i][0] * a[i][1] - b[i][1] * a[i][0];
    }
    double w = Math.Atan2(s, c);
    double e = 0.0;
    for (int i = 0; i < n; i++)
    {
        double x = b[i][0] * Math.Cos(w) - b[i][1] * Math.Sin(w);
        double y = b[i][0] * Math.Sin(w) + b[i][1] * Math.Cos(w);
        e += (x - a[i][0]) * (x - a[i][0]) + (y - a[i][1]) * (y - a[i][1]);
    }
    return Math.Sqrt(e / n);
}
```
