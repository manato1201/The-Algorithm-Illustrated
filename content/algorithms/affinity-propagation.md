---
name: 親和性伝播法(アフィニティ・プロパゲーション)
category: 機械学習
subcategory: 教師なし学習
complexity: 実装例は1反復 O(n³)(点数 n)。最大値や和を工夫すれば O(n²) にできる
summary: 全点対の類似度行列の上で責任度と可用性のメッセージを交換し、代表点(実在のデータ点)とクラスタ数を自動で決めるクラスタリング。
---

## 概要

k-meansではクラスタ数kを先に決めなければならず、中心もデータに存在しない平均点になる。クラスタ数が分からない場面や、代表として実在の例を示したい場面では不便である。

親和性伝播法(Affinity Propagation)は、**全ての点を代表点候補として、点同士がメッセージを交換しながら代表点を選び合う**。クラスタ数は、代表点へのなりやすさを表す preference という1つのパラメータを通じて、データから決まる。

## 仕組み

類似度行列 `S` の対角に preference(代表点へのなりやすさ、通常は類似度の中央値など)を置き、2種類のメッセージを行列全体で反復更新する。

- **責任度 r(i,k)**: 点 i から候補 k へ「k が私の代表点として、他の候補よりどれだけ良いか」
- **可用性 a(i,k)**: 候補 k から点 i へ「k が代表点としてどれだけ支持されているか」
- 振動を抑えるため、更新には減衰(damping)を掛けて前回の値と混ぜる
- 収束後、各点 i は `r(i,k) + a(i,k)` が最大の k を代表点とする。自分自身が最大の点が代表点になる

実装例は各点の代表点の添字を返す。

## 特性・トレードオフ

- **クラスタ数が自動で決まる**: preference を上げるほどクラスタが増える傾向がある(収束の仕方により単調とは限らない)。kを直接決める代わりに、粒度を1パラメータで制御する
- **代表点が実在の点**: 中心の解釈や事例提示がしやすい
- **計算量とメモリ**: 類似度・メッセージとも n×n 行列が必要で、大規模データには向かない
- **収束の不安定さ**: 減衰が小さいと振動して収束しないことがある。反復上限と減衰の調整が要る
- **使いどころ**: 顔画像や遺伝子発現など、代表例を選びたい中規模データのクラスタリング

## 使うときの注意

- 類似度のスケールと preference の相対関係でクラスタ数が決まるため、類似度の定義を変えたら preference も見直す
- 収束判定を入れずに固定回数回す実装では、割り当てが安定しているかを確認する
- 実装例の最終割り当ては各行の r+a 最大の列をそのまま代表点とするため、選ばれた点自身が自分を代表点にしていない(割り当てが自己整合でない)場合がある。厳密には r(k,k)+a(k,k)>0 の点を代表点集合として、その中で割り当て直す
- 減衰係数は通常 0.5 以上 1 未満に取る。1に近いほど更新が緩やかになる

## 実装例

```python
def affinity_propagation(similarity: list[list[float]], damping: float,
                         iterations: int) -> list[int]:
    # 各点の代表点の添字を返す。対角は preference を入れておく
    n = len(similarity)
    resp = [[0.0] * n for _ in range(n)]
    avail = [[0.0] * n for _ in range(n)]
    for _ in range(iterations):
        for i in range(n):
            for k in range(n):
                best = max(avail[i][kk] + similarity[i][kk]
                           for kk in range(n) if kk != k)
                resp[i][k] = (damping * resp[i][k]
                              + (1 - damping) * (similarity[i][k] - best))
        for i in range(n):
            for k in range(n):
                if i == k:
                    value = sum(max(0.0, resp[ii][k])
                                for ii in range(n) if ii != k)
                else:
                    value = min(0.0, resp[k][k] + sum(
                        max(0.0, resp[ii][k])
                        for ii in range(n) if ii != i and ii != k))
                avail[i][k] = damping * avail[i][k] + (1 - damping) * value
    return [max(range(n), key=lambda k: resp[i][k] + avail[i][k])
            for i in range(n)]
```

```typescript
function affinityPropagation(
  similarity: number[][], damping: number, iterations: number,
): number[] {
  // 各点の代表点の添字を返す。対角は preference を入れておく
  const n = similarity.length;
  const resp: number[][] = Array.from({ length: n }, () =>
    new Array<number>(n).fill(0));
  const avail: number[][] = Array.from({ length: n }, () =>
    new Array<number>(n).fill(0));
  const range = (m: number): number[] => Array.from({ length: m }, (_, i) => i);
  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < n; k++) {
        const best = Math.max(
          ...range(n).filter((kk) => kk !== k)
            .map((kk) => avail[i][kk] + similarity[i][kk]),
        );
        resp[i][k] =
          damping * resp[i][k] + (1 - damping) * (similarity[i][k] - best);
      }
    }
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < n; k++) {
        const value = i === k
          ? range(n).filter((ii) => ii !== k)
              .reduce((s, ii) => s + Math.max(0, resp[ii][k]), 0)
          : Math.min(
              0,
              resp[k][k] +
                range(n).filter((ii) => ii !== i && ii !== k)
                  .reduce((s, ii) => s + Math.max(0, resp[ii][k]), 0),
            );
        avail[i][k] = damping * avail[i][k] + (1 - damping) * value;
      }
    }
  }
  return resp.map((row, i) => {
    let best = 0;
    for (let k = 1; k < n; k++) {
      if (row[k] + avail[i][k] > row[best] + avail[i][best]) best = k;
    }
    return best;
  });
}
```

```cpp
#include <algorithm>
#include <vector>
using namespace std;

vector<int> affinityPropagation(const vector<vector<double>>& similarity,
                                double damping, int iterations) {
    // 各点の代表点の添字を返す。対角は preference を入れておく
    int n = (int)similarity.size();
    vector<vector<double>> resp(n, vector<double>(n, 0.0));
    vector<vector<double>> avail(n, vector<double>(n, 0.0));
    for (int iter = 0; iter < iterations; iter++) {
        for (int i = 0; i < n; i++) {
            for (int k = 0; k < n; k++) {
                double best = -1e100;
                for (int kk = 0; kk < n; kk++)
                    if (kk != k) best = max(best, avail[i][kk] + similarity[i][kk]);
                resp[i][k] = damping * resp[i][k]
                             + (1 - damping) * (similarity[i][k] - best);
            }
        }
        for (int i = 0; i < n; i++) {
            for (int k = 0; k < n; k++) {
                double value;
                if (i == k) {
                    value = 0.0;
                    for (int ii = 0; ii < n; ii++)
                        if (ii != k) value += max(0.0, resp[ii][k]);
                } else {
                    double acc = resp[k][k];
                    for (int ii = 0; ii < n; ii++)
                        if (ii != i && ii != k) acc += max(0.0, resp[ii][k]);
                    value = min(0.0, acc);
                }
                avail[i][k] = damping * avail[i][k] + (1 - damping) * value;
            }
        }
    }
    vector<int> assignment(n, 0);
    for (int i = 0; i < n; i++)
        for (int k = 1; k < n; k++)
            if (resp[i][k] + avail[i][k] > resp[i][assignment[i]] + avail[i][assignment[i]])
                assignment[i] = k;
    return assignment;
}
```

```rust
fn affinity_propagation(
    similarity: &[Vec<f64>],
    damping: f64,
    iterations: usize,
) -> Vec<usize> {
    // 各点の代表点の添字を返す。対角は preference を入れておく
    let n = similarity.len();
    let mut resp = vec![vec![0.0; n]; n];
    let mut avail = vec![vec![0.0; n]; n];
    for _ in 0..iterations {
        for i in 0..n {
            for k in 0..n {
                let best = (0..n)
                    .filter(|&kk| kk != k)
                    .map(|kk| avail[i][kk] + similarity[i][kk])
                    .fold(f64::NEG_INFINITY, f64::max);
                resp[i][k] =
                    damping * resp[i][k] + (1.0 - damping) * (similarity[i][k] - best);
            }
        }
        for i in 0..n {
            for k in 0..n {
                let value = if i == k {
                    (0..n)
                        .filter(|&ii| ii != k)
                        .map(|ii| resp[ii][k].max(0.0))
                        .sum()
                } else {
                    (resp[k][k]
                        + (0..n)
                            .filter(|&ii| ii != i && ii != k)
                            .map(|ii| resp[ii][k].max(0.0))
                            .sum::<f64>())
                    .min(0.0)
                };
                avail[i][k] = damping * avail[i][k] + (1.0 - damping) * value;
            }
        }
    }
    (0..n)
        .map(|i| {
            (0..n)
                .max_by(|&x, &y| {
                    (resp[i][x] + avail[i][x])
                        .partial_cmp(&(resp[i][y] + avail[i][y]))
                        .unwrap()
                })
                .unwrap()
        })
        .collect()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static List<int> AffinityPropagation(List<List<double>> similarity,
                                     double damping, int iterations)
{
    // 各点の代表点の添字を返す。対角は preference を入れておく
    int n = similarity.Count;
    var resp = new double[n, n];
    var avail = new double[n, n];
    for (int iter = 0; iter < iterations; iter++)
    {
        for (int i = 0; i < n; i++)
            for (int k = 0; k < n; k++)
            {
                double best = Enumerable.Range(0, n)
                    .Where(kk => kk != k)
                    .Max(kk => avail[i, kk] + similarity[i][kk]);
                resp[i, k] = damping * resp[i, k]
                             + (1 - damping) * (similarity[i][k] - best);
            }
        for (int i = 0; i < n; i++)
            for (int k = 0; k < n; k++)
            {
                double value = i == k
                    ? Enumerable.Range(0, n).Where(ii => ii != k)
                        .Sum(ii => Math.Max(0.0, resp[ii, k]))
                    : Math.Min(0.0, resp[k, k] + Enumerable.Range(0, n)
                        .Where(ii => ii != i && ii != k)
                        .Sum(ii => Math.Max(0.0, resp[ii, k])));
                avail[i, k] = damping * avail[i, k] + (1 - damping) * value;
            }
    }
    return Enumerable.Range(0, n)
        .Select(i => Enumerable.Range(0, n)
            .OrderByDescending(k => resp[i, k] + avail[i, k]).First())
        .ToList();
}
```
