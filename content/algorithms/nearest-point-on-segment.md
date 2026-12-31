---
name: 線分にいちばん近い点
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(1)
summary: 点から線分へ下ろした足を、かけ算だけで求め、線分の外に出たら端で止める。
---

## 概要

当たり判定で、カプセルの形や壁との距離を出すとき、毎回使う計算。三角関数で角度を出す必要はなく、「線の向きに、どれだけ進んだ所か」を 0〜1 の数で表せばよい。0 より小さければ始点、1 より大きければ終点に直すだけで、場合分けが消える。

## 仕組み

1. 始点から点への向きと、線分の向きの内積を取る
2. 線分の長さの 2 乗で割って t とする
3. t を 0〜1 の間に収める
4. 始点 + t × 線分 が、いちばん近い点

## 特性・トレードオフ

- **使い道**: カプセルの当たり判定、折れ線への吸い付き
- **注意**: 長さ 0 の線分では、割り算ができない

## 実装例

`closest([[2,2],[7,5]],[[3,5],[5.4,2],[1,4],[8.4,4],[6,6.4],[0.8,0.8]])` の結果は `[[4.0588,3.2353],[4.5,3.5],[2.1471,2.0882],[7,5],[6.8824,4.9294],[2,2]]`(図と同じ入力)。

```python
def closest(line: list[list[float]], ask: list[list[float]]) -> list[list[float]]:
    a = line[0]
    dx = line[1][0] - a[0]
    dy = line[1][1] - a[1]
    out: list[list[float]] = []
    for p in ask:
        raw = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
        t = max(0, min(1, raw))
        out.append([a[0] + t * dx, a[1] + t * dy])
    return out
```

```typescript
function closest(line: number[][], ask: number[][]): number[][] {
  const a = line[0];
  const dx = line[1][0] - a[0];
  const dy = line[1][1] - a[1];
  const out: number[][] = [];
  for (const p of ask) {
    const raw = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
    const t = Math.max(0, Math.min(1, raw));
    out.push([a[0] + t * dx, a[1] + t * dy]);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<double>> closest(const std::vector<std::vector<double>>& line, const std::vector<std::vector<double>>& ask) {
    std::vector<double> a = line[0];
    double dx = line[1][0] - a[0];
    double dy = line[1][1] - a[1];
    std::vector<std::vector<double>> out;
    for (const std::vector<double>& p : ask) {
        double raw = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
        double t = std::max<double>(0.0, std::min<double>(1.0, raw));
        out.push_back(std::vector<double>{a[0] + t * dx, a[1] + t * dy});
    }
    return out;
}
```

```rust
fn closest(line: &[Vec<f64>], ask: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let a = line[0].clone();
    let dx = line[1][0] - a[0];
    let dy = line[1][1] - a[1];
    let mut out: Vec<Vec<f64>> = vec![];
    for p in ask {
        let raw = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
        let t = 0.0_f64.max(1.0_f64.min(raw));
        out.push(vec![a[0] + t * dx, a[1] + t * dy]);
    }
    out
}
```

```csharp
static List<List<double>> Closest(List<List<double>> line, List<List<double>> ask)
{
    List<double> a = line[0];
    double dx = line[1][0] - a[0];
    double dy = line[1][1] - a[1];
    var @out = new List<List<double>>();
    foreach (List<double> p in ask)
    {
        double raw = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
        double t = Math.Max(0.0, Math.Min(1.0, raw));
        @out.Add(new List<double> { a[0] + t * dx, a[1] + t * dy });
    }
    return @out;
}
```
