---
name: 負例サンプリング
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: "1 組が O(負例の数)"
summary: 本物の組は近づけ、でたらめな組は遠ざけるだけで、言葉のベクトルを速く学ぶ。
---

## 概要

言葉の続きを当てる学習では、答え合わせのたびに何万語もの確率を計算しなければならない。2013 年、ミコロフたちは「この組は本物か、でたらめか」を見分ける問題に変えた。本物 1 つと、でたらめ数個だけを計算すればよくなり、何十億語でも学べるようになった。

## 仕組み

1. 文章で近くに出た 2 語を、本物の組とする
2. 適当に選んだ言葉を、にせ物の組として数個用意する
3. 本物は内積が大きく、にせ物は小さくなるようにベクトルを動かす

## 特性・トレードオフ

- **計算量**: 語彙の数によらず、1 組につき負例の数だけ
- **選び方**: 出やすさの 3/4 乗に比例して選ぶとよい

## 実装例

`negativeSampling([[0,1],[2,3],[0,1],[2,3]],[3,1],30)` の結果は `[[1.7034,-1.1852],[0,0],[-1.4041,1.528],[0,0],[1.5709,-1.3509],[-1.5458,1.3795]]`(図と同じ入力)。

```python
import math

def negative_sampling(pair: list[list[int]], fake: list[int], rounds: int) -> list[list[float]]:
    # 0〜3 が「中心」側の言葉、4 と 5 が「相手」側の言葉(1 → 4、3 → 5)
    v = [[0.3, 0.1], [0.0, 0.0], [0.1, 0.3], [0.0, 0.0], [0.2, -0.2], [-0.2, 0.2]]
    rate = 0.5
    for t in range(rounds):
        p = pair[t % len(pair)]
        c = p[0]
        good = 4 if p[1] == 1 else 5
        bad = 5 if fake[t % len(fake)] == 3 else 4
        for o in [good, bad]:
            want = 1 if o == good else 0
            dot = v[c][0] * v[o][0] + v[c][1] * v[o][1]
            g = rate * (want - 1 / (1 + math.exp(-dot)))
            for k in range(2):
                a = v[c][k]
                b = v[o][k]
                v[c][k] = a + g * b
                v[o][k] = b + g * a
    return v
```

```typescript
function negativeSampling(pair: number[][], fake: number[], rounds: number): number[][] {
  // 0〜3 が「中心」側の言葉、4 と 5 が「相手」側の言葉(1 → 4、3 → 5)
  const v: number[][] = [[0.3, 0.1], [0.0, 0.0], [0.1, 0.3], [0.0, 0.0], [0.2, -0.2], [-0.2, 0.2]];
  const rate = 0.5;
  for (let t = 0; t < rounds; t++) {
    const p = pair[t % pair.length];
    const c = p[0];
    const good = p[1] === 1 ? 4 : 5;
    const bad = fake[t % fake.length] === 3 ? 5 : 4;
    for (const o of [good, bad]) {
      const want = o === good ? 1 : 0;
      const dot = v[c][0] * v[o][0] + v[c][1] * v[o][1];
      const g = rate * (want - 1 / (1 + Math.exp(-dot)));
      for (let k = 0; k < 2; k++) {
        const a = v[c][k];
        const b = v[o][k];
        v[c][k] = a + g * b;
        v[o][k] = b + g * a;
      }
    }
  }
  return v;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> negativeSampling(const std::vector<std::vector<int>>& pair, const std::vector<int>& fake, int rounds) {
    // 0〜3 が「中心」側の言葉、4 と 5 が「相手」側の言葉(1 → 4、3 → 5)
    std::vector<std::vector<double>> v = {std::vector<double>{0.3, 0.1}, std::vector<double>{0.0, 0.0}, std::vector<double>{0.1, 0.3}, std::vector<double>{0.0, 0.0}, std::vector<double>{0.2, -0.2}, std::vector<double>{-0.2, 0.2}};
    double rate = 0.5;
    for (int t = 0; t < rounds; t++) {
        std::vector<int> p = pair[t % (int)pair.size()];
        int c = p[0];
        int good = p[1] == 1 ? 4 : 5;
        int bad = fake[t % (int)fake.size()] == 3 ? 5 : 4;
        for (int o : std::vector<int>{good, bad}) {
            int want = o == good ? 1 : 0;
            double dot = v[c][0] * v[o][0] + v[c][1] * v[o][1];
            double g = rate * (want - 1 / (1 + std::exp(-dot)));
            for (int k = 0; k < 2; k++) {
                double a = v[c][k];
                double b = v[o][k];
                v[c][k] = a + g * b;
                v[o][k] = b + g * a;
            }
        }
    }
    return v;
}
```

```rust
fn negative_sampling(pair: &[Vec<i32>], fake: &[i32], rounds: i32) -> Vec<Vec<f64>> {
    // 0〜3 が「中心」側の言葉、4 と 5 が「相手」側の言葉(1 → 4、3 → 5)
    let mut v: Vec<Vec<f64>> = vec![vec![0.3, 0.1], vec![0.0, 0.0], vec![0.1, 0.3], vec![0.0, 0.0], vec![0.2, -0.2], vec![-0.2, 0.2]];
    let rate = 0.5;
    for t in 0..rounds {
        let p = pair[(t % pair.len() as i32) as usize].clone();
        let c = p[0];
        let good = if p[1] == 1 { 4 } else { 5 };
        let bad = if fake[(t % fake.len() as i32) as usize] == 3 { 5 } else { 4 };
        for o in vec![good, bad] {
            let want = if o == good { 1 } else { 0 };
            let dot = v[c as usize][0] * v[o as usize][0] + v[c as usize][1] * v[o as usize][1];
            let g = rate * (want as f64 - 1.0 / (1.0 + (-dot).exp()));
            for k in 0..2 {
                let a = v[c as usize][k as usize];
                let b = v[o as usize][k as usize];
                v[c as usize][k as usize] = a + g * b;
                v[o as usize][k as usize] = b + g * a;
            }
        }
    }
    v
}
```

```csharp
static List<List<double>> NegativeSampling(List<List<int>> pair, List<int> fake, int rounds)
{
    // 0〜3 が「中心」側の言葉、4 と 5 が「相手」側の言葉(1 → 4、3 → 5)
    var v = new List<List<double>> { new List<double> { 0.3, 0.1 }, new List<double> { 0.0, 0.0 }, new List<double> { 0.1, 0.3 }, new List<double> { 0.0, 0.0 }, new List<double> { 0.2, -0.2 }, new List<double> { -0.2, 0.2 } };
    double rate = 0.5;
    for (int t = 0; t < rounds; t++)
    {
        List<int> p = pair[t % pair.Count];
        int c = p[0];
        int good = p[1] == 1 ? 4 : 5;
        int bad = fake[t % fake.Count] == 3 ? 5 : 4;
        foreach (int o in new List<int> { good, bad }) {
            int want = o == good ? 1 : 0;
            double dot = v[c][0] * v[o][0] + v[c][1] * v[o][1];
            double g = rate * (want - 1 / (1 + Math.Exp(-dot)));
            for (int k = 0; k < 2; k++)
            {
                double a = v[c][k];
                double b = v[o][k];
                v[c][k] = a + g * b;
                v[o][k] = b + g * a;
            }
        }
    }
    return v;
}
```
