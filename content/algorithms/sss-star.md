---
name: SSS*アルゴリズム
category: 探索
subcategory: グラフ・経路探索
complexity: O(b^d)(最悪ケース、bは分岐数、dは深さ。実測ではミニマックス探索木のノード展開数がalpha-beta法以下)
summary: ゲーム木を「最良の解の候補から順に確定させていく」最良優先探索として扱い、alpha-beta法と同じ結果を、証明可能に同じかそれより少ないノード展開で求める状態空間探索アルゴリズム。
---

## 概要

ミニマックス探索とalpha-beta法は、ゲーム木を深さ優先でたどりながら枝刈りを行う。1979年にGeorge Stockmanが発表したSSS*(State Space Search、あるいはStockmanのアルゴリズムの略とされる)は、ゲーム木の探索を深さ優先ではなく**最良優先探索(best-first search)として定式化し直す**という発想の転換によって、alpha-beta法と全く同じ最終結果(最善手)を、**理論的に証明可能な形でalpha-beta法以下のノード展開数**で求められることを示した。グラフ探索の最良優先探索(A*やbest-first search)の考え方をゲーム木・AND-ORグラフの探索に応用した代表例として、ゲーム木探索と状態空間探索の橋渡しをするアルゴリズムに位置づけられる。

## 仕組み

1. ゲーム木を「MAXノード(自分の手番、最大値を選ぶ)」と「MINノード(相手の手番、最小値を選ぶ)」からなるAND-ORグラフとみなす
2. 探索の状態を「(現在検討しているノード, そのノードに残っている未展開の子ノード集合, 暫定的な評価値の上界)」という**"solution tree"の断片(部分解)**として表現し、これらをすべて優先度付きキュー(OPENリスト)で管理する
3. 各状態に対して、その部分解が持つ評価値の上界(merit値)を計算し、**merit値が最も高い(有望な)部分解を優先的に展開する**(A*が`f`値最小のノードを優先するのと対称的に、SSS*はゲームの評価値なので最大のものを優先する)
4. MAXノードでは、子ノードのうち1つを選んで深く探索を進める。MINノードでは、**全ての子ノードの評価値がそろって初めてそのノードの値が確定する**ため、まだ評価されていない兄弟ノードがあればそれらも探索候補としてキューに積む
5. ルートノードの値が確定した(それ以上良い可能性のある部分解がキューに残っていない)時点で探索を終了し、確定した最善手を返す
6. 途中で「今の暫定評価値より良くなり得ない」と判明した部分解は、A*探索と同様にキューから捨てられ、それ以上展開されない(ゲーム木のalpha-beta法の枝刈りに相当する効果を、最良優先探索の枠組みの中で自然に実現している)

## 特性・トレードオフ

- **計算量**: 最悪ケースの計算量オーダーはalpha-beta法と同じくO(b^d)だが、**Stockmanにより「SSS*が展開するノード数は、同じゲーム木に対するalpha-beta法が展開するノード数を超えない」ことが数学的に証明されている**。実測でも同等か少ないノード数で済むことが多い
- **メモリ消費が大きい**: alpha-beta法が深さ優先で再帰呼び出しのスタック分のメモリしか使わないのに対し、SSS*は最良優先探索のため多数の部分解を同時にOPENリストに保持する必要があり、メモリ使用量が大幅に増える。この実用上の欠点が、探索ノード数の優位性にもかかわらずゲームAI実装での普及を妨げた大きな要因
- _*DUAL*・MTD(f)との関係_*: SSS*が抱えるメモリ問題を緩和する目的で、後にAlpha-Beta法の反復深化的な使い方であるMTD(f)などが実用上はより広く採用されるようになった。SSS*とalpha-beta法の等価性は、後の研究(Plaat, Schaeffer, Pijls, de Bruinら)によって「メモリ拘束版のalpha-beta法(MT-SSS*)」として再定式化され、実用的なメモリ使用量でSSS*相当の探索を行えることが示されている
- **状態空間探索としての一般性**: 単純な二人ゲームだけでなく、AND-ORグラフとして表現できる問題(定理証明、計画問題など)全般に理論上適用できる最良優先型の探索の枠組みを提供する
- **使いどころ**: ゲーム木探索アルゴリズムの理論的な下界・比較研究、alpha-beta法のノード展開効率を評価するベンチマーク、メモリに余裕がある環境での探索効率最優先のゲームAI(実務ではメモリ効率の良いMTD(f)や反復深化alpha-beta法が主流)

## 実装例

```python
from dataclasses import dataclass
from typing import Callable

Node = str


@dataclass
class PartialSolution:
    merit: float
    node: Node
    solved: bool  # False: live(未確定), True: solved(確定)


def sss_star(
    root: Node,
    children_fn: Callable[[Node], list[Node]],
    is_max_node: Callable[[Node], bool],
    is_leaf: Callable[[Node], bool],
    evaluate: Callable[[Node], float],
) -> float:
    """簡略化したSSS*: 最良優先探索でゲーム木の値を確定させる"""
    # 親と兄弟順を引けるように、まず木をたどって記録する
    parent: dict[Node, Node] = {}
    order: dict[Node, int] = {}
    stack = [root]
    while stack:
        n = stack.pop()
        if is_leaf(n):
            continue
        for i, child in enumerate(children_fn(n)):
            parent[child] = n
            order[child] = i
            stack.append(child)

    def in_subtree(n: Node, anc: Node) -> bool:
        while n != anc:
            if n not in parent:
                return False
            n = parent[n]
        return True

    # OPENリストからは、merit値が最大の部分解を取り出す
    open_list = [PartialSolution(float("inf"), root, False)]
    while open_list:
        current = max(open_list, key=lambda s: s.merit)
        open_list.remove(current)
        node, merit = current.node, current.merit

        if node == root and current.solved:
            return merit

        if current.solved:
            # 確定した値を親へ伝える。MINの親では次の兄弟へ進む
            p = parent[node]
            if is_max_node(p):
                open_list = [s for s in open_list if not in_subtree(s.node, p)]
                open_list.append(PartialSolution(merit, p, True))
            else:
                siblings = children_fn(p)
                i = order[node]
                if i + 1 < len(siblings):
                    open_list.append(PartialSolution(merit, siblings[i + 1], False))
                else:
                    open_list.append(PartialSolution(merit, p, True))
        elif is_leaf(node):
            open_list.append(PartialSolution(min(merit, evaluate(node)), node, True))
        elif is_max_node(node):
            for child in children_fn(node):
                open_list.append(PartialSolution(merit, child, False))
        else:
            open_list.append(PartialSolution(merit, children_fn(node)[0], False))

    return 0.0
```

```typescript
type Node = string;

interface PartialSolution {
  merit: number;
  node: Node;
  solved: boolean; // false: live(未確定), true: solved(確定)
}

// 簡略化したSSS*: 最良優先探索でゲーム木の値を確定させる
function ssStar(
  root: Node,
  childrenFn: (n: Node) => Node[],
  isMaxNode: (n: Node) => boolean,
  isLeaf: (n: Node) => boolean,
  evaluate: (n: Node) => number,
): number {
  // 親と兄弟順を引けるように、まず木をたどって記録する
  const parent = new Map<Node, Node>();
  const order = new Map<Node, number>();
  const stack: Node[] = [root];
  while (stack.length > 0) {
    const n = stack.pop()!;
    if (isLeaf(n)) continue;
    childrenFn(n).forEach((child, i) => {
      parent.set(child, n);
      order.set(child, i);
      stack.push(child);
    });
  }
  const inSubtree = (n: Node, anc: Node): boolean => {
    for (let cur: Node | undefined = n; cur !== undefined; cur = parent.get(cur)) {
      if (cur === anc) return true;
    }
    return false;
  };

  // OPENリストからは、merit値が最大の部分解を取り出す
  let open: PartialSolution[] = [{ merit: Infinity, node: root, solved: false }];
  while (open.length > 0) {
    let best = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].merit > open[best].merit) best = i;
    }
    const { merit, node, solved } = open.splice(best, 1)[0];

    if (node === root && solved) return merit;

    if (solved) {
      // 確定した値を親へ伝える。MINの親では次の兄弟へ進む
      const p = parent.get(node)!;
      if (isMaxNode(p)) {
        open = open.filter((s) => !inSubtree(s.node, p));
        open.push({ merit, node: p, solved: true });
      } else {
        const next = childrenFn(p)[order.get(node)! + 1];
        if (next !== undefined) open.push({ merit, node: next, solved: false });
        else open.push({ merit, node: p, solved: true });
      }
    } else if (isLeaf(node)) {
      open.push({ merit: Math.min(merit, evaluate(node)), node, solved: true });
    } else if (isMaxNode(node)) {
      for (const child of childrenFn(node)) open.push({ merit, node: child, solved: false });
    } else {
      open.push({ merit, node: childrenFn(node)[0], solved: false });
    }
  }
  return 0;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <limits>
#include <string>
#include <unordered_map>
#include <vector>

using Node = std::string;

struct PartialSolution {
    double merit;
    Node node;
    bool solved;  // false: live(未確定), true: solved(確定)
};

// 簡略化したSSS*: 最良優先探索でゲーム木の値を確定させる
double sss_star(
    const Node& root,
    const std::function<std::vector<Node>(const Node&)>& children_fn,
    const std::function<bool(const Node&)>& is_max_node,
    const std::function<bool(const Node&)>& is_leaf,
    const std::function<double(const Node&)>& evaluate) {
    // 親と兄弟順を引けるように、まず木をたどって記録する
    std::unordered_map<Node, Node> parent;
    std::unordered_map<Node, int> order;
    std::vector<Node> stack = {root};
    while (!stack.empty()) {
        Node n = stack.back();
        stack.pop_back();
        if (is_leaf(n)) continue;
        auto children = children_fn(n);
        for (int i = 0; i < static_cast<int>(children.size()); i++) {
            parent[children[i]] = n;
            order[children[i]] = i;
            stack.push_back(children[i]);
        }
    }
    auto in_subtree = [&](Node n, const Node& anc) {
        while (true) {
            if (n == anc) return true;
            auto it = parent.find(n);
            if (it == parent.end()) return false;
            n = it->second;
        }
    };

    // OPENリストはmerit値の降順(最大値優先)で取り出す
    std::vector<PartialSolution> open = {
        {std::numeric_limits<double>::infinity(), root, false}};
    while (!open.empty()) {
        auto it = std::max_element(open.begin(), open.end(),
            [](const PartialSolution& a, const PartialSolution& b) {
                return a.merit < b.merit;
            });
        PartialSolution current = *it;
        open.erase(it);
        const Node& node = current.node;

        if (node == root && current.solved) return current.merit;

        if (current.solved) {
            // 確定した値を親へ伝える。MINの親では次の兄弟へ進む
            const Node& p = parent[node];
            if (is_max_node(p)) {
                open.erase(std::remove_if(open.begin(), open.end(),
                    [&](const PartialSolution& s) { return in_subtree(s.node, p); }),
                    open.end());
                open.push_back({current.merit, p, true});
            } else {
                auto siblings = children_fn(p);
                int i = order[node];
                if (i + 1 < static_cast<int>(siblings.size()))
                    open.push_back({current.merit, siblings[i + 1], false});
                else
                    open.push_back({current.merit, p, true});
            }
            continue;
        }
        if (is_leaf(node)) {
            open.push_back({std::min(current.merit, evaluate(node)), node, true});
        } else if (is_max_node(node)) {
            for (const Node& child : children_fn(node))
                open.push_back({current.merit, child, false});
        } else {
            open.push_back({current.merit, children_fn(node)[0], false});
        }
    }
    return 0.0;
}
```

```rust
use std::collections::HashMap;

type Node = String;

struct PartialSolution {
    merit: f64,
    node: Node,
    solved: bool, // false: live(未確定), true: solved(確定)
}

// 簡略化したSSS*: 最良優先探索でゲーム木の値を確定させる
fn sss_star<F, G, H, I>(
    root: &str,
    children_fn: F,
    is_max_node: G,
    is_leaf: H,
    evaluate: I,
) -> f64
where
    F: Fn(&str) -> Vec<Node>,
    G: Fn(&str) -> bool,
    H: Fn(&str) -> bool,
    I: Fn(&str) -> f64,
{
    // 親と兄弟順を引けるように、まず木をたどって記録する
    let mut parent: HashMap<Node, Node> = HashMap::new();
    let mut order: HashMap<Node, usize> = HashMap::new();
    let mut stack: Vec<Node> = vec![root.to_string()];
    while let Some(n) = stack.pop() {
        if is_leaf(&n) {
            continue;
        }
        for (i, child) in children_fn(&n).into_iter().enumerate() {
            parent.insert(child.clone(), n.clone());
            order.insert(child.clone(), i);
            stack.push(child);
        }
    }
    let in_subtree = |n: &str, anc: &str| {
        let mut cur = n.to_string();
        loop {
            if cur == anc {
                return true;
            }
            match parent.get(&cur) {
                Some(p) => cur = p.clone(),
                None => return false,
            }
        }
    };

    // OPENリストはmerit値の降順(最大値優先)で取り出す
    let mut open: Vec<PartialSolution> = vec![PartialSolution {
        merit: f64::INFINITY,
        node: root.to_string(),
        solved: false,
    }];
    while !open.is_empty() {
        let mut best = 0;
        for i in 1..open.len() {
            if open[i].merit > open[best].merit {
                best = i;
            }
        }
        let current = open.remove(best);
        let node = &current.node;

        if node == root && current.solved {
            return current.merit;
        }
        if current.solved {
            // 確定した値を親へ伝える。MINの親では次の兄弟へ進む
            let p = parent[node].clone();
            if is_max_node(&p) {
                open.retain(|s| !in_subtree(&s.node, &p));
                open.push(PartialSolution { merit: current.merit, node: p, solved: true });
            } else {
                let siblings = children_fn(&p);
                let i = order[node];
                if i + 1 < siblings.len() {
                    open.push(PartialSolution {
                        merit: current.merit,
                        node: siblings[i + 1].clone(),
                        solved: false,
                    });
                } else {
                    open.push(PartialSolution { merit: current.merit, node: p, solved: true });
                }
            }
            continue;
        }
        if is_leaf(node) {
            open.push(PartialSolution {
                merit: current.merit.min(evaluate(node)),
                node: node.clone(),
                solved: true,
            });
        } else if is_max_node(node) {
            for child in children_fn(node) {
                open.push(PartialSolution { merit: current.merit, node: child, solved: false });
            }
        } else {
            open.push(PartialSolution {
                merit: current.merit,
                node: children_fn(node)[0].clone(),
                solved: false,
            });
        }
    }
    0.0
}
```

```csharp
using System;
using System.Collections.Generic;

class PartialSolution
{
    public double Merit;
    public string Node = "";
    public bool Solved; // false: live(未確定), true: solved(確定)
}

// 簡略化したSSS*: 最良優先探索でゲーム木の値を確定させる
static double SssStar(
    string root,
    Func<string, List<string>> childrenFn,
    Func<string, bool> isMaxNode,
    Func<string, bool> isLeaf,
    Func<string, double> evaluate)
{
    // 親と兄弟順を引けるように、まず木をたどって記録する
    var parent = new Dictionary<string, string>();
    var order = new Dictionary<string, int>();
    var stack = new Stack<string>(new[] { root });
    while (stack.Count > 0)
    {
        string n = stack.Pop();
        if (isLeaf(n)) continue;
        var children = childrenFn(n);
        for (int i = 0; i < children.Count; i++)
        {
            parent[children[i]] = n;
            order[children[i]] = i;
            stack.Push(children[i]);
        }
    }
    bool InSubtree(string n, string anc)
    {
        while (true)
        {
            if (n == anc) return true;
            if (!parent.TryGetValue(n, out var p)) return false;
            n = p;
        }
    }

    // OPENリストはmerit値の降順(最大値優先)で取り出す
    var open = new List<PartialSolution>
    {
        new() { Merit = double.PositiveInfinity, Node = root, Solved = false },
    };
    while (open.Count > 0)
    {
        int best = 0;
        for (int i = 1; i < open.Count; i++)
            if (open[i].Merit > open[best].Merit) best = i;
        var current = open[best];
        open.RemoveAt(best);
        string node = current.Node;

        if (node == root && current.Solved) return current.Merit;

        if (current.Solved)
        {
            // 確定した値を親へ伝える。MINの親では次の兄弟へ進む
            string p = parent[node];
            if (isMaxNode(p))
            {
                open.RemoveAll(s => InSubtree(s.Node, p));
                open.Add(new PartialSolution { Merit = current.Merit, Node = p, Solved = true });
            }
            else
            {
                var siblings = childrenFn(p);
                int i = order[node];
                if (i + 1 < siblings.Count)
                    open.Add(new PartialSolution { Merit = current.Merit, Node = siblings[i + 1], Solved = false });
                else
                    open.Add(new PartialSolution { Merit = current.Merit, Node = p, Solved = true });
            }
            continue;
        }
        if (isLeaf(node))
        {
            open.Add(new PartialSolution
            {
                Merit = Math.Min(current.Merit, evaluate(node)),
                Node = node,
                Solved = true,
            });
        }
        else if (isMaxNode(node))
        {
            foreach (string child in childrenFn(node))
                open.Add(new PartialSolution { Merit = current.Merit, Node = child, Solved = false });
        }
        else
        {
            open.Add(new PartialSolution { Merit = current.Merit, Node = childrenFn(node)[0], Solved = false });
        }
    }
    return 0.0;
}
```
