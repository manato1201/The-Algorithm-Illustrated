---
name: 証明数探索 (Proof-Number Search)
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: O(1)(1ステップあたり、全体は探索木サイズに依存)
summary: 局面の「勝ちを証明する容易さ」を表す証明数・反証数を使い最も有望なノードから展開するAND/OR木探索。
---

## 概要

詰将棋やコネクトフォーの必勝手順の証明のように「この局面から先手必勝(あるいは後手必勝)であることを証明したい」という問いは、評価値の大小を比較するミニマックス探索とは性質が異なる。証明数探索(Victor AllisとLouis Victor Allisらが1994年頃に発展させた手法)は、各ノードに「あとどれだけの葉ノードを勝ちと確定させれば、このノードの勝ちを証明できるか」を表す**証明数**と、その逆に「負けを証明するのに必要な数」を表す**反証数**を割り当て、常に最も証明数(または反証数)が小さい、つまり最も証明に近いノードを優先して展開していく。深さ優先のミニマックスと違い探索順序を動的に選べるため、必至や必勝手順のような「勝敗が明確に確定する」問題を効率よく解くのに適している。

## 仕組み

1. ゲーム木をAND/OR木(OR: 自分が手を選べるノード、AND: 相手が手を選べるノード)として捉える
2. 各ノードに証明数(pn: 証明に必要な残り葉数の下限)と反証数(dn: 反証に必要な残り葉数の下限)を割り当てる。末端では、勝ち確定ノードは`pn=0, dn=∞`、負け確定ノードは`pn=∞, dn=0`、未展開ノードは`pn=1, dn=1`で初期化する
3. OR(自分)ノードの証明数は子の**最小**証明数、反証数は子の**合計**反証数として計算する(1つでも証明できる子があれば親も証明できる)。ANDノードはその逆(証明数は合計、反証数は最小)
4. ルートから、証明数が最も小さい子をたどって「最も証明しやすそうな」未展開の葉(**最も証拠能力のあるノード, Most Proving Node**)を選び、それを展開する
5. 新しく生まれた子ノードの値を末端から親へ伝播(バックアップ)し、証明数・反証数を再計算する。ルートの証明数が0になれば証明成功、反証数が0になれば反証成功として探索を終了する

## 特性・トレードオフ

- **計算量**: 1回のイテレーション(最証明ノードの選択・展開・逆伝播)は`O(木の深さ)`。全体の探索量は問題依存で、証明が容易な局面ほど早く終わる
- **深さ優先探索との違い**: 固定深さを均等に読むミニマックスと異なり、証明数探索は「証明に近い」枝を深く、それ以外を浅く読むため、探索の重心が動的に偏る不均一な木を作る
- **メモリコスト**: 証明数・反証数を全ノードで管理するため、ミニマックス系の探索よりメモリ使用量が大きくなりやすい。実装では置換表と組み合わせて重複局面をまとめる工夫が一般的
- **使いどころ**: 詰将棋ソルバー、コネクトフォーやオセロの完全解析、囲碁の詰碁ソルバーなど「勝敗の証明」自体が目的の探索。評価値による優劣判定が目的のミニマックスとは使い分ける

## 実装例

単純化のため、勝敗のみを持つ二分木(OR/ANDが交互に現れる)に対して証明数・反証数を計算し、最証明ノードを選んで展開するループの骨格を示す。

```python
from dataclasses import dataclass, field

INFINITY = float("inf")


@dataclass
class PnNode:
    is_or_node: bool  # True: OR(自分の手番), False: AND(相手の手番)
    children: list["PnNode"] = field(default_factory=list)
    proof: int = 1
    disproof: int = 1
    expanded: bool = False
    is_leaf_result: bool | None = None  # 末端での勝敗が確定済みならTrue/False


def update_numbers(node: PnNode) -> None:
    if not node.children:
        if node.is_leaf_result is True:
            node.proof, node.disproof = 0, INFINITY
        elif node.is_leaf_result is False:
            node.proof, node.disproof = INFINITY, 0
        return

    if node.is_or_node:
        node.proof = min(c.proof for c in node.children)
        node.disproof = sum(c.disproof for c in node.children)
    else:
        node.proof = sum(c.proof for c in node.children)
        node.disproof = min(c.disproof for c in node.children)


def select_most_proving_child(node: PnNode) -> PnNode:
    """OR節点は証明数最小、AND節点は反証数最小の子をたどる"""
    if node.is_or_node:
        return min(node.children, key=lambda c: c.proof)
    return min(node.children, key=lambda c: c.disproof)
```

```typescript
const INFINITY = Number.POSITIVE_INFINITY;

interface PnNode {
  isOrNode: boolean; // true: OR(自分の手番), false: AND(相手の手番)
  children: PnNode[];
  proof: number;
  disproof: number;
  isLeafResult?: boolean; // 末端での勝敗が確定済みならtrue/false
}

function updateNumbers(node: PnNode): void {
  if (node.children.length === 0) {
    if (node.isLeafResult === true) {
      node.proof = 0;
      node.disproof = INFINITY;
    } else if (node.isLeafResult === false) {
      node.proof = INFINITY;
      node.disproof = 0;
    }
    return;
  }

  if (node.isOrNode) {
    node.proof = Math.min(...node.children.map((c) => c.proof));
    node.disproof = node.children.reduce((sum, c) => sum + c.disproof, 0);
  } else {
    node.proof = node.children.reduce((sum, c) => sum + c.proof, 0);
    node.disproof = Math.min(...node.children.map((c) => c.disproof));
  }
}

function selectMostProvingChild(node: PnNode): PnNode {
  // OR節点は証明数最小、AND節点は反証数最小の子をたどる
  if (node.isOrNode) {
    return node.children.reduce((best, c) => (c.proof < best.proof ? c : best));
  }
  return node.children.reduce((best, c) => (c.disproof < best.disproof ? c : best));
}
```

```cpp
#include <algorithm>
#include <limits>
#include <memory>
#include <numeric>
#include <optional>
#include <vector>

constexpr double INFINITY_VALUE = std::numeric_limits<double>::infinity();

struct PnNode {
    bool isOrNode;  // true: OR(自分の手番), false: AND(相手の手番)
    std::vector<std::shared_ptr<PnNode>> children;
    double proof = 1;
    double disproof = 1;
    bool expanded = false;
    std::optional<bool> isLeafResult;  // 末端での勝敗が確定済みならtrue/false
};

void updateNumbers(PnNode& node) {
    if (node.children.empty()) {
        if (node.isLeafResult == true) {
            node.proof = 0;
            node.disproof = INFINITY_VALUE;
        } else if (node.isLeafResult == false) {
            node.proof = INFINITY_VALUE;
            node.disproof = 0;
        }
        return;
    }
    if (node.isOrNode) {
        node.proof = std::min_element(node.children.begin(), node.children.end(),
                                      [](const auto& a, const auto& b) {
                                          return a->proof < b->proof;
                                      })
                         ->get()
                         ->proof;
        node.disproof = std::accumulate(
            node.children.begin(), node.children.end(), 0.0,
            [](double sum, const auto& c) { return sum + c->disproof; });
    } else {
        node.proof = std::accumulate(node.children.begin(), node.children.end(), 0.0,
                                     [](double sum, const auto& c) { return sum + c->proof; });
        node.disproof = std::min_element(node.children.begin(), node.children.end(),
                                         [](const auto& a, const auto& b) {
                                             return a->disproof < b->disproof;
                                         })
                            ->get()
                            ->disproof;
    }
}

// OR節点は証明数最小、AND節点は反証数最小の子をたどる
std::shared_ptr<PnNode> selectMostProvingChild(const PnNode& node) {
    if (node.isOrNode) {
        return *std::min_element(node.children.begin(), node.children.end(),
                                 [](const auto& a, const auto& b) { return a->proof < b->proof; });
    }
    return *std::min_element(
        node.children.begin(), node.children.end(),
        [](const auto& a, const auto& b) { return a->disproof < b->disproof; });
}
```

```rust
const INFINITY: f64 = f64::INFINITY;

struct PnNode {
    is_or_node: bool, // true: OR(自分の手番), false: AND(相手の手番)
    children: Vec<PnNode>,
    proof: f64,
    disproof: f64,
    expanded: bool,
    is_leaf_result: Option<bool>, // 末端での勝敗が確定済みならSome(true/false)
}

impl PnNode {
    fn new(is_or_node: bool) -> Self {
        PnNode {
            is_or_node,
            children: Vec::new(),
            proof: 1.0,
            disproof: 1.0,
            expanded: false,
            is_leaf_result: None,
        }
    }
}

fn update_numbers(node: &mut PnNode) {
    if node.children.is_empty() {
        match node.is_leaf_result {
            Some(true) => {
                node.proof = 0.0;
                node.disproof = INFINITY;
            }
            Some(false) => {
                node.proof = INFINITY;
                node.disproof = 0.0;
            }
            None => {}
        }
        return;
    }
    if node.is_or_node {
        node.proof = node
            .children
            .iter()
            .map(|c| c.proof)
            .fold(INFINITY, f64::min);
        node.disproof = node.children.iter().map(|c| c.disproof).sum();
    } else {
        node.proof = node.children.iter().map(|c| c.proof).sum();
        node.disproof = node
            .children
            .iter()
            .map(|c| c.disproof)
            .fold(INFINITY, f64::min);
    }
}

// OR節点は証明数最小、AND節点は反証数最小の子をたどる
fn select_most_proving_child(node: &PnNode) -> &PnNode {
    if node.is_or_node {
        node.children
            .iter()
            .min_by(|a, b| a.proof.partial_cmp(&b.proof).unwrap())
            .unwrap()
    } else {
        node.children
            .iter()
            .min_by(|a, b| a.disproof.partial_cmp(&b.disproof).unwrap())
            .unwrap()
    }
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

class PnNode
{
    public bool IsOrNode { get; set; } // true: OR(自分の手番), false: AND(相手の手番)
    public List<PnNode> Children { get; set; } = new();
    public double Proof { get; set; } = 1;
    public double Disproof { get; set; } = 1;
    public bool Expanded { get; set; }
    public bool? IsLeafResult { get; set; } // 末端での勝敗が確定済みならtrue/false
}

static class ProofNumberSearch
{
    public const double Infinity = double.PositiveInfinity;

    public static void UpdateNumbers(PnNode node)
    {
        if (node.Children.Count == 0)
        {
            if (node.IsLeafResult == true)
            {
                node.Proof = 0;
                node.Disproof = Infinity;
            }
            else if (node.IsLeafResult == false)
            {
                node.Proof = Infinity;
                node.Disproof = 0;
            }
            return;
        }
        if (node.IsOrNode)
        {
            node.Proof = node.Children.Min(c => c.Proof);
            node.Disproof = node.Children.Sum(c => c.Disproof);
        }
        else
        {
            node.Proof = node.Children.Sum(c => c.Proof);
            node.Disproof = node.Children.Min(c => c.Disproof);
        }
    }

    // OR節点は証明数最小、AND節点は反証数最小の子をたどる
    public static PnNode SelectMostProvingChild(PnNode node)
    {
        if (node.IsOrNode)
            return node.Children.OrderBy(c => c.Proof).First();
        return node.Children.OrderBy(c => c.Disproof).First();
    }
}
```
