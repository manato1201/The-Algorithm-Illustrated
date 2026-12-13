---
name: ROC曲線とAUC
category: 機械学習
subcategory: 教師あり学習
complexity: 実装例は O(P・Q)(陽性 P 件・陰性 Q 件のペア数え上げ)。閾値走査なら全件数 M に対して O(M log M)
summary: スコアの閾値を動かしたときの真陽性率と偽陽性率の軌跡がROC曲線、その下の面積AUCは閾値に依らない分類性能の指標になる。
---

## 概要

多くの分類器は、ラベルそのものではなくスコア(陽性らしさ)を出す。最終判定には閾値が要るが、閾値の選び方で適合率も再現率も変わるため、特定の閾値での指標だけではモデル自体の良し悪しを比べにくい。

ROC曲線は、**閾値を全範囲で動かしたときの真陽性率(TPR)と偽陽性率(FPR)の組み合わせの軌跡**である。その下の面積AUCは、閾値に依らない1つの数値としてモデル同士を比較できる。もともとは信号検出の分野で使われていた考え方である。

## 仕組み

スコアの高い順に閾値を下げていくと、陽性と判定される件数が増え、(FPR, TPR)の点が右上へ移動する。この軌跡がROC曲線で、左上に張り付くほど良い分類器である。

- **AUC** は曲線の下の面積。台形近似で計算できる
- AUCには確率的な解釈がある: **ランダムな陽性1件がランダムな陰性1件より高いスコアになる確率**に等しい(同点は0.5と数える)。実装例はこのペア数え上げで計算している
- 偶然の分類器は対角線になりAUC=0.5、完全な分離ではAUC=1。AUC<0.5は偶然より悪く、スコアの向きが逆になっていることを示唆する

## 特性・トレードオフ

- **閾値に依らない**: スコアの順序付けの良さそのものを測るため、運用閾値を決める前のモデル比較に向く
- **較正は測れない**: スコアが確率として正しいかはAUCに現れない。確率の質は対数損失などで別に評価する
- **不均衡データでの注意**: 陰性が圧倒的に多い場合、FPRの小さな変化が大量の誤検出を意味してもAUCは高く見える。適合率-再現率曲線の併用が検討される
- **使いどころ**: 二値分類モデルの比較、異常検知や医療検査の性能評価

## 使うときの注意

- AUCが高くても、運用する閾値での適合率・再現率が要件を満たすとは限らない。最終的には閾値での混同行列も確認する
- 同点スコアの扱い(0.5と数える)で値が変わるため、実装間で比較する際は揃える

## 実装例

```python
def roc_auc(scores: list[float], labels: list[int]) -> float:
    # AUC = 陽性が陰性より高いスコアになるペアの割合(同点は0.5)
    positives = [s for s, y in zip(scores, labels) if y == 1]
    negatives = [s for s, y in zip(scores, labels) if y == 0]
    wins = 0.0
    for p in positives:
        for n in negatives:
            if p > n:
                wins += 1.0
            elif p == n:
                wins += 0.5
    return wins / (len(positives) * len(negatives))
```

```typescript
function rocAuc(scores: number[], labels: number[]): number {
  // AUC = 陽性が陰性より高いスコアになるペアの割合(同点は0.5)
  const positives = scores.filter((_, i) => labels[i] === 1);
  const negatives = scores.filter((_, i) => labels[i] === 0);
  let wins = 0;
  for (const p of positives) {
    for (const n of negatives) {
      if (p > n) wins += 1;
      else if (p === n) wins += 0.5;
    }
  }
  return wins / (positives.length * negatives.length);
}
```

```cpp
#include <vector>
using namespace std;

double rocAuc(const vector<double>& scores, const vector<int>& labels) {
    // AUC = 陽性が陰性より高いスコアになるペアの割合(同点は0.5)
    vector<double> positives, negatives;
    for (size_t i = 0; i < scores.size(); i++)
        (labels[i] == 1 ? positives : negatives).push_back(scores[i]);
    double wins = 0.0;
    for (double p : positives)
        for (double n : negatives) {
            if (p > n) wins += 1.0;
            else if (p == n) wins += 0.5;
        }
    return wins / ((double)positives.size() * (double)negatives.size());
}
```

```rust
fn roc_auc(scores: &[f64], labels: &[i64]) -> f64 {
    // AUC = 陽性が陰性より高いスコアになるペアの割合(同点は0.5)
    let positives: Vec<f64> = scores
        .iter()
        .zip(labels)
        .filter(|(_, &y)| y == 1)
        .map(|(&s, _)| s)
        .collect();
    let negatives: Vec<f64> = scores
        .iter()
        .zip(labels)
        .filter(|(_, &y)| y == 0)
        .map(|(&s, _)| s)
        .collect();
    let mut wins = 0.0;
    for &p in &positives {
        for &n in &negatives {
            if p > n {
                wins += 1.0;
            } else if p == n {
                wins += 0.5;
            }
        }
    }
    wins / (positives.len() * negatives.len()) as f64
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

static double RocAuc(List<double> scores, List<int> labels)
{
    // AUC = 陽性が陰性より高いスコアになるペアの割合(同点は0.5)
    var positives = scores.Where((s, i) => labels[i] == 1).ToList();
    var negatives = scores.Where((s, i) => labels[i] == 0).ToList();
    double wins = 0.0;
    foreach (double p in positives)
        foreach (double n in negatives)
        {
            if (p > n) wins += 1.0;
            else if (p == n) wins += 0.5;
        }
    return wins / (positives.Count * negatives.Count);
}
```
