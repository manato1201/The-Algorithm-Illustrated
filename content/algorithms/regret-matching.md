---
name: 後悔マッチング
category: ゲーム
subcategory: 数理ゲーム理論
complexity: "1 回が O(手の数)"
summary: 「あの手を出していたら得だった」という後悔を積み重ね、後悔の大きい手ほど出しやすくすると、負けない混ぜ方に近づく。
---

## 概要

2000 年、ハートとマス゠コレルは、だれでもできる単純な反省の仕方だけで、みんなが釣り合いに近づくことを証明した。相手の手の内も、難しい計算もいらない。2007 年に木の形のゲームへ広げられ、2015 年以降、人間のプロに勝つポーカーの AI の土台になった。

## 仕組み

1. 後悔が正の手を、後悔の大きさの割合で選ぶ
2. 相手の手に対して、ほかの手を出していたら得た差を後悔に足す
3. くり返して、出した割合の平均を取る

## 特性・トレードオフ

- **結果**: じゃんけんでは、1/3 ずつに近づく
- **大切な点**: 最後の割合ではなく、平均の割合が釣り合いに近づく

## 実装例

`regretMatching(60)` の結果は `[0.3056,0.3443,0.3501]`(図と同じ入力)。

```python
def regret_matching(steps: int) -> list[float]:
    regret = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0]]
    total = [[0.0] * 3 for _ in range(2)]
    # 0 グー、1 チョキ、2 パー。勝てば +1
    pay = [[0, 1, -1], [-1, 0, 1], [1, -1, 0]]
    for t in range(steps):
        mix: list[list[float]] = []
        for p in range(2):
            s = 0.0
            for v in regret[p]:
                s += max(0.0, v)
            m: list[float] = []
            for v in regret[p]:
                m.append(max(0.0, v) / s if s > 0 else 1 / 3)
            mix.append(m)
            for k in range(3):
                total[p][k] += m[k]
        for p in range(2):
            gain = [0.0] * 3
            mean = 0.0
            for k in range(3):
                for j in range(3):
                    gain[k] += pay[k][j] * mix[1 - p][j]
                mean += gain[k] * mix[p][k]
            for k in range(3):
                regret[p][k] = max(0.0, regret[p][k] + gain[k] - mean)
    out: list[float] = []
    for k in range(3):
        out.append(total[0][k] / steps)
    return out
```

```typescript
function regretMatching(steps: number): number[] {
  const regret: number[][] = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0]];
  const total = Array.from({ length: 2 }, () => Array<number>(3).fill(0.0));
  // 0 グー、1 チョキ、2 パー。勝てば +1
  const pay = [[0, 1, -1], [-1, 0, 1], [1, -1, 0]];
  for (let t = 0; t < steps; t++) {
    const mix: number[][] = [];
    for (let p = 0; p < 2; p++) {
      let s = 0.0;
      for (const v of regret[p]) {
        s += Math.max(0.0, v);
      }
      const m: number[] = [];
      for (const v of regret[p]) {
        m.push(s > 0 ? Math.max(0.0, v) / s : 1 / 3);
      }
      mix.push(m);
      for (let k = 0; k < 3; k++) {
        total[p][k] += m[k];
      }
    }
    for (let p = 0; p < 2; p++) {
      const gain = Array<number>(3).fill(0.0);
      let mean = 0.0;
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 3; j++) {
          gain[k] += pay[k][j] * mix[1 - p][j];
        }
        mean += gain[k] * mix[p][k];
      }
      for (let k = 0; k < 3; k++) {
        regret[p][k] = Math.max(0.0, regret[p][k] + gain[k] - mean);
      }
    }
  }
  const out: number[] = [];
  for (let k = 0; k < 3; k++) {
    out.push(total[0][k] / steps);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> regretMatching(int steps) {
    std::vector<std::vector<double>> regret = {std::vector<double>{1.0, 0.0, 0.0}, std::vector<double>{0.0, 1.0, 0.0}};
    std::vector<std::vector<double>> total(2, std::vector<double>(3, 0.0));
    // 0 グー、1 チョキ、2 パー。勝てば +1
    std::vector<std::vector<int>> pay = {std::vector<int>{0, 1, -1}, std::vector<int>{-1, 0, 1}, std::vector<int>{1, -1, 0}};
    for (int t = 0; t < steps; t++) {
        std::vector<std::vector<double>> mix;
        for (int p = 0; p < 2; p++) {
            double s = 0.0;
            for (double v : regret[p]) {
                s += std::max(0.0, v);
            }
            std::vector<double> m;
            for (double v : regret[p]) {
                m.push_back(s > 0 ? std::max(0.0, v) / s : 1 / 3.0);
            }
            mix.push_back(m);
            for (int k = 0; k < 3; k++) {
                total[p][k] += m[k];
            }
        }
        for (int p = 0; p < 2; p++) {
            std::vector<double> gain(3, 0.0);
            double mean = 0.0;
            for (int k = 0; k < 3; k++) {
                for (int j = 0; j < 3; j++) {
                    gain[k] += pay[k][j] * mix[1 - p][j];
                }
                mean += gain[k] * mix[p][k];
            }
            for (int k = 0; k < 3; k++) {
                regret[p][k] = std::max(0.0, regret[p][k] + gain[k] - mean);
            }
        }
    }
    std::vector<double> out;
    for (int k = 0; k < 3; k++) {
        out.push_back(total[0][k] / steps);
    }
    return out;
}
```

```rust
fn regret_matching(steps: i32) -> Vec<f64> {
    let mut regret: Vec<Vec<f64>> = vec![vec![1.0, 0.0, 0.0], vec![0.0, 1.0, 0.0]];
    let mut total = vec![vec![0.0_f64; 3]; 2];
    // 0 グー、1 チョキ、2 パー。勝てば +1
    let pay = vec![vec![0, 1, -1], vec![-1, 0, 1], vec![1, -1, 0]];
    for t in 0..steps {
        let mut mix: Vec<Vec<f64>> = vec![];
        for p in 0..2 {
            let mut s: f64 = 0.0;
            for &v in &regret[p as usize] {
                s += 0.0_f64.max(v);
            }
            let mut m: Vec<f64> = vec![];
            for &v in &regret[p as usize] {
                m.push(if s > 0.0 { 0.0_f64.max(v) / s } else { 1.0 / 3.0 });
            }
            mix.push(m.clone());
            for k in 0..3 {
                total[p as usize][k as usize] += m[k as usize];
            }
        }
        for p in 0..2 {
            let mut gain = vec![0.0_f64; 3];
            let mut mean: f64 = 0.0;
            for k in 0..3 {
                for j in 0..3 {
                    gain[k as usize] += pay[k as usize][j as usize] as f64 * mix[(1 - p) as usize][j as usize];
                }
                mean += gain[k as usize] * mix[p as usize][k as usize];
            }
            for k in 0..3 {
                regret[p as usize][k as usize] = 0.0_f64.max(regret[p as usize][k as usize] + gain[k as usize] - mean);
            }
        }
    }
    let mut out: Vec<f64> = vec![];
    for k in 0..3 {
        out.push(total[0][k as usize] / steps as f64);
    }
    out
}
```

```csharp
static List<double> RegretMatching(int steps)
{
    var regret = new List<List<double>> { new List<double> { 1.0, 0.0, 0.0 }, new List<double> { 0.0, 1.0, 0.0 } };
    List<List<double>> total = Enumerable.Range(0, 2).Select(_ => Enumerable.Repeat(0.0, 3).ToList()).ToList();
    // 0 グー、1 チョキ、2 パー。勝てば +1
    var pay = new List<List<int>> { new List<int> { 0, 1, -1 }, new List<int> { -1, 0, 1 }, new List<int> { 1, -1, 0 } };
    for (int t = 0; t < steps; t++)
    {
        var mix = new List<List<double>>();
        for (int p = 0; p < 2; p++)
        {
            double s = 0.0;
            foreach (double v in regret[p])
            {
                s += Math.Max(0.0, v);
            }
            var m = new List<double>();
            foreach (double v in regret[p])
            {
                m.Add(s > 0 ? Math.Max(0.0, v) / s : 1 / 3.0);
            }
            mix.Add(m);
            for (int k = 0; k < 3; k++)
            {
                total[p][k] += m[k];
            }
        }
        for (int p = 0; p < 2; p++)
        {
            List<double> gain = Enumerable.Repeat(0.0, 3).ToList();
            double mean = 0.0;
            for (int k = 0; k < 3; k++)
            {
                for (int j = 0; j < 3; j++)
                {
                    gain[k] += pay[k][j] * mix[1 - p][j];
                }
                mean += gain[k] * mix[p][k];
            }
            for (int k = 0; k < 3; k++)
            {
                regret[p][k] = Math.Max(0.0, regret[p][k] + gain[k] - mean);
            }
        }
    }
    var @out = new List<double>();
    for (int k = 0; k < 3; k++)
    {
        @out.Add(total[0][k] / steps);
    }
    return @out;
}
```
