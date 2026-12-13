---
name: ロッキオの関連性フィードバック
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O((関連文書数 + 非関連文書数)・次元数)
summary: 検索結果への「関連する/しない」という判定を使い、クエリベクトルを関連文書の重心へ寄せ、非関連文書の重心から遠ざけて書き換える方法。
---

## 概要

検索の難しさの多くは、利用者が自分の欲しいものを言葉で正確に表せないことにある。だが、検索結果を見せれば「これは近い、これは違う」と判定できる。関連性フィードバックは、この判定を検索式の改善に使う枠組みである。

ロッキオの方法は、ベクトル空間モデルでこれを実現する。**クエリベクトルを、関連文書の重心方向へ動かし、非関連文書の重心からは遠ざける**。元のクエリになかった語が関連文書から取り込まれるため、語彙の不一致(vocabulary mismatch)への対策にもなる。

## 仕組み

クエリベクトル `q`、関連文書の重心 `c_rel`、非関連文書の重心 `c_non` に対して、

`q' = α·q + β·c_rel - γ·c_non`

- `α, β, γ` は元のクエリ・関連・非関連の重み。関連を重視し非関連を弱めに引く設定が多い
- 負になった成分は0にクリップする(負の語の重みは通常扱わない)
- 次回検索は `q'` と文書ベクトルの類似度(コサインなど)で順位付ける

もともとは「関連文書と非関連文書を分ける最適なクエリ」を求める考え方から導かれた更新式である。

## 特性・トレードオフ

- **語彙の拡張**: 利用者が思いつかなかった語を関連文書から取り込める
- **判定への依存**: 関連判定が少ない・偏っていると、クエリが意図から drift していくことがある
- **重みの調整**: `α, β, γ` のバランスで挙動が変わる。非関連の引きすぎは有用な語まで消す
- **使いどころ**: 対話的検索、疑似関連性フィードバック(上位文書を関連とみなす自動版)の基礎として

## 使うときの注意

- 上位文書を自動で関連とみなす疑似フィードバックでは、最初の検索が悪いと誤りが増幅される
- 文書ベクトルとクエリベクトルの正規化の有無で重心の効き方が変わる。実装例は素の重みベクトルを前提にし、関連・非関連文書がどちらも1件以上あることを想定している(片方だけの場合はその項を落とす)

## 実装例

```python
def rocchio(query: list[float], relevant: list[list[float]],
            nonrelevant: list[list[float]],
            alpha: float, beta: float, gamma: float) -> list[float]:
    # q' = alpha*q + beta*関連重心 - gamma*非関連重心(負は0にクリップ)
    def centroid(docs: list[list[float]]) -> list[float]:
        return [sum(d[i] for d in docs) / len(docs) for i in range(len(query))]

    rel = centroid(relevant)
    non = centroid(nonrelevant)
    return [max(0.0, alpha * query[i] + beta * rel[i] - gamma * non[i])
            for i in range(len(query))]
```

```typescript
function rocchio(
  query: number[], relevant: number[][], nonrelevant: number[][],
  alpha: number, beta: number, gamma: number,
): number[] {
  // q' = alpha*q + beta*関連重心 - gamma*非関連重心(負は0にクリップ)
  const centroid = (docs: number[][]): number[] =>
    query.map((_, i) => docs.reduce((s, d) => s + d[i], 0) / docs.length);
  const rel = centroid(relevant);
  const non = centroid(nonrelevant);
  return query.map((q, i) =>
    Math.max(0, alpha * q + beta * rel[i] - gamma * non[i]),
  );
}
```

```cpp
#include <algorithm>
#include <vector>
using namespace std;

vector<double> rocchio(const vector<double>& query,
                       const vector<vector<double>>& relevant,
                       const vector<vector<double>>& nonrelevant,
                       double alpha, double beta, double gamma) {
    // q' = alpha*q + beta*関連重心 - gamma*非関連重心(負は0にクリップ)
    auto centroid = [&](const vector<vector<double>>& docs) {
        vector<double> c(query.size(), 0.0);
        for (auto& d : docs)
            for (size_t i = 0; i < query.size(); i++) c[i] += d[i];
        for (double& v : c) v /= (double)docs.size();
        return c;
    };
    vector<double> rel = centroid(relevant);
    vector<double> non = centroid(nonrelevant);
    vector<double> next(query.size());
    for (size_t i = 0; i < query.size(); i++)
        next[i] = max(0.0, alpha * query[i] + beta * rel[i] - gamma * non[i]);
    return next;
}
```

```rust
fn rocchio(
    query: &[f64],
    relevant: &[Vec<f64>],
    nonrelevant: &[Vec<f64>],
    alpha: f64,
    beta: f64,
    gamma: f64,
) -> Vec<f64> {
    // q' = alpha*q + beta*関連重心 - gamma*非関連重心(負は0にクリップ)
    let centroid = |docs: &[Vec<f64>]| -> Vec<f64> {
        (0..query.len())
            .map(|i| docs.iter().map(|d| d[i]).sum::<f64>() / docs.len() as f64)
            .collect()
    };
    let rel = centroid(relevant);
    let non = centroid(nonrelevant);
    (0..query.len())
        .map(|i| (alpha * query[i] + beta * rel[i] - gamma * non[i]).max(0.0))
        .collect()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static List<double> Rocchio(List<double> query,
                            List<List<double>> relevant,
                            List<List<double>> nonrelevant,
                            double alpha, double beta, double gamma)
{
    // q' = alpha*q + beta*関連重心 - gamma*非関連重心(負は0にクリップ)
    List<double> Centroid(List<List<double>> docs) =>
        query.Select((_, i) => docs.Sum(d => d[i]) / docs.Count).ToList();
    var rel = Centroid(relevant);
    var non = Centroid(nonrelevant);
    return query
        .Select((q, i) => Math.Max(0.0, alpha * q + beta * rel[i] - gamma * non[i]))
        .ToList();
}
```
