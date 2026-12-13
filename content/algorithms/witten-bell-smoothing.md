---
name: ウィッテン＝ベル平滑化
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: 確率分布の計算 O(V)(語彙サイズ V)
summary: 「次に新しい種類の語が現れる確率」を種類数から見積もる平滑化。既知語は c/(N+T)、未知質量は T/(N+T) を背景分布で分ける。
---

## 概要

平滑化で未知語へ回すべき質量は、文脈によって違うはずである。すでに多様な語が現れている文脈では、次も新しい語が出やすい。逆に、同じ語ばかり繰り返す文脈では新しい語は出にくい。

ウィッテン＝ベル平滑化は、この**「新しい種類が現れる確率」自体をデータから見積もる**。もともとはテキスト圧縮の文脈で提案された考え方で、パラメータ調整なしに文脈ごとの未知質量が決まるのが特徴である。

## 仕組み

文脈における総カウントを `N`、出現した語の種類数を `T`、語 `w` のカウントを `c(w)` とする。

- 既知語: `P(w) = c(w) / (N + T)`
- 未知語全体の質量: `T / (N + T)`。これを背景分布の比で未出現語へ分ける

直感的には、「次に現れる語が、これまで見た `T` 種類のどれかである確率」と「新しい種類である確率」の比を `N : T` と見積もっている。種類数が多い文脈ほど未知質量が大きくなる。

## 特性・トレードオフ

- **パラメータ不要**: 割引量や補間重みの調整なしに、文脈ごとの未知質量が自動で決まる
- **解釈が明快**: 「新しい種類の出やすさ」という確率的な意味付けがある
- **既知語同士の比は最尤のまま**: 既知語の間ではカウント比がそのまま保たれ、低頻度語への追加の割引はない
- **使いどころ**: 圧縮・言語モデルの古典的な平滑化、未知質量の見積もりの考え方として

## 使うときの注意

- 未知質量の配分先は背景分布に依存する。実装例では、未出現語の背景確率が全て0の場合は均等に分け、未出現語自体がない場合は全体を正規化する(そのままでは合計が N/(N+T) になり1に届かない)
- 種類数が飽和する大きなデータでは `T/(N+T)` が小さくなり、未知語への配分が過小になることがある

## 実装例

```python
def witten_bell(counts: list[int], background: list[float]) -> list[float]:
    # 既知語は c / (N + T)、未知質量 T / (N + T) を背景分布の比で分ける
    total = sum(counts)
    types = sum(1 for c in counts if c > 0)
    unseen_bg = sum(bg for c, bg in zip(counts, background) if c == 0)
    unseen = sum(1 for c in counts if c == 0)
    probs = []
    for c, bg in zip(counts, background):
        if c > 0:
            probs.append(c / (total + types))
        elif unseen_bg > 0:
            probs.append(types / (total + types) * bg / unseen_bg)
        else:  # 背景が全て0なら未知質量を均等に分ける
            probs.append(types / (total + types) / unseen)
    # 未出現語がない場合は未知質量の行き先がないため正規化する
    norm = sum(probs)
    return [p / norm for p in probs] if norm > 0 else probs
```

```typescript
function wittenBell(counts: number[], background: number[]): number[] {
  // 既知語は c / (N + T)、未知質量 T / (N + T) を背景分布の比で分ける
  const total = counts.reduce((s, v) => s + v, 0);
  const types = counts.filter((c) => c > 0).length;
  const unseenBg = background
    .filter((_, i) => counts[i] === 0)
    .reduce((s, v) => s + v, 0);
  const unseen = counts.filter((c) => c === 0).length;
  const probs = counts.map((c, i) =>
    c > 0
      ? c / (total + types)
      : unseenBg > 0
        ? (types / (total + types)) * (background[i] / unseenBg)
        : types / (total + types) / unseen, // 背景が全て0なら均等に分ける
  );
  // 未出現語がない場合は未知質量の行き先がないため正規化する
  const norm = probs.reduce((s, v) => s + v, 0);
  return norm > 0 ? probs.map((p) => p / norm) : probs;
}
```

```cpp
#include <numeric>
#include <vector>
using namespace std;

vector<double> wittenBell(const vector<int>& counts,
                          const vector<double>& background) {
    // 既知語は c / (N + T)、未知質量 T / (N + T) を背景分布の比で分ける
    double total = accumulate(counts.begin(), counts.end(), 0.0);
    int types = 0, unseen = 0;
    double unseenBg = 0.0;
    for (size_t i = 0; i < counts.size(); i++) {
        if (counts[i] > 0) types++;
        else { unseen++; unseenBg += background[i]; }
    }
    vector<double> probs(counts.size());
    for (size_t i = 0; i < counts.size(); i++) {
        if (counts[i] > 0) probs[i] = counts[i] / (total + types);
        else if (unseenBg > 0)
            probs[i] = types / (total + types) * background[i] / unseenBg;
        else  // 背景が全て0なら未知質量を均等に分ける
            probs[i] = types / (total + types) / unseen;
    }
    // 未出現語がない場合は未知質量の行き先がないため正規化する
    double norm = accumulate(probs.begin(), probs.end(), 0.0);
    if (norm > 0) for (double& p : probs) p /= norm;
    return probs;
}
```

```rust
fn witten_bell(counts: &[i64], background: &[f64]) -> Vec<f64> {
    // 既知語は c / (N + T)、未知質量 T / (N + T) を背景分布の比で分ける
    let total: i64 = counts.iter().sum();
    let types = counts.iter().filter(|&&c| c > 0).count() as f64;
    let unseen_bg: f64 = counts
        .iter()
        .zip(background)
        .filter(|(&c, _)| c == 0)
        .map(|(_, &bg)| bg)
        .sum();
    let unseen = counts.iter().filter(|&&c| c == 0).count() as f64;
    let probs: Vec<f64> = counts
        .iter()
        .zip(background)
        .map(|(&c, &bg)| {
            if c > 0 {
                c as f64 / (total as f64 + types)
            } else if unseen_bg > 0.0 {
                types / (total as f64 + types) * bg / unseen_bg
            } else {
                // 背景が全て0なら未知質量を均等に分ける
                types / (total as f64 + types) / unseen
            }
        })
        .collect();
    // 未出現語がない場合は未知質量の行き先がないため正規化する
    let norm: f64 = probs.iter().sum();
    if norm > 0.0 {
        probs.iter().map(|p| p / norm).collect()
    } else {
        probs
    }
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

static List<double> WittenBell(List<int> counts, List<double> background)
{
    // 既知語は c / (N + T)、未知質量 T / (N + T) を背景分布の比で分ける
    double total = counts.Sum();
    int types = counts.Count(c => c > 0);
    int unseen = counts.Count(c => c == 0);
    double unseenBg = background.Where((bg, i) => counts[i] == 0).Sum();
    var probs = counts
        .Select((c, i) => c > 0
            ? c / (total + types)
            : unseenBg > 0
                ? types / (total + types) * background[i] / unseenBg
                : types / (total + types) / unseen) // 背景が全て0なら均等
        .ToList();
    // 未出現語がない場合は未知質量の行き先がないため正規化する
    double norm = probs.Sum();
    return norm > 0 ? probs.Select(p => p / norm).ToList() : probs;
}
```
