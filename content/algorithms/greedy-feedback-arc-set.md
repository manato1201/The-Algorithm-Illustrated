---
name: 輪をなくす辺を選ぶ(並べて戻る辺)
category: グラフ
subcategory: 連結性・順序
complexity: O(点 + 辺)
summary: 出る辺の多い点を前へ、入る辺の多い点を後ろへ並べ、後ろから前へ戻る辺を少なくする。戻る辺を消すと、輪がなくなる。
---

## 概要

仕事の頼り合いに輪があると、順番を決められない。消す辺を最も少なくするのはとても難しい問題だが、1993 年、イーズたちは、出入りの差で並べるだけの速い方法でも、戻る辺が半分よりかなり少なくなることを示した。図をきれいな段に並べて描く道具の、最初の手順として使われている。

## 仕組み

1. 出る辺のない点は、後ろの列の先頭へ
2. 入る辺のない点は、前の列の最後へ
3. どちらもなければ、「出る − 入る」が最大の点を前へ
4. 後ろから前へ向かう辺が、消す辺になる

## 特性・トレードオフ

- **保証**: 戻る辺は、多くても 辺 ÷ 2 − 点 ÷ 6
- **向き**: 消す代わりに裏返しても、輪はなくなる

## 実装例

`feedbackArcs(7,[[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,3],[5,6],[1,4],[6,2]])` の結果は `[1,5,6,2,3,4,0]`(図と同じ入力)。

```python
def feedback_arcs(n: int, edges: list[list[int]]) -> list[int]:
    front: list[int] = []
    tail: list[int] = []
    gone = [0] * n
    for t in range(n):
        outs = [0] * n
        ins = [0] * n
        for u, v in edges:
            if gone[u] == 0 and gone[v] == 0:
                outs[u] += 1
                ins[v] += 1
        pick = -1
        kind = 0
        for v in range(n):
            if gone[v] == 1:
                continue
            k = 3 if outs[v] == 0 else 2 if ins[v] == 0 else 1
            if pick < 0 or k > kind or k == kind and outs[v] - ins[v] > outs[pick] - ins[pick]:
                pick = v
                kind = k
        gone[pick] = 1
        if kind == 3:
            tail.append(pick)
        else:
            front.append(pick)
    tail.reverse()
    for v in tail:
        front.append(v)
    return front
```

```typescript
function feedbackArcs(n: number, edges: number[][]): number[] {
  const front: number[] = [];
  const tail: number[] = [];
  const gone = Array<number>(n).fill(0);
  for (let t = 0; t < n; t++) {
    const outs = Array<number>(n).fill(0);
    const ins = Array<number>(n).fill(0);
    for (const [u, v] of edges) {
      if (gone[u] === 0 && gone[v] === 0) {
        outs[u]++;
        ins[v]++;
      }
    }
    let pick = -1;
    let kind = 0;
    for (let v = 0; v < n; v++) {
      if (gone[v] === 1) {
        continue;
      }
      const k = outs[v] === 0 ? 3 : ins[v] === 0 ? 2 : 1;
      if (pick < 0 || k > kind || k === kind && outs[v] - ins[v] > outs[pick] - ins[pick]) {
        pick = v;
        kind = k;
      }
    }
    gone[pick] = 1;
    if (kind === 3) {
      tail.push(pick);
    } else {
      front.push(pick);
    }
  }
  tail.reverse();
  for (const v of tail) {
    front.push(v);
  }
  return front;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> feedbackArcs(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> front;
    std::vector<int> tail;
    std::vector<int> gone(n, 0);
    for (int t = 0; t < n; t++) {
        std::vector<int> outs(n, 0);
        std::vector<int> ins(n, 0);
        for (const auto& item : edges) {
            int u = item[0], v = item[1];
            if (gone[u] == 0 && gone[v] == 0) {
                outs[u]++;
                ins[v]++;
            }
        }
        int pick = -1;
        int kind = 0;
        for (int v = 0; v < n; v++) {
            if (gone[v] == 1) {
                continue;
            }
            int k = outs[v] == 0 ? 3 : ins[v] == 0 ? 2 : 1;
            if (pick < 0 || k > kind || k == kind && outs[v] - ins[v] > outs[pick] - ins[pick]) {
                pick = v;
                kind = k;
            }
        }
        gone[pick] = 1;
        if (kind == 3) {
            tail.push_back(pick);
        } else {
            front.push_back(pick);
        }
    }
    std::reverse(tail.begin(), tail.end());
    for (int v : tail) {
        front.push_back(v);
    }
    return front;
}
```

```rust
fn feedback_arcs(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut front: Vec<i32> = vec![];
    let mut tail: Vec<i32> = vec![];
    let mut gone = vec![0; n as usize];
    for t in 0..n {
        let mut outs = vec![0; n as usize];
        let mut ins = vec![0; n as usize];
        for item in edges {
            let (u, v) = (item[0], item[1]);
            if gone[u as usize] == 0 && gone[v as usize] == 0 {
                outs[u as usize] += 1;
                ins[v as usize] += 1;
            }
        }
        let mut pick: i32 = -1;
        let mut kind: i32 = 0;
        for v in 0..n {
            if gone[v as usize] == 1 {
                continue;
            }
            let k = if outs[v as usize] == 0 { 3 } else { if ins[v as usize] == 0 { 2 } else { 1 } };
            if pick < 0 || k > kind || k == kind && outs[v as usize] - ins[v as usize] > outs[pick as usize] - ins[pick as usize] {
                pick = v;
                kind = k;
            }
        }
        gone[pick as usize] = 1;
        if kind == 3 {
            tail.push(pick);
        } else {
            front.push(pick);
        }
    }
    tail.reverse();
    for &v in &tail {
        front.push(v);
    }
    front
}
```

```csharp
static List<int> FeedbackArcs(int n, List<List<int>> edges)
{
    var front = new List<int>();
    var tail = new List<int>();
    List<int> gone = Enumerable.Repeat(0, n).ToList();
    for (int t = 0; t < n; t++)
    {
        List<int> outs = Enumerable.Repeat(0, n).ToList();
        List<int> ins = Enumerable.Repeat(0, n).ToList();
        foreach (var item in edges)
        {
            int u = item[0], v = item[1];
            if (gone[u] == 0 && gone[v] == 0)
            {
                outs[u]++;
                ins[v]++;
            }
        }
        int pick = -1;
        int kind = 0;
        for (int v = 0; v < n; v++)
        {
            if (gone[v] == 1)
            {
                continue;
            }
            int k = outs[v] == 0 ? 3 : ins[v] == 0 ? 2 : 1;
            if (pick < 0 || k > kind || k == kind && outs[v] - ins[v] > outs[pick] - ins[pick])
            {
                pick = v;
                kind = k;
            }
        }
        gone[pick] = 1;
        if (kind == 3)
        {
            tail.Add(pick);
        }
        else
        {
            front.Add(pick);
        }
    }
    tail.Reverse();
    foreach (int v in tail)
    {
        front.Add(v);
    }
    return front;
}
```
