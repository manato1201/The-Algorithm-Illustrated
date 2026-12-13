---
name: ジェリネック＝マーサー平滑化
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: 確率分布の計算 O(V)(語彙サイズ V)
summary: n-gramの確率を、最尤推定と低次の背景分布の線形補間で作る平滑化。未出現の組み合わせにも背景分布の順序で確率が回る。
---

## 概要

n-gram言語モデルでは、文脈の後ろに現れた語のカウントから確率を見積もる。しかし訓練データに現れなかった組み合わせは最尤推定で確率0になり、文全体の確率まで0にしてしまう。これを避けるために確率を少しずつ割り引いて未知の組み合わせへ回すのが**平滑化**である。

ジェリネック＝マーサー平滑化は、その最も素直な形で、**高次の最尤推定と低次の背景分布を固定の重みで混ぜる**。もともと音声認識の言語モデルのために提案された考え方で、補間という発想自体は現在のモデルの混合にも通じている。

## 仕組み

文脈における語 `w` のカウントを `c(w)`、合計を `N`、背景分布(より短い文脈やユニグラム分布)を `P_bg(w)` とすると、

`P(w) = λ · c(w)/N + (1 - λ) · P_bg(w)`

- `λ` は0〜1の補間重みで、保持した開発データで尤度が最大になる値を選ぶのが標準的
- 未出現語(`c(w) = 0`)には `(1 - λ) · P_bg(w)` がそのまま付く
- 文脈ごとにカウントの量が違う場合は、`λ` を文脈依存にする拡張もある

## 特性・トレードオフ

- **単純で安定**: λ<1で背景分布が全語に正の確率を持つ限り、必ず正の確率が付き、合計も1に保たれる
- **割引が一律**: 頻度の高い語も低い語も同じ割合で割り引くため、「1回だけ現れた語はもっと割り引くべき」という直感には合わない。絶対割引やKneser-Neyはその改良にあたる
- **λの調整が要る**: データ量や文脈の長さで最適値が変わる
- **使いどころ**: n-gramモデルの基本形、補間の考え方を学ぶ入口として。実務ではより高性能な平滑化と比べられることが多い

## 使うときの注意

- 背景分布自体に0があると、未出現のその語は平滑化後も0のままになる(出現済みの語には最尤項が残る)。背景側も平滑化しておく
- `λ` を訓練データで選ぶと過学習する。必ず保持データで選ぶ

## 実装例

```python
def jelinek_mercer(counts: list[int], background: list[float],
                   lam: float) -> list[float]:
    # P = lam * 最尤推定 + (1 - lam) * 背景分布
    total = sum(counts)
    return [lam * (c / total) + (1 - lam) * bg
            for c, bg in zip(counts, background)]
```

```typescript
function jelinekMercer(
  counts: number[], background: number[], lam: number,
): number[] {
  // P = lam * 最尤推定 + (1 - lam) * 背景分布
  const total = counts.reduce((s, v) => s + v, 0);
  return counts.map((c, i) => lam * (c / total) + (1 - lam) * background[i]);
}
```

```cpp
#include <numeric>
#include <vector>
using namespace std;

vector<double> jelinekMercer(const vector<int>& counts,
                             const vector<double>& background, double lam) {
    // P = lam * 最尤推定 + (1 - lam) * 背景分布
    double total = accumulate(counts.begin(), counts.end(), 0.0);
    vector<double> probs(counts.size());
    for (size_t i = 0; i < counts.size(); i++)
        probs[i] = lam * (counts[i] / total) + (1 - lam) * background[i];
    return probs;
}
```

```rust
fn jelinek_mercer(counts: &[i64], background: &[f64], lam: f64) -> Vec<f64> {
    // P = lam * 最尤推定 + (1 - lam) * 背景分布
    let total: i64 = counts.iter().sum();
    counts
        .iter()
        .zip(background)
        .map(|(&c, &bg)| lam * (c as f64 / total as f64) + (1.0 - lam) * bg)
        .collect()
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

static List<double> JelinekMercer(List<int> counts, List<double> background,
                                  double lam)
{
    // P = lam * 最尤推定 + (1 - lam) * 背景分布
    double total = counts.Sum();
    return counts.Select((c, i) => lam * (c / total) + (1 - lam) * background[i])
                 .ToList();
}
```
