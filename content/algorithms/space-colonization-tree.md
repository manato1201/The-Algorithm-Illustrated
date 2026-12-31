---
name: 空間コロニー形成法
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: "1 歩が O(葉の点 × 枝の点)"
summary: 葉の生える場所に点をまき、近い枝がそちらへ少しずつ伸びて、すき間なく広がる木の形を作る。
---

## 概要

枝分かれの規則を書く方法では、木どうしがぶつかったり、すき間に合わせたりするのが難しい。2007 年、ルニオンたちは、葉の静脈の研究をもとに「空いた場所を取り合って伸びる」方法を示した。木の形の規則を書かなくても、空いた空間の形に合った自然な枝ぶりになる。

## 仕組み

1. ほしい形の中に、目標の点をまく
2. それぞれの点は、いちばん近い枝を引っぱる
3. 引っぱられた枝が、平均の向きへ 1 歩伸びる。近づいた点は消す

## 特性・トレードオフ

- **計算量**: 近い枝を格子で探せば速くなる
- **使いどころ**: 木、葉脈、血管、ひび割れの形

## 実装例

`colonize(16,30,11)` の結果は `47`(図と同じ入力)。

```python
import math

def colonize(dots: int, steps: int, seed: int) -> int:
    s = seed
    goal: list[list[float]] = []
    while len(goal) < dots:
        s = s * 16807 % 2147483647
        x = s / 2147483647 * 8 - 4
        s = s * 16807 % 2147483647
        y = s / 2147483647 * 6 + 3
        if math.hypot(x, y - 6) < 3.4:
            goal.append([x, y])
    node = [[0.0, 0.0]]
    up = [-1]
    t = 0
    while t < steps and len(goal) > 0:
        n = len(node)
        px = [0.0] * n
        py = [0.0] * n
        who: list[int] = []
        for g in goal:
            k = 0
            for i in range(1, n):
                if math.hypot(node[i][0] - g[0], node[i][1] - g[1]) < math.hypot(node[k][0] - g[0], node[k][1] - g[1]):
                    k = i
            d = math.hypot(node[k][0] - g[0], node[k][1] - g[1])
            px[k] += (g[0] - node[k][0]) / d
            py[k] += (g[1] - node[k][1]) / d
            who.append(k)
        for i in range(n):
            d = math.hypot(px[i], py[i])
            if d < 0.01:
                continue
            node.append([node[i][0] + px[i] / d * 0.45, node[i][1] + py[i] / d * 0.45])
            up.append(i)
        rest: list[list[float]] = []
        for g in goal:
            near = 1e9
            for v in node:
                near = min(near, math.hypot(v[0] - g[0], v[1] - g[1]))
            if near > 0.5:
                rest.append(g)
        goal = rest
        t += 1
    return len(node)
```

```typescript
function colonize(dots: number, steps: number, seed: number): number {
  let s = seed;
  let goal: number[][] = [];
  while (goal.length < dots) {
    s = (s * 16807) % 2147483647;
    const x = s / 2147483647 * 8 - 4;
    s = (s * 16807) % 2147483647;
    const y = s / 2147483647 * 6 + 3;
    if (Math.hypot(x, y - 6) < 3.4) {
      goal.push([x, y]);
    }
  }
  const node: number[][] = [[0.0, 0.0]];
  const up = [-1];
  for (let t = 0; t < steps && goal.length > 0; t++) {
    const n = node.length;
    const px = Array<number>(n).fill(0.0);
    const py = Array<number>(n).fill(0.0);
    const who: number[] = [];
    for (const g of goal) {
      let k = 0;
      for (let i = 1; i < n; i++) {
        if (Math.hypot(node[i][0] - g[0], node[i][1] - g[1]) < Math.hypot(node[k][0] - g[0], node[k][1] - g[1])) {
          k = i;
        }
      }
      const d = Math.hypot(node[k][0] - g[0], node[k][1] - g[1]);
      px[k] += (g[0] - node[k][0]) / d;
      py[k] += (g[1] - node[k][1]) / d;
      who.push(k);
    }
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(px[i], py[i]);
      if (d < 0.01) {
        continue;
      }
      node.push([node[i][0] + px[i] / d * 0.45, node[i][1] + py[i] / d * 0.45]);
      up.push(i);
    }
    const rest: number[][] = [];
    for (const g of goal) {
      let near = 1e9;
      for (const v of node) {
        near = Math.min(near, Math.hypot(v[0] - g[0], v[1] - g[1]));
      }
      if (near > 0.5) {
        rest.push(g);
      }
    }
    goal = rest;
  }
  return node.length;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

long long colonize(long long dots, long long steps, long long seed) {
    long long s = seed;
    std::vector<std::vector<double>> goal;
    while ((long long)goal.size() < dots) {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        double y = s / 2147483647.0 * 6 + 3;
        if (std::hypot(x, y - 6) < 3.4) {
            goal.push_back(std::vector<double>{x, y});
        }
    }
    std::vector<std::vector<double>> node = {std::vector<double>{0.0, 0.0}};
    std::vector<long long> up = {-1};
    for (long long t = 0; t < steps && (long long)goal.size() > 0; t++) {
        long long n = (long long)node.size();
        std::vector<double> px(n, 0.0);
        std::vector<double> py(n, 0.0);
        std::vector<long long> who;
        for (const std::vector<double>& g : goal) {
            long long k = 0;
            for (long long i = 1; i < n; i++) {
                if (std::hypot(node[i][0] - g[0], node[i][1] - g[1]) < std::hypot(node[k][0] - g[0], node[k][1] - g[1])) {
                    k = i;
                }
            }
            double d = std::hypot(node[k][0] - g[0], node[k][1] - g[1]);
            px[k] += (g[0] - node[k][0]) / d;
            py[k] += (g[1] - node[k][1]) / d;
            who.push_back(k);
        }
        for (long long i = 0; i < n; i++) {
            double d = std::hypot(px[i], py[i]);
            if (d < 0.01) {
                continue;
            }
            node.push_back(std::vector<double>{node[i][0] + px[i] / d * 0.45, node[i][1] + py[i] / d * 0.45});
            up.push_back(i);
        }
        std::vector<std::vector<double>> rest;
        for (const std::vector<double>& g : goal) {
            double near_ = 1e9;
            for (const std::vector<double>& v : node) {
                near_ = std::min<double>(near_, std::hypot(v[0] - g[0], v[1] - g[1]));
            }
            if (near_ > 0.5) {
                rest.push_back(g);
            }
        }
        goal = rest;
    }
    return (long long)node.size();
}
```

```rust
fn colonize(dots: i64, steps: i64, seed: i64) -> i64 {
    let mut s = seed;
    let mut goal: Vec<Vec<f64>> = vec![];
    while (goal.len() as i64) < dots {
        s = s * 16807 % 2147483647;
        let x = s as f64 / 2147483647.0 * 8.0 - 4.0;
        s = s * 16807 % 2147483647;
        let y = s as f64 / 2147483647.0 * 6.0 + 3.0;
        if x.hypot(y - 6.0) < 3.4 {
            goal.push(vec![x, y]);
        }
    }
    let mut node: Vec<Vec<f64>> = vec![vec![0.0, 0.0]];
    let mut up = vec![-1];
    let mut t: i64 = 0;
    while t < steps && goal.len() as i64 > 0 {
        let n = node.len() as i64;
        let mut px = vec![0.0_f64; n as usize];
        let mut py = vec![0.0_f64; n as usize];
        let mut who: Vec<i64> = vec![];
        for g in &goal {
            let mut k: i64 = 0;
            for i in 1..n {
                if (node[i as usize][0] - g[0]).hypot(node[i as usize][1] - g[1]) < (node[k as usize][0] - g[0]).hypot(node[k as usize][1] - g[1]) {
                    k = i;
                }
            }
            let d = (node[k as usize][0] - g[0]).hypot(node[k as usize][1] - g[1]);
            px[k as usize] += (g[0] - node[k as usize][0]) / d;
            py[k as usize] += (g[1] - node[k as usize][1]) / d;
            who.push(k);
        }
        for i in 0..n {
            let d = px[i as usize].hypot(py[i as usize]);
            if d < 0.01 {
                continue;
            }
            node.push(vec![node[i as usize][0] + px[i as usize] / d * 0.45, node[i as usize][1] + py[i as usize] / d * 0.45]);
            up.push(i);
        }
        let mut rest: Vec<Vec<f64>> = vec![];
        for g in &goal {
            let mut near: f64 = 1e9;
            for v in &node {
                near = near.min((v[0] - g[0]).hypot(v[1] - g[1]));
            }
            if near > 0.5 {
                rest.push(g.clone());
            }
        }
        goal = rest.clone();
        t += 1;
    }
    node.len() as i64
}
```

```csharp
static long Colonize(long dots, long steps, long seed)
{
    long s = seed;
    var goal = new List<List<double>>();
    while (goal.Count < dots)
    {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        double y = s / 2147483647.0 * 6 + 3;
        if (Math.Sqrt(x * x + (y - 6) * (y - 6)) < 3.4)
        {
            goal.Add(new List<double> { x, y });
        }
    }
    var node = new List<List<double>> { new List<double> { 0.0, 0.0 } };
    var up = new List<long> { -1 };
    for (long t = 0; t < steps && goal.Count > 0; t++)
    {
        long n = node.Count;
        List<double> px = Enumerable.Repeat(0.0, (int)n).ToList();
        List<double> py = Enumerable.Repeat(0.0, (int)n).ToList();
        var who = new List<long>();
        foreach (List<double> g in goal)
        {
            long k = 0;
            for (long i = 1; i < n; i++)
            {
                if (Math.Sqrt((node[(int)i][0] - g[0]) * (node[(int)i][0] - g[0]) + (node[(int)i][1] - g[1]) * (node[(int)i][1] - g[1])) < Math.Sqrt((node[(int)k][0] - g[0]) * (node[(int)k][0] - g[0]) + (node[(int)k][1] - g[1]) * (node[(int)k][1] - g[1])))
                {
                    k = i;
                }
            }
            double d = Math.Sqrt((node[(int)k][0] - g[0]) * (node[(int)k][0] - g[0]) + (node[(int)k][1] - g[1]) * (node[(int)k][1] - g[1]));
            px[(int)k] += (g[0] - node[(int)k][0]) / d;
            py[(int)k] += (g[1] - node[(int)k][1]) / d;
            who.Add(k);
        }
        for (long i = 0; i < n; i++)
        {
            double d = Math.Sqrt(px[(int)i] * px[(int)i] + py[(int)i] * py[(int)i]);
            if (d < 0.01)
            {
                continue;
            }
            node.Add(new List<double> { node[(int)i][0] + px[(int)i] / d * 0.45, node[(int)i][1] + py[(int)i] / d * 0.45 });
            up.Add(i);
        }
        var rest = new List<List<double>>();
        foreach (List<double> g in goal)
        {
            double near = 1e9;
            foreach (List<double> v in node)
            {
                near = Math.Min(near, Math.Sqrt((v[0] - g[0]) * (v[0] - g[0]) + (v[1] - g[1]) * (v[1] - g[1])));
            }
            if (near > 0.5)
            {
                rest.Add(g);
            }
        }
        goal = rest;
    }
    return node.Count;
}
```
