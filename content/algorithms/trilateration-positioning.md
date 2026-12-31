---
name: 三辺測位
category: 制御・ロボティクス
subcategory: 状態推定
complexity: O(基地局の数)
summary: 場所の分かっている 3 つの点からの距離を使い、円の交わる所として自分の位置を求める。
---

## 概要

電波の届く時間を測れば、基地局までの距離が分かる。1 つなら円の上、2 つなら 2 か所、3 つあれば 1 か所に決まる。船の航法で使われたこの考えは、衛星を使う GPS になった。円の式どうしを引くと 2 乗が消え、ただの連立方程式で解けるのが面白い。

## 仕組み

1. それぞれの基地局からの距離を測る
2. 1 つ目の円の式を引いて、2 乗の項を消す
3. 残った 2 つの直線の式を解く

## 特性・トレードオフ

- **実際には**: 4 つ以上から測り、ずれが最も小さい所を選ぶ
- **GPS では**: 時計のずれも未知数なので、衛星が 4 つ要る

## 実装例

`trilaterate([[0,0],[8,0],[2,7]],[3,2])` の結果は `[3,2]`(図と同じ入力)。

```python
import math

def trilaterate(base: list[list[int]], truth: list[int]) -> list[float]:
    r: list[float] = []
    for b in base:
        r.append(math.hypot(b[0] - truth[0], b[1] - truth[1]))
    m: list[list[float]] = []
    for i in range(1, 3):
        m.append([2.0 * (base[i][0] - base[0][0]), 2.0 * (base[i][1] - base[0][1]), r[0] * r[0] - r[i] * r[i] + base[i][0] * base[i][0] + base[i][1] * base[i][1] - base[0][0] * base[0][0] - base[0][1] * base[0][1]])
    det = m[0][0] * m[1][1] - m[0][1] * m[1][0]
    x = (m[0][2] * m[1][1] - m[0][1] * m[1][2]) / det
    y = (m[0][0] * m[1][2] - m[0][2] * m[1][0]) / det
    return [x, y]
```

```typescript
function trilaterate(base: number[][], truth: number[]): number[] {
  const r: number[] = [];
  for (const b of base) {
    r.push(Math.hypot(b[0] - truth[0], b[1] - truth[1]));
  }
  const m: number[][] = [];
  for (let i = 1; i < 3; i++) {
    m.push([2.0 * (base[i][0] - base[0][0]), 2.0 * (base[i][1] - base[0][1]), r[0] * r[0] - r[i] * r[i] + base[i][0] * base[i][0] + base[i][1] * base[i][1] - base[0][0] * base[0][0] - base[0][1] * base[0][1]]);
  }
  const det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const x = (m[0][2] * m[1][1] - m[0][1] * m[1][2]) / det;
  const y = (m[0][0] * m[1][2] - m[0][2] * m[1][0]) / det;
  return [x, y];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> trilaterate(const std::vector<std::vector<int>>& base, const std::vector<int>& truth) {
    std::vector<double> r;
    for (const std::vector<int>& b : base) {
        r.push_back(std::hypot(b[0] - truth[0], b[1] - truth[1]));
    }
    std::vector<std::vector<double>> m;
    for (int i = 1; i < 3; i++) {
        m.push_back(std::vector<double>{2.0 * (base[i][0] - base[0][0]), 2.0 * (base[i][1] - base[0][1]), r[0] * r[0] - r[i] * r[i] + base[i][0] * base[i][0] + base[i][1] * base[i][1] - base[0][0] * base[0][0] - base[0][1] * base[0][1]});
    }
    double det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
    double x = (m[0][2] * m[1][1] - m[0][1] * m[1][2]) / det;
    double y = (m[0][0] * m[1][2] - m[0][2] * m[1][0]) / det;
    return std::vector<double>{x, y};
}
```

```rust
fn trilaterate(base: &[Vec<i32>], truth: &[i32]) -> Vec<f64> {
    let mut r: Vec<f64> = vec![];
    for b in base {
        r.push(((b[0] - truth[0]) as f64).hypot((b[1] - truth[1]) as f64));
    }
    let mut m: Vec<Vec<f64>> = vec![];
    for i in 1..3 {
        m.push(vec![2.0 * (base[i as usize][0] - base[0][0]) as f64, 2.0 * (base[i as usize][1] - base[0][1]) as f64, r[0] * r[0] - r[i as usize] * r[i as usize] + (base[i as usize][0] * base[i as usize][0]) as f64 + (base[i as usize][1] * base[i as usize][1]) as f64 - (base[0][0] * base[0][0]) as f64 - (base[0][1] * base[0][1]) as f64]);
    }
    let det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
    let x = (m[0][2] * m[1][1] - m[0][1] * m[1][2]) / det;
    let y = (m[0][0] * m[1][2] - m[0][2] * m[1][0]) / det;
    vec![x, y]
}
```

```csharp
static List<double> Trilaterate(List<List<int>> @base, List<int> truth)
{
    var r = new List<double>();
    foreach (List<int> b in @base)
    {
        r.Add(Math.Sqrt((b[0] - truth[0]) * (b[0] - truth[0]) + (b[1] - truth[1]) * (b[1] - truth[1])));
    }
    var m = new List<List<double>>();
    for (int i = 1; i < 3; i++)
    {
        m.Add(new List<double> { 2.0 * (@base[i][0] - @base[0][0]), 2.0 * (@base[i][1] - @base[0][1]), r[0] * r[0] - r[i] * r[i] + @base[i][0] * @base[i][0] + @base[i][1] * @base[i][1] - @base[0][0] * @base[0][0] - @base[0][1] * @base[0][1] });
    }
    double det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
    double x = (m[0][2] * m[1][1] - m[0][1] * m[1][2]) / det;
    double y = (m[0][0] * m[1][2] - m[0][2] * m[1][0]) / det;
    return new List<double> { x, y };
}
```
