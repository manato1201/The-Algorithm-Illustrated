---
name: 相性表の強さ検査
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: O(回数 × n²)
summary: 勝率の表から「みんなが少しずつ強い方へ移る」計算をくり返し、使われなくなるキャラクターを見つける。
---

## 概要

キャラクターごとの平均の勝率だけを見ても、釣り合いは分からない。弱い相手にだけ強いキャラは、弱い相手が消えたら使われなくなる。生き物の増え方の式(1978 年のレプリケータ方程式)を使えば、環境がどこへ落ち着くかを、公開する前に試せる。

## 仕組み

1. 使っている人の割合から、各キャラの平均の勝率を求める
2. 全体の平均より強いキャラの割合を増やし、弱いキャラを減らす
3. 落ち着くまでくり返し、0 に近づくキャラを直す

## 特性・トレードオフ

- **読み方**: 生き残ったキャラの中で、三すくみができている
- **直し方**: 消えるキャラに、有利な相手を 1 つ作る

## 実装例

`metaGame([[50,60,40,55],[40,50,60,55],[60,40,50,55],[45,45,45,50]],24)` の結果は `[0.0841,0.7093,0.2045,0.0022]`(図と同じ入力)。

```python
def meta_game(rate: list[list[int]], steps: int) -> list[float]:
    n = len(rate)
    p = [0.4, 0.2, 0.1, 0.3]
    for t in range(steps):
        w = [0.0] * n
        mean = 0.0
        for i in range(n):
            for j in range(n):
                w[i] += rate[i][j] / 100 * p[j]
            mean += w[i] * p[i]
        q: list[float] = []
        total = 0.0
        for i in range(n):
            q.append(p[i] * (1 + 4 * (w[i] - mean)))
            total += q[i]
        for i in range(n):
            q[i] /= total
        p = q
    return p
```

```typescript
function metaGame(rate: number[][], steps: number): number[] {
  const n = rate.length;
  let p: number[] = [0.4, 0.2, 0.1, 0.3];
  for (let t = 0; t < steps; t++) {
    const w = Array<number>(n).fill(0.0);
    let mean = 0.0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        w[i] += rate[i][j] / 100 * p[j];
      }
      mean += w[i] * p[i];
    }
    const q: number[] = [];
    let total = 0.0;
    for (let i = 0; i < n; i++) {
      q.push(p[i] * (1 + 4 * (w[i] - mean)));
      total += q[i];
    }
    for (let i = 0; i < n; i++) {
      q[i] /= total;
    }
    p = q;
  }
  return p;
}
```

```cpp
#include <vector>

std::vector<double> metaGame(const std::vector<std::vector<int>>& rate, int steps) {
    int n = (int)rate.size();
    std::vector<double> p = {0.4, 0.2, 0.1, 0.3};
    for (int t = 0; t < steps; t++) {
        std::vector<double> w(n, 0.0);
        double mean = 0.0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                w[i] += rate[i][j] / 100.0 * p[j];
            }
            mean += w[i] * p[i];
        }
        std::vector<double> q;
        double total = 0.0;
        for (int i = 0; i < n; i++) {
            q.push_back(p[i] * (1 + 4 * (w[i] - mean)));
            total += q[i];
        }
        for (int i = 0; i < n; i++) {
            q[i] /= total;
        }
        p = q;
    }
    return p;
}
```

```rust
fn meta_game(rate: &[Vec<i32>], steps: i32) -> Vec<f64> {
    let n = rate.len() as i32;
    let mut p = vec![0.4, 0.2, 0.1, 0.3];
    for t in 0..steps {
        let mut w = vec![0.0_f64; n as usize];
        let mut mean: f64 = 0.0;
        for i in 0..n {
            for j in 0..n {
                w[i as usize] += rate[i as usize][j as usize] as f64 / 100.0 * p[j as usize];
            }
            mean += w[i as usize] * p[i as usize];
        }
        let mut q: Vec<f64> = vec![];
        let mut total: f64 = 0.0;
        for i in 0..n {
            q.push(p[i as usize] * (1.0 + 4.0 * (w[i as usize] - mean)));
            total += q[i as usize];
        }
        for i in 0..n {
            q[i as usize] /= total;
        }
        p = q.clone();
    }
    p
}
```

```csharp
static List<double> MetaGame(List<List<int>> rate, int steps)
{
    int n = rate.Count;
    var p = new List<double> { 0.4, 0.2, 0.1, 0.3 };
    for (int t = 0; t < steps; t++)
    {
        List<double> w = Enumerable.Repeat(0.0, n).ToList();
        double mean = 0.0;
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                w[i] += rate[i][j] / 100.0 * p[j];
            }
            mean += w[i] * p[i];
        }
        var q = new List<double>();
        double total = 0.0;
        for (int i = 0; i < n; i++)
        {
            q.Add(p[i] * (1 + 4 * (w[i] - mean)));
            total += q[i];
        }
        for (int i = 0; i < n; i++)
        {
            q[i] /= total;
        }
        p = q;
    }
    return p;
}
```
