---
name: 平均逆順位(MRR)
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(クエリ数・評価深さ)
summary: 最初の関連文書が何位に現れたかの逆数をクエリ全体で平均する評価指標。「答えが1件見つかればよい」検索の評価に向く。
---

## 概要

質問応答やナビゲーション型の検索では、利用者が求めるのは関連文書の山ではなく、**最初の正解がどれだけ早く現れるか**である。2件目以降の関連文書は、体験上ほとんど意味を持たない。

MRR(Mean Reciprocal Rank)は、この観点をそのまま指標にしたものである。クエリごとに最初の関連文書の順位の逆数(RR)を取り、全体で平均する。1位なら1、2位なら0.5、見つからなければ0になる。

## 仕組み

- **RR(逆順位)**: 最初の関連文書が順位 r にあれば `1/r`、評価深さ以内になければ0
- **MRR**: 全クエリのRRの平均
- 逆数を取ることで、1位から2位への後退(1→0.5)が、10位から11位への後退(0.1→約0.09)より重く数えられる

関連文書全体の並びを見るMAPとは対照的に、MRRは最初の1件だけを見る。どちらが適切かはタスクの性質で決まる。

## 特性・トレードオフ

- **タスクに合えば鋭い**: 質問応答、既知項目検索、音声アシスタントの回答提示など、1件で完結する場面の評価に合う
- **2件目以降を無視する**: 関連文書が豊富に並んでいるかは評価できない。網羅性が要るタスクではMAPやNDCGと併用する
- **見つからないクエリが0になる**: 評価深さの外にある正解は「なし」と同じ扱いになるため、深さの定義が重要
- **使いどころ**: QA・対話システム、レコメンドの最初の的中評価など

## 使うときの注意

- 評価深さを変えると値が変わる。比較の際は深さを揃えて明示する
- 関連判定が二値である前提。段階的な関連度を扱いたい場合はNDCGなどを検討する

## 実装例

```python
def mean_reciprocal_rank(rankings: list[list[int]]) -> float:
    # 最初の関連文書の順位の逆数を、クエリ全体で平均する
    total = 0.0
    for rel in rankings:
        for k, v in enumerate(rel):
            if v == 1:
                total += 1.0 / (k + 1)
                break
    return total / len(rankings) if rankings else 0.0
```

```typescript
function meanReciprocalRank(rankings: number[][]): number {
  // 最初の関連文書の順位の逆数を、クエリ全体で平均する
  let total = 0;
  for (const rel of rankings) {
    const first = rel.indexOf(1);
    if (first !== -1) total += 1 / (first + 1);
  }
  return rankings.length > 0 ? total / rankings.length : 0;
}
```

```cpp
#include <vector>
using namespace std;

double meanReciprocalRank(const vector<vector<int>>& rankings) {
    // 最初の関連文書の順位の逆数を、クエリ全体で平均する
    double total = 0.0;
    for (auto& rel : rankings) {
        for (size_t k = 0; k < rel.size(); k++) {
            if (rel[k] == 1) {
                total += 1.0 / (double)(k + 1);
                break;
            }
        }
    }
    return rankings.empty() ? 0.0 : total / (double)rankings.size();
}
```

```rust
fn mean_reciprocal_rank(rankings: &[Vec<i64>]) -> f64 {
    // 最初の関連文書の順位の逆数を、クエリ全体で平均する
    if rankings.is_empty() {
        return 0.0;
    }
    let total: f64 = rankings
        .iter()
        .map(|rel| match rel.iter().position(|&v| v == 1) {
            Some(k) => 1.0 / (k + 1) as f64,
            None => 0.0,
        })
        .sum();
    total / rankings.len() as f64
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

static double MeanReciprocalRank(List<List<int>> rankings)
{
    // 最初の関連文書の順位の逆数を、クエリ全体で平均する
    if (rankings.Count == 0) return 0.0;
    double total = rankings.Sum(rel =>
    {
        int first = rel.IndexOf(1);
        return first >= 0 ? 1.0 / (first + 1) : 0.0;
    });
    return total / rankings.Count;
}
```
