---
name: かたより付きランダムウォーク(node2vec)
category: 情報検索・ランキング
subcategory: グラフベースランキング
complexity: "1 歩が O(つながりの数)"
summary: 「戻る・近くにとどまる・遠くへ出る」の重みを変えて歩き、近所の関係も、役割の似方も拾える道順の文を作る。
---

## 概要

友だちの網から、人の特徴を数の列で表したい。2016 年、グローバーとレスコベッツは、網の上を歩いた道順を「文」とみなして単語の学び方を使い、その歩き方に 2 つのつまみを付けた。戻りやすければ近所を細かく、出やすければ網の全体の形を拾う。

## 仕組み

1. 前にいた点 t と、いまの点 v を覚える
2. t へ戻る道の重みは 1 ÷ p
3. t ともつながる点は重み 1、離れる点は 1 ÷ q
4. 重みの割合でくじを引いて進む

## 特性・トレードオフ

- **q が小さい**: 遠くへ出やすく、かたまりを見つけやすい
- **q が大きい**: 近所を回り、役割の似た点を見つけやすい

## 実装例

`biasedWalk(8,[[0,1],[0,2],[1,2],[1,3],[2,3],[3,4],[4,5],[4,6],[5,6],[5,7],[6,7]],4,0.5,16,5)` の結果は `[0,1,0,2,3,1,2,0,1,3,4,6,7,5,4,3,1,2]`(図と同じ入力)。

```python
def biased_walk(n: int, edges: list[list[int]], p: float, q: float, steps: int, seed: int) -> list[int]:
    near = [[] for _ in range(n)]
    out = [0, 1]
    for a, b in edges:
        near[a].append(b)
        near[b].append(a)
    s = seed
    for t in range(steps):
        old = out[len(out) - 2]
        v = out[len(out) - 1]
        w: list[float] = []
        total = 0.0
        for x in near[v]:
            k = 1 / q
            if x == old:
                k = 1 / p
            elif x in near[old]:
                k = 1
            w.append(k)
            total += k
        s = s * 16807 % 2147483647
        luck = s / 2147483647 * total
        next_ = near[v][len(near[v]) - 1]
        for i in range(len(w)):
            luck -= w[i]
            if luck < 0:
                next_ = near[v][i]
                break
        out.append(next_)
    return out
```

```typescript
function biasedWalk(n: number, edges: number[][], p: number, q: number, steps: number, seed: number): number[] {
  const near = Array.from({ length: n }, (): number[] => []);
  const out = [0, 1];
  for (const [a, b] of edges) {
    near[a].push(b);
    near[b].push(a);
  }
  let s = seed;
  for (let t = 0; t < steps; t++) {
    const old = out[out.length - 2];
    const v = out[out.length - 1];
    const w: number[] = [];
    let total = 0.0;
    for (const x of near[v]) {
      let k = 1 / q;
      if (x === old) {
        k = 1 / p;
      } else if (near[old].includes(x)) {
        k = 1;
      }
      w.push(k);
      total += k;
    }
    s = (s * 16807) % 2147483647;
    let luck = s / 2147483647 * total;
    let next = near[v][near[v].length - 1];
    for (let i = 0; i < w.length; i++) {
      luck -= w[i];
      if (luck < 0) {
        next = near[v][i];
        break;
      }
    }
    out.push(next);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<long long> biasedWalk(long long n, const std::vector<std::vector<long long>>& edges, double p, double q, long long steps, long long seed) {
    std::vector<std::vector<long long>> near_(n);
    std::vector<long long> out = {0, 1};
    for (const auto& item : edges) {
        long long a = item[0], b = item[1];
        near_[a].push_back(b);
        near_[b].push_back(a);
    }
    long long s = seed;
    for (long long t = 0; t < steps; t++) {
        long long old = out[(long long)out.size() - 2];
        long long v = out[(long long)out.size() - 1];
        std::vector<double> w;
        double total = 0.0;
        for (long long x : near_[v]) {
            double k = 1 / q;
            if (x == old) {
                k = 1 / p;
            } else if (std::find(near_[old].begin(), near_[old].end(), x) != near_[old].end()) {
                k = 1.0;
            }
            w.push_back(k);
            total += k;
        }
        s = s * 16807 % 2147483647;
        double luck = s / 2147483647.0 * total;
        long long next = near_[v][(long long)near_[v].size() - 1];
        for (long long i = 0; i < (long long)w.size(); i++) {
            luck -= w[i];
            if (luck < 0) {
                next = near_[v][i];
                break;
            }
        }
        out.push_back(next);
    }
    return out;
}
```

```rust
fn biased_walk(n: i64, edges: &[Vec<i64>], p: f64, q: f64, steps: i64, seed: i64) -> Vec<i64> {
    let mut near: Vec<Vec<i64>> = vec![Vec::new(); n as usize];
    let mut out = vec![0, 1];
    for item in edges {
        let (a, b) = (item[0], item[1]);
        near[a as usize].push(b);
        near[b as usize].push(a);
    }
    let mut s = seed;
    for t in 0..steps {
        let old = out[(out.len() as i64 - 2) as usize];
        let v = out[(out.len() as i64 - 1) as usize];
        let mut w: Vec<f64> = vec![];
        let mut total: f64 = 0.0;
        for &x in &near[v as usize] {
            let mut k = 1.0 / q;
            if x == old {
                k = 1.0 / p;
            } else if near[old as usize].contains(&x) {
                k = 1.0;
            }
            w.push(k);
            total += k;
        }
        s = s * 16807 % 2147483647;
        let mut luck = s as f64 / 2147483647.0 * total;
        let mut next = near[v as usize][(near[v as usize].len() as i64 - 1) as usize];
        for i in 0..w.len() as i64 {
            luck -= w[i as usize];
            if luck < 0.0 {
                next = near[v as usize][i as usize];
                break;
            }
        }
        out.push(next);
    }
    out
}
```

```csharp
static List<long> BiasedWalk(long n, List<List<long>> edges, double p, double q, long steps, long seed)
{
    List<List<long>> near = Enumerable.Range(0, (int)n).Select(_ => new List<long>()).ToList();
    var @out = new List<long> { 0, 1 };
    foreach (var item in edges)
    {
        long a = item[0], b = item[1];
        near[(int)a].Add(b);
        near[(int)b].Add(a);
    }
    long s = seed;
    for (long t = 0; t < steps; t++)
    {
        long old = @out[(int)(@out.Count - 2)];
        long v = @out[(int)(@out.Count - 1)];
        var w = new List<double>();
        double total = 0.0;
        foreach (long x in near[(int)v])
        {
            double k = 1 / q;
            if (x == old)
            {
                k = 1 / p;
            }
            else if (near[(int)old].Contains(x))
            {
                k = 1.0;
            }
            w.Add(k);
            total += k;
        }
        s = s * 16807 % 2147483647;
        double luck = s / 2147483647.0 * total;
        long next = near[(int)v][(int)(near[(int)v].Count - 1)];
        for (long i = 0; i < w.Count; i++)
        {
            luck -= w[(int)i];
            if (luck < 0)
            {
                next = near[(int)v][(int)i];
                break;
            }
        }
        @out.Add(next);
    }
    return @out;
}
```
