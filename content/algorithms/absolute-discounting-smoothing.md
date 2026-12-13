---
name: 絶対割引平滑化
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: 確率分布の計算 O(V)(語彙サイズ V)
summary: 観測された語のカウントから一定量Dを差し引き、回収した質量を背景分布へ回す平滑化。頻度の低い語ほど相対的に大きく割り引かれる。
---

## 概要

平滑化では、観測された組み合わせの確率を削って未知の組み合わせへ回す。削り方には大きく2つの考え方がある。割合で削る方法と、**カウントから一定量を差し引く**方法である。

絶対割引平滑化は後者で、各語のカウントから割引量 `D`(0.75前後がよく使われる)を一律に引く。頻度100の語にとって0.75はわずかだが、頻度1の語にとっては大半が削られる。**「1回だけ見たものは当てにならない」という直感**をそのまま式にした形になっている。

## 仕組み

文脈における語 `w` のカウントを `c(w)`、合計を `N`、出現した語の種類数を `T`、背景分布を `P_bg(w)` とすると、補間型は

`P(w) = max(c(w) - D, 0) / N + λ · P_bg(w)`、ただし `λ = D · T / N`(D≦1で、出現した全語からDずつ回収できる場合。D>1ではこのλでは合計が1にならない)

- 第1項が割引後の最尤推定。未出現語と、割引で0になった語は第2項だけが残る
- `λ` は「種類ごとにDずつ回収した総量」を表し、確率の合計が1になるよう決まる
- 背景分布に継続確率を使うとKneser-Ney平滑化に発展する

## 特性・トレードオフ

- **頻度に応じた割引**: 低頻度語を強く、高頻度語を弱く割り引く性質が、経験的に良い平滑化の条件に合う
- **パラメータが1つ**: `D` の調整だけで済み、文脈ごとの種類数から回収量が自動で決まる
- **背景分布の質に依存**: 回した質量の配分は背景分布任せなので、その作り方で性能が変わる
- **使いどころ**: n-gram平滑化の実用形、Kneser-Neyを理解する前段として

## 使うときの注意

- `D` は1以下に取るのが前提で(D=1では頻度1の語の第1項が0になる)、頻度1の語を残すかどうかは `D` の値で決まる
- 総カウント `N` に対して種類数 `T` が小さい文脈では回収量 `λ = D·T/N` も小さくなり、未知語への配分が少なくなる

## 実装例

```python
def absolute_discounting(counts: list[int], background: list[float],
                         discount: float) -> list[float]:
    # max(c - D, 0) / N + (D * 種類数 / N) * 背景分布
    total = sum(counts)
    types = sum(1 for c in counts if c > 0)
    lam = discount * types / total
    return [max(c - discount, 0.0) / total + lam * bg
            for c, bg in zip(counts, background)]
```

```typescript
function absoluteDiscounting(
  counts: number[], background: number[], discount: number,
): number[] {
  // max(c - D, 0) / N + (D * 種類数 / N) * 背景分布
  const total = counts.reduce((s, v) => s + v, 0);
  const types = counts.filter((c) => c > 0).length;
  const lam = (discount * types) / total;
  return counts.map(
    (c, i) => Math.max(c - discount, 0) / total + lam * background[i],
  );
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

vector<double> absoluteDiscounting(const vector<int>& counts,
                                   const vector<double>& background,
                                   double discount) {
    // max(c - D, 0) / N + (D * 種類数 / N) * 背景分布
    double total = accumulate(counts.begin(), counts.end(), 0.0);
    int types = (int)count_if(counts.begin(), counts.end(),
                              [](int c) { return c > 0; });
    double lam = discount * types / total;
    vector<double> probs(counts.size());
    for (size_t i = 0; i < counts.size(); i++)
        probs[i] = max(counts[i] - discount, 0.0) / total + lam * background[i];
    return probs;
}
```

```rust
fn absolute_discounting(
    counts: &[i64],
    background: &[f64],
    discount: f64,
) -> Vec<f64> {
    // max(c - D, 0) / N + (D * 種類数 / N) * 背景分布
    let total: i64 = counts.iter().sum();
    let types = counts.iter().filter(|&&c| c > 0).count();
    let lam = discount * types as f64 / total as f64;
    counts
        .iter()
        .zip(background)
        .map(|(&c, &bg)| (c as f64 - discount).max(0.0) / total as f64 + lam * bg)
        .collect()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static List<double> AbsoluteDiscounting(List<int> counts,
                                        List<double> background,
                                        double discount)
{
    // max(c - D, 0) / N + (D * 種類数 / N) * 背景分布
    double total = counts.Sum();
    int types = counts.Count(c => c > 0);
    double lam = discount * types / total;
    return counts
        .Select((c, i) => Math.Max(c - discount, 0.0) / total + lam * background[i])
        .ToList();
}
```
