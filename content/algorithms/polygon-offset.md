---
name: 多角形を太らせる(オフセット)
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(頂点の数)
summary: 全部の辺を同じ幅だけ外へ動かし、となりどうしの線の交点を結んで、ひと回り大きな形を作る。
---

## 概要

削る機械の刃には太さがあるので、作りたい形の線の上をそのまま通ると、刃の半分だけ余分に削ってしまう。1970 年代から、線を刃の半径だけずらす計算が必要になった。頂点をただ外へ動かすのでは辺の幅がそろわないので、辺を動かしてから交点を取る。

## 仕組み

1. 辺ごとに、外向きの長さ 1 の向きを出す
2. となりの 2 つの向きの和から、角の動かす向きを作る
3. 長さを 幅 ÷ (1 + 向きどうしの内積) にすると、幅がそろう
4. 頂点を動かして結ぶ

## 特性・トレードオフ

- **とがった角**: 先が長く伸びすぎるので、切り落とすか丸める
- **へこんだ所**: 幅が大きいと線が重なり、後始末が要る

## 実装例

`offset([[2,2],[7,1.6],[7.6,5],[5,3.8],[3,6]],0.7)` の結果は `[[1.1205,1.3681],[7.5787,0.8515],[8.522,6.1965],[5.1727,4.6507],[2.6381,7.4387]]`(図と同じ入力)。

```python
import math

def offset(pts: list[list[float]], wide: float) -> list[list[float]]:
    n = len(pts)
    nx: list[float] = []
    ny: list[float] = []
    out: list[list[float]] = []
    for i in range(n):
        a = pts[i]
        b = pts[(i + 1) % n]
        l = math.hypot(b[0] - a[0], b[1] - a[1])
        nx.append((b[1] - a[1]) / l)
        ny.append(-(b[0] - a[0]) / l)
    for i in range(n):
        p = (i + n - 1) % n
        dot = nx[p] * nx[i] + ny[p] * ny[i]
        k = wide / (1 + dot)
        out.append([pts[i][0] + (nx[p] + nx[i]) * k, pts[i][1] + (ny[p] + ny[i]) * k])
    return out
```

```typescript
function offset(pts: number[][], wide: number): number[][] {
  const n = pts.length;
  const nx: number[] = [];
  const ny: number[] = [];
  const out: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    nx.push((b[1] - a[1]) / l);
    ny.push(-(b[0] - a[0]) / l);
  }
  for (let i = 0; i < n; i++) {
    const p = (i + n - 1) % n;
    const dot = nx[p] * nx[i] + ny[p] * ny[i];
    const k = wide / (1 + dot);
    out.push([pts[i][0] + (nx[p] + nx[i]) * k, pts[i][1] + (ny[p] + ny[i]) * k]);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> offset(const std::vector<std::vector<double>>& pts, double wide) {
    int n = (int)pts.size();
    std::vector<double> nx;
    std::vector<double> ny;
    std::vector<std::vector<double>> out;
    for (int i = 0; i < n; i++) {
        std::vector<double> a = pts[i];
        std::vector<double> b = pts[(i + 1) % n];
        double l = std::hypot(b[0] - a[0], b[1] - a[1]);
        nx.push_back((b[1] - a[1]) / l);
        ny.push_back(-(b[0] - a[0]) / l);
    }
    for (int i = 0; i < n; i++) {
        int p = (i + n - 1) % n;
        double dot = nx[p] * nx[i] + ny[p] * ny[i];
        double k = wide / (1 + dot);
        out.push_back(std::vector<double>{pts[i][0] + (nx[p] + nx[i]) * k, pts[i][1] + (ny[p] + ny[i]) * k});
    }
    return out;
}
```

```rust
fn offset(pts: &[Vec<f64>], wide: f64) -> Vec<Vec<f64>> {
    let n = pts.len() as i32;
    let mut nx: Vec<f64> = vec![];
    let mut ny: Vec<f64> = vec![];
    let mut out: Vec<Vec<f64>> = vec![];
    for i in 0..n {
        let a = pts[i as usize].clone();
        let b = pts[((i + 1) % n) as usize].clone();
        let l = (b[0] - a[0]).hypot(b[1] - a[1]);
        nx.push((b[1] - a[1]) / l);
        ny.push(-(b[0] - a[0]) / l);
    }
    for i in 0..n {
        let p = (i + n - 1) % n;
        let dot = nx[p as usize] * nx[i as usize] + ny[p as usize] * ny[i as usize];
        let k = wide / (1.0 + dot);
        out.push(vec![pts[i as usize][0] + (nx[p as usize] + nx[i as usize]) * k, pts[i as usize][1] + (ny[p as usize] + ny[i as usize]) * k]);
    }
    out
}
```

```csharp
static List<List<double>> Offset(List<List<double>> pts, double wide)
{
    int n = pts.Count;
    var nx = new List<double>();
    var ny = new List<double>();
    var @out = new List<List<double>>();
    for (int i = 0; i < n; i++)
    {
        List<double> a = pts[i];
        List<double> b = pts[(i + 1) % n];
        double l = Math.Sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]));
        nx.Add((b[1] - a[1]) / l);
        ny.Add(-(b[0] - a[0]) / l);
    }
    for (int i = 0; i < n; i++)
    {
        int p = (i + n - 1) % n;
        double dot = nx[p] * nx[i] + ny[p] * ny[i];
        double k = wide / (1 + dot);
        @out.Add(new List<double> { pts[i][0] + (nx[p] + nx[i]) * k, pts[i][1] + (ny[p] + ny[i]) * k });
    }
    return @out;
}
```
