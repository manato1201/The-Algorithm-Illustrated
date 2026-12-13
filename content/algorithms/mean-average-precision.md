---
name: 平均適合率の平均(MAP)
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(クエリ数・評価深さ)
summary: 関連文書が現れる各順位での適合率を平均したAPを、クエリ全体でさらに平均するランキング評価指標。関連文書全体の並びの良さを1つの数値にする。
---

## 概要

検索システムの良し悪しは、1件のクエリの結果だけでは判断できない。クエリごとに難しさが違うため、多数のクエリで評価して平均する必要がある。また、関連文書が何位に現れたかという「並び」そのものを評価したい。

MAP(Mean Average Precision)は、そのための標準的な指標である。**関連文書が現れるたびにその時点の適合率を記録し、その平均(AP)をクエリごとに求め、最後にクエリ全体で平均する**。関連文書が上位に固まるほど大きくなる。

## 仕組み

1クエリ分のランキングについて、関連判定(1=関連)を上から走査する。

- 順位 k までの適合率 `P@k = (k位までの関連件数) / k`
- **AP** = 関連文書が現れた順位での `P@k` の合計 ÷ 関連文書の総数
- **MAP** = 全クエリのAPの平均

分母の「関連文書の総数」は、ランキング内に現れた件数ではなく、コレクション全体の関連総数を使うのが本来の定義である(実装例では、与えられたランキング内の関連総数で割っている)。

## 特性・トレードオフ

- **並び全体を見る**: 最初の1件だけでなく、関連文書すべての位置が評価に効く
- **解釈しやすい**: 0〜1の値で、システム間の比較や改善の確認に使いやすい
- **関連度の段階を扱えない**: 二値判定が前提で、「とても関連」と「少し関連」の差は付かない。段階評価にはNDCGが向く
- **使いどころ**: 情報検索の標準評価、ランキングモデルの比較実験

## 使うときの注意

- 評価深さ(何位まで見るか)で値が変わる。システム間比較では深さと関連総数の定義を揃える
- 関連文書が1件もないクエリの扱い(除外するか0とするか)で平均が変わるため、定義を明示する

## 実装例

```python
def mean_average_precision(rankings: list[list[int]]) -> float:
    # 各クエリのAP(関連位置での適合率の平均)を、クエリ全体で平均する
    aps = []
    for rel in rankings:
        total_relevant = sum(rel)
        if total_relevant == 0:
            continue
        hits = 0
        acc = 0.0
        for k, v in enumerate(rel):
            if v == 1:
                hits += 1
                acc += hits / (k + 1)
        aps.append(acc / total_relevant)
    return sum(aps) / len(aps) if aps else 0.0
```

```typescript
function meanAveragePrecision(rankings: number[][]): number {
  // 各クエリのAP(関連位置での適合率の平均)を、クエリ全体で平均する
  const aps: number[] = [];
  for (const rel of rankings) {
    const totalRelevant = rel.reduce((s, v) => s + v, 0);
    if (totalRelevant === 0) continue;
    let hits = 0;
    let acc = 0;
    rel.forEach((v, k) => {
      if (v === 1) {
        hits++;
        acc += hits / (k + 1);
      }
    });
    aps.push(acc / totalRelevant);
  }
  return aps.length > 0 ? aps.reduce((s, v) => s + v, 0) / aps.length : 0;
}
```

```cpp
#include <numeric>
#include <vector>
using namespace std;

double meanAveragePrecision(const vector<vector<int>>& rankings) {
    // 各クエリのAP(関連位置での適合率の平均)を、クエリ全体で平均する
    vector<double> aps;
    for (auto& rel : rankings) {
        int totalRelevant = accumulate(rel.begin(), rel.end(), 0);
        if (totalRelevant == 0) continue;
        int hits = 0;
        double acc = 0.0;
        for (size_t k = 0; k < rel.size(); k++) {
            if (rel[k] == 1) {
                hits++;
                acc += (double)hits / (double)(k + 1);
            }
        }
        aps.push_back(acc / totalRelevant);
    }
    if (aps.empty()) return 0.0;
    return accumulate(aps.begin(), aps.end(), 0.0) / (double)aps.size();
}
```

```rust
fn mean_average_precision(rankings: &[Vec<i64>]) -> f64 {
    // 各クエリのAP(関連位置での適合率の平均)を、クエリ全体で平均する
    let mut aps = Vec::new();
    for rel in rankings {
        let total_relevant: i64 = rel.iter().sum();
        if total_relevant == 0 {
            continue;
        }
        let mut hits = 0i64;
        let mut acc = 0.0;
        for (k, &v) in rel.iter().enumerate() {
            if v == 1 {
                hits += 1;
                acc += hits as f64 / (k + 1) as f64;
            }
        }
        aps.push(acc / total_relevant as f64);
    }
    if aps.is_empty() {
        0.0
    } else {
        aps.iter().sum::<f64>() / aps.len() as f64
    }
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

static double MeanAveragePrecision(List<List<int>> rankings)
{
    // 各クエリのAP(関連位置での適合率の平均)を、クエリ全体で平均する
    var aps = new List<double>();
    foreach (var rel in rankings)
    {
        int totalRelevant = rel.Sum();
        if (totalRelevant == 0) continue;
        int hits = 0;
        double acc = 0.0;
        for (int k = 0; k < rel.Count; k++)
        {
            if (rel[k] == 1)
            {
                hits++;
                acc += (double)hits / (k + 1);
            }
        }
        aps.Add(acc / totalRelevant);
    }
    return aps.Count > 0 ? aps.Average() : 0.0;
}
```
