---
name: ソフトマックス回帰
category: 機械学習
subcategory: 教師あり学習
complexity: "1 回が O(n × 組の数)"
summary: "3 つ以上の組から 1 つを選ぶ確率を、組ごとの点数から求めて学習する。"
---

## 概要

ロジスティック回帰は「はい・いいえ」の 2 択しか扱えない。組ごとに点数を出し、指数関数で正の数にしてから合計で割れば、足して 1 の確率になる。いまのニューラルネットワークの最後の段は、ほとんどがこの形をしている。

## 仕組み

1. 組ごとに、重みを掛けた点数を出す
2. exp(点数) を合計で割り、確率にする
3. 正解の組の確率が上がる向きへ、重みを動かす

## 特性・トレードオフ

- **計算量**: データの数 × 組の数 × 変数の数
- **学習の目標**: 正解の確率の対数(交差エントロピー)

## 実装例

`softmaxTrain([[1,1],[2,1],[1,2],[7,2],[8,1],[8,3],[4,8],[5,7],[3,8]],[0,0,0,1,1,1,2,2,2],12)` の結果は `9`(図と同じ入力)。

```python
import math

def softmax_train(x: list[list[int]], y: list[int], rounds: int) -> int:
    w = [[0.0] * 3 for _ in range(3)]
    right = 0
    for t in range(rounds):
        right = 0
        loss = 0.0
        step = [[0.0] * 3 for _ in range(3)]
        for i in range(len(x)):
            v = [x[i][0] / 8, x[i][1] / 8, 1.0]
            e: list[float] = []
            all = 0.0
            best = 0
            for k in range(3):
                e.append(math.exp(w[k][0] * v[0] + w[k][1] * v[1] + w[k][2] * v[2]))
                all += e[k]
                if e[k] > e[best]:
                    best = k
            if best == y[i]:
                right += 1
            loss -= math.log(e[y[i]] / all)
            for k in range(3):
                for j in range(3):
                    step[k][j] += ((1 if k == y[i] else 0) - e[k] / all) * v[j]
        for k in range(3):
            for j in range(3):
                w[k][j] += 0.8 * step[k][j]
    return right
```

```typescript
function softmaxTrain(x: number[][], y: number[], rounds: number): number {
  const w: number[][] = Array.from({ length: 3 }, () => Array<number>(3).fill(0.0));
  let right = 0;
  for (let t = 0; t < rounds; t++) {
    right = 0;
    let loss = 0.0;
    const step: number[][] = Array.from({ length: 3 }, () => Array<number>(3).fill(0.0));
    for (let i = 0; i < x.length; i++) {
      const v: number[] = [x[i][0] / 8, x[i][1] / 8, 1.0];
      const e: number[] = [];
      let all = 0.0;
      let best = 0;
      for (let k = 0; k < 3; k++) {
        e.push(Math.exp(w[k][0] * v[0] + w[k][1] * v[1] + w[k][2] * v[2]));
        all += e[k];
        if (e[k] > e[best]) {
          best = k;
        }
      }
      if (best === y[i]) {
        right++;
      }
      loss -= Math.log(e[y[i]] / all);
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 3; j++) {
          step[k][j] += ((k === y[i] ? 1 : 0) - e[k] / all) * v[j];
        }
      }
    }
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 3; j++) {
        w[k][j] += 0.8 * step[k][j];
      }
    }
  }
  return right;
}
```

```cpp
#include <cmath>
#include <vector>

int softmaxTrain(const std::vector<std::vector<int>>& x, const std::vector<int>& y, int rounds) {
    std::vector<std::vector<double>> w(3, std::vector<double>(3, 0.0));
    int right = 0;
    for (int t = 0; t < rounds; t++) {
        right = 0;
        double loss = 0.0;
        std::vector<std::vector<double>> step(3, std::vector<double>(3, 0.0));
        for (int i = 0; i < (int)x.size(); i++) {
            std::vector<double> v = {x[i][0] / 8.0, x[i][1] / 8.0, 1.0};
            std::vector<double> e;
            double all = 0.0;
            int best = 0;
            for (int k = 0; k < 3; k++) {
                e.push_back(std::exp(w[k][0] * v[0] + w[k][1] * v[1] + w[k][2] * v[2]));
                all += e[k];
                if (e[k] > e[best]) {
                    best = k;
                }
            }
            if (best == y[i]) {
                right++;
            }
            loss -= std::log(e[y[i]] / all);
            for (int k = 0; k < 3; k++) {
                for (int j = 0; j < 3; j++) {
                    step[k][j] += ((k == y[i] ? 1 : 0) - e[k] / all) * v[j];
                }
            }
        }
        for (int k = 0; k < 3; k++) {
            for (int j = 0; j < 3; j++) {
                w[k][j] += 0.8 * step[k][j];
            }
        }
    }
    return right;
}
```

```rust
fn softmax_train(x: &[Vec<i32>], y: &[i32], rounds: i32) -> i32 {
    let mut w = vec![vec![0.0_f64; 3]; 3];
    let mut right: i32 = 0;
    for t in 0..rounds {
        right = 0;
        let mut loss: f64 = 0.0;
        let mut step = vec![vec![0.0_f64; 3]; 3];
        for i in 0..x.len() as i32 {
            let v = vec![x[i as usize][0] as f64 / 8.0, x[i as usize][1] as f64 / 8.0, 1.0];
            let mut e: Vec<f64> = vec![];
            let mut all: f64 = 0.0;
            let mut best: i32 = 0;
            for k in 0..3 {
                e.push((w[k as usize][0] * v[0] + w[k as usize][1] * v[1] + w[k as usize][2] * v[2]).exp());
                all += e[k as usize];
                if e[k as usize] > e[best as usize] {
                    best = k;
                }
            }
            if best == y[i as usize] {
                right += 1;
            }
            loss -= (e[y[i as usize] as usize] / all).ln();
            for k in 0..3 {
                for j in 0..3 {
                    step[k as usize][j as usize] += ((if k == y[i as usize] { 1.0 } else { 0.0 }) - e[k as usize] / all) * v[j as usize];
                }
            }
        }
        for k in 0..3 {
            for j in 0..3 {
                w[k as usize][j as usize] += 0.8 * step[k as usize][j as usize];
            }
        }
    }
    right
}
```

```csharp
static int SoftmaxTrain(List<List<int>> x, List<int> y, int rounds)
{
    List<List<double>> w = Enumerable.Range(0, 3).Select(_ => Enumerable.Repeat(0.0, 3).ToList()).ToList();
    int right = 0;
    for (int t = 0; t < rounds; t++)
    {
        right = 0;
        double loss = 0.0;
        List<List<double>> step = Enumerable.Range(0, 3).Select(_ => Enumerable.Repeat(0.0, 3).ToList()).ToList();
        for (int i = 0; i < x.Count; i++)
        {
            var v = new List<double> { x[i][0] / 8.0, x[i][1] / 8.0, 1.0 };
            var e = new List<double>();
            double all = 0.0;
            int best = 0;
            for (int k = 0; k < 3; k++)
            {
                e.Add(Math.Exp(w[k][0] * v[0] + w[k][1] * v[1] + w[k][2] * v[2]));
                all += e[k];
                if (e[k] > e[best])
                {
                    best = k;
                }
            }
            if (best == y[i])
            {
                right++;
            }
            loss -= Math.Log(e[y[i]] / all);
            for (int k = 0; k < 3; k++)
            {
                for (int j = 0; j < 3; j++)
                {
                    step[k][j] += ((k == y[i] ? 1 : 0) - e[k] / all) * v[j];
                }
            }
        }
        for (int k = 0; k < 3; k++)
        {
            for (int j = 0; j < 3; j++)
            {
                w[k][j] += 0.8 * step[k][j];
            }
        }
    }
    return right;
}
```
