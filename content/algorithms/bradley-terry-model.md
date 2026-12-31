---
name: ブラッドリー・テリーモデル
category: 情報検索・ランキング
subcategory: スコアリング
complexity: "1 回が O(n²)"
summary: 「どちらがよいか」の勝ち負けだけから、それぞれの強さを数で求める。
---

## 概要

10 点満点で点を付けてもらうと、人によって甘い辛いがある。2 つを比べるだけなら、だれでも答えやすい。勝つ確率を「自分の強さ ÷ 2 つの強さの合計」と考えると、勝敗の表から強さが逆算できる。いまは文章を作る AI の比べ合いにも使われる(1952 年)。

## 仕組み

1. 全員の強さを同じ値から始める
2. 強さ = 勝った数 ÷ Σ(対戦数 ÷ 2 人の強さの合計)で直す
3. 変わらなくなるまでくり返す

## 特性・トレードオフ

- **収束**: 必ず 1 つの答えに近づく
- **逐次版**: 1 試合ごとに直すのがイロレーティング

## 実装例

`bradleyTerry([[0,7,8,9],[3,0,6,7],[2,4,0,6],[1,3,4,0]],8)` の結果は `[0.557,0.2176,0.1388,0.0866]`(図と同じ入力)。

```python
def bradley_terry(win: list[list[int]], rounds: int) -> list[float]:
    n = len(win)
    power = [1 / n] * n
    for k in range(rounds):
        next_: list[float] = []
        total = 0.0
        for i in range(n):
            won = 0
            base = 0.0
            for j in range(n):
                if i == j:
                    continue
                won += win[i][j]
                base += (win[i][j] + win[j][i]) / (power[i] + power[j])
            next_.append(won / base)
            total += won / base
        for i in range(n):
            next_[i] /= total
        power = next_
    return power
```

```typescript
function bradleyTerry(win: number[][], rounds: number): number[] {
  const n = win.length;
  let power: number[] = Array<number>(n).fill(1 / n);
  for (let k = 0; k < rounds; k++) {
    const next: number[] = [];
    let total = 0.0;
    for (let i = 0; i < n; i++) {
      let won = 0;
      let base = 0.0;
      for (let j = 0; j < n; j++) {
        if (i === j) {
          continue;
        }
        won += win[i][j];
        base += (win[i][j] + win[j][i]) / (power[i] + power[j]);
      }
      next.push(won / base);
      total += won / base;
    }
    for (let i = 0; i < n; i++) {
      next[i] /= total;
    }
    power = next;
  }
  return power;
}
```

```cpp
#include <vector>

std::vector<double> bradleyTerry(const std::vector<std::vector<int>>& win, int rounds) {
    int n = (int)win.size();
    std::vector<double> power(n, (double)1 / n);
    for (int k = 0; k < rounds; k++) {
        std::vector<double> next;
        double total = 0.0;
        for (int i = 0; i < n; i++) {
            int won = 0;
            double base = 0.0;
            for (int j = 0; j < n; j++) {
                if (i == j) {
                    continue;
                }
                won += win[i][j];
                base += (win[i][j] + win[j][i]) / (power[i] + power[j]);
            }
            next.push_back(won / base);
            total += won / base;
        }
        for (int i = 0; i < n; i++) {
            next[i] /= total;
        }
        power = next;
    }
    return power;
}
```

```rust
fn bradley_terry(win: &[Vec<i32>], rounds: i32) -> Vec<f64> {
    let n = win.len() as i32;
    let mut power = vec![1.0 / n as f64; n as usize];
    for k in 0..rounds {
        let mut next: Vec<f64> = vec![];
        let mut total: f64 = 0.0;
        for i in 0..n {
            let mut won: i32 = 0;
            let mut base: f64 = 0.0;
            for j in 0..n {
                if i == j {
                    continue;
                }
                won += win[i as usize][j as usize];
                base += (win[i as usize][j as usize] + win[j as usize][i as usize]) as f64 / (power[i as usize] + power[j as usize]);
            }
            next.push(won as f64 / base);
            total += won as f64 / base;
        }
        for i in 0..n {
            next[i as usize] /= total;
        }
        power = next.clone();
    }
    power
}
```

```csharp
static List<double> BradleyTerry(List<List<int>> win, int rounds)
{
    int n = win.Count;
    List<double> power = Enumerable.Repeat((double)1 / n, n).ToList();
    for (int k = 0; k < rounds; k++)
    {
        var next = new List<double>();
        double total = 0.0;
        for (int i = 0; i < n; i++)
        {
            int won = 0;
            double @base = 0.0;
            for (int j = 0; j < n; j++)
            {
                if (i == j)
                {
                    continue;
                }
                won += win[i][j];
                @base += (win[i][j] + win[j][i]) / (power[i] + power[j]);
            }
            next.Add(won / @base);
            total += won / @base;
        }
        for (int i = 0; i < n; i++)
        {
            next[i] /= total;
        }
        power = next;
    }
    return power;
}
```
