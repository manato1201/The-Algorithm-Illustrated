---
name: 背面カリング
category: CG・3Dレンダリング
subcategory: 可視性・最適化
complexity: "1 面が O(1)"
summary: 面の向きと見る向きの内積で、裏を向いた面を見分けて捨て、描く三角形をおよそ半分にする。
---

## 概要

箱を見るとき、6 面のうち見えるのは多くて 3 面だけ。閉じた形なら、裏を向いた面は必ず表の面に隠れている。頂点の並びが時計回りか反時計回りかを調べるだけで分かるので、描く前に半分ほど捨てられる。1960 年代の線画の時代から使われる、いちばん安い節約。

## 仕組み

1. 面の頂点から、外向きの向き n を求める
2. 目から面への矢印 v との内積を計算する
3. n・v が 0 以上なら裏向き。描かない

## 特性・トレードオフ

- **効果**: 閉じた形なら、描く面はおよそ半分
- **注意**: 葉や布のように、裏も見える物には使わない

## 実装例

`cull(10,[8.5,6])` の結果は `[1,1,0,0,0,0,0,0,0,1]`(図と同じ入力)。

```python
import math

def cull(n: int, eye: list[float]) -> list[int]:
    out: list[int] = []
    p: list[list[float]] = []
    for i in range(n):
        p.append([4 + 2.6 * math.cos(2 * math.pi * i / n), 4 + 2.6 * math.sin(2 * math.pi * i / n)])
    for i in range(n):
        a = p[i]
        b = p[(i + 1) % n]
        # 反時計回りの辺の、外向きの向き
        nx = b[1] - a[1]
        ny = a[0] - b[0]
        mx = (a[0] + b[0]) / 2
        my = (a[1] + b[1]) / 2
        dot = nx * (mx - eye[0]) + ny * (my - eye[1])
        out.append(1 if dot < 0 else 0)
    return out
```

```typescript
function cull(n: number, eye: number[]): number[] {
  const out: number[] = [];
  const p: number[][] = [];
  for (let i = 0; i < n; i++) {
    p.push([4 + 2.6 * Math.cos(2 * Math.PI * i / n), 4 + 2.6 * Math.sin(2 * Math.PI * i / n)]);
  }
  for (let i = 0; i < n; i++) {
    const a = p[i];
    const b = p[(i + 1) % n];
    // 反時計回りの辺の、外向きの向き
    const nx = b[1] - a[1];
    const ny = a[0] - b[0];
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const dot = nx * (mx - eye[0]) + ny * (my - eye[1]);
    out.push(dot < 0 ? 1 : 0);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<int> cull(int n, const std::vector<double>& eye) {
    std::vector<int> out;
    std::vector<std::vector<double>> p;
    for (int i = 0; i < n; i++) {
        p.push_back(std::vector<double>{4 + 2.6 * std::cos(2 * std::numbers::pi * i / n), 4 + 2.6 * std::sin(2 * std::numbers::pi * i / n)});
    }
    for (int i = 0; i < n; i++) {
        std::vector<double> a = p[i];
        std::vector<double> b = p[(i + 1) % n];
        // 反時計回りの辺の、外向きの向き
        double nx = b[1] - a[1];
        double ny = a[0] - b[0];
        double mx = (a[0] + b[0]) / 2;
        double my = (a[1] + b[1]) / 2;
        double dot = nx * (mx - eye[0]) + ny * (my - eye[1]);
        out.push_back(dot < 0 ? 1 : 0);
    }
    return out;
}
```

```rust
fn cull(n: i32, eye: &[f64]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut p: Vec<Vec<f64>> = vec![];
    for i in 0..n {
        p.push(vec![4.0 + 2.6 * (2.0 * std::f64::consts::PI * i as f64 / n as f64).cos(), 4.0 + 2.6 * (2.0 * std::f64::consts::PI * i as f64 / n as f64).sin()]);
    }
    for i in 0..n {
        let a = p[i as usize].clone();
        let b = p[((i + 1) % n) as usize].clone();
        // 反時計回りの辺の、外向きの向き
        let nx = b[1] - a[1];
        let ny = a[0] - b[0];
        let mx = (a[0] + b[0]) / 2.0;
        let my = (a[1] + b[1]) / 2.0;
        let dot = nx * (mx - eye[0]) + ny * (my - eye[1]);
        out.push(if dot < 0.0 { 1 } else { 0 });
    }
    out
}
```

```csharp
static List<int> Cull(int n, List<double> eye)
{
    var @out = new List<int>();
    var p = new List<List<double>>();
    for (int i = 0; i < n; i++)
    {
        p.Add(new List<double> { 4 + 2.6 * Math.Cos(2 * Math.PI * i / n), 4 + 2.6 * Math.Sin(2 * Math.PI * i / n) });
    }
    for (int i = 0; i < n; i++)
    {
        List<double> a = p[i];
        List<double> b = p[(i + 1) % n];
        // 反時計回りの辺の、外向きの向き
        double nx = b[1] - a[1];
        double ny = a[0] - b[0];
        double mx = (a[0] + b[0]) / 2;
        double my = (a[1] + b[1]) / 2;
        double dot = nx * (mx - eye[0]) + ny * (my - eye[1]);
        @out.Add(dot < 0 ? 1 : 0);
    }
    return @out;
}
```
