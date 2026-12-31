---
name: シルエット係数
category: 機械学習
subcategory: 教師なし学習
complexity: O(n²)
summary: 組分けのよさを「自分の組への近さ」と「となりの組への遠さ」から採点する。
---

## 概要

教師なし学習には正解がないので、組分けがよいのか、組の数はいくつがよいのかが分からない。1987 年にルセーウが、データごとに「自分の組の仲間までの平均の距離」と「いちばん近い別の組までの平均の距離」を比べる点数を考えた。

## 仕組み

1. a: 自分の組の仲間までの平均の距離
2. b: ほかの組のうち、いちばん近い組までの平均の距離
3. (b − a) ÷ max(a, b) が点数。1 に近いほどよく分かれている

## 特性・トレードオフ

- **読み方**: 0 くらいなら境目、負なら別の組の方が近い
- **組の数の決め方**: 平均の点が最も高い k を選ぶ

## 実装例

`silhouette([[1,1],[2,1],[1,2],[8,8],[9,8],[8,9],[6,6]],[0,0,0,1,1,1,0])` の結果は `[0.7089,0.6972,0.6972,0.8717,0.8585,0.8585,-0.4949]`(図と同じ入力)。

```python
import math

def silhouette(p: list[list[int]], group: list[int]) -> list[float]:
    out: list[float] = []
    for i in range(len(p)):
        total = [0.0, 0.0]
        count = [0, 0]
        for j in range(len(p)):
            if i == j:
                continue
            total[group[j]] += math.sqrt((p[i][0] - p[j][0]) * (p[i][0] - p[j][0]) + (p[i][1] - p[j][1]) * (p[i][1] - p[j][1]))
            count[group[j]] += 1
        a = total[group[i]] / count[group[i]]
        b = total[1 - group[i]] / count[1 - group[i]]
        out.append((b - a) / max(a, b))
    return out
```

```typescript
function silhouette(p: number[][], group: number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < p.length; i++) {
    const total: number[] = [0.0, 0.0];
    const count = [0, 0];
    for (let j = 0; j < p.length; j++) {
      if (i === j) {
        continue;
      }
      total[group[j]] += Math.sqrt((p[i][0] - p[j][0]) * (p[i][0] - p[j][0]) + (p[i][1] - p[j][1]) * (p[i][1] - p[j][1]));
      count[group[j]]++;
    }
    const a = total[group[i]] / count[group[i]];
    const b = total[1 - group[i]] / count[1 - group[i]];
    out.push((b - a) / Math.max(a, b));
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> silhouette(const std::vector<std::vector<int>>& p, const std::vector<int>& group) {
    std::vector<double> out;
    for (int i = 0; i < (int)p.size(); i++) {
        std::vector<double> total = {0.0, 0.0};
        std::vector<int> count = {0, 0};
        for (int j = 0; j < (int)p.size(); j++) {
            if (i == j) {
                continue;
            }
            total[group[j]] += std::sqrt((p[i][0] - p[j][0]) * (p[i][0] - p[j][0]) + (p[i][1] - p[j][1]) * (p[i][1] - p[j][1]));
            count[group[j]]++;
        }
        double a = total[group[i]] / count[group[i]];
        double b = total[1 - group[i]] / count[1 - group[i]];
        out.push_back((b - a) / std::max(a, b));
    }
    return out;
}
```

```rust
fn silhouette(p: &[Vec<i32>], group: &[i32]) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for i in 0..p.len() as i32 {
        let mut total = vec![0.0, 0.0];
        let mut count = vec![0, 0];
        for j in 0..p.len() as i32 {
            if i == j {
                continue;
            }
            total[group[j as usize] as usize] += (((p[i as usize][0] - p[j as usize][0]) * (p[i as usize][0] - p[j as usize][0]) + (p[i as usize][1] - p[j as usize][1]) * (p[i as usize][1] - p[j as usize][1])) as f64).sqrt();
            count[group[j as usize] as usize] += 1;
        }
        let a = total[group[i as usize] as usize] / count[group[i as usize] as usize] as f64;
        let b = total[(1 - group[i as usize]) as usize] / count[(1 - group[i as usize]) as usize] as f64;
        out.push((b - a) / a.max(b));
    }
    out
}
```

```csharp
static List<double> Silhouette(List<List<int>> p, List<int> group)
{
    var @out = new List<double>();
    for (int i = 0; i < p.Count; i++)
    {
        var total = new List<double> { 0.0, 0.0 };
        var count = new List<int> { 0, 0 };
        for (int j = 0; j < p.Count; j++)
        {
            if (i == j)
            {
                continue;
            }
            total[group[j]] += Math.Sqrt((p[i][0] - p[j][0]) * (p[i][0] - p[j][0]) + (p[i][1] - p[j][1]) * (p[i][1] - p[j][1]));
            count[group[j]]++;
        }
        double a = total[group[i]] / count[group[i]];
        double b = total[1 - group[i]] / count[1 - group[i]];
        @out.Add((b - a) / Math.Max(a, b));
    }
    return @out;
}
```
