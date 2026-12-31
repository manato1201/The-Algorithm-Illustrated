---
name: 展開連結リスト
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: O(n / 塊の大きさ)
summary: "1 つの節に何個も値を詰め、連結リストの途中挿入のよさと、配列の速さを合わせる。"
---

## 概要

連結リストは途中に入れるのが得意だが、値ごとに次の場所を覚えるので場所を取り、メモリを飛び飛びに読む。節に小さな配列を持たせると、飛ぶ回数が減る。いっぱいになったら半分に割るのは、B 木と同じ考え。

## 仕組み

1. 節ごとに飛ばしながら、入れる場所のある節を探す
2. 節の配列の中にずらして入れる
3. いっぱいなら、半分を新しい節に移してつなぐ

## 特性・トレードオフ

- **計算量**: 探すのに n ÷ 塊の大きさ
- **場所**: 「次」を指す分が、塊の大きさ分の 1 になる

## 実装例

`unrolled([1,2,3,4,5,6,7],[[2,90],[3,91],[8,92]],4)` の結果は `[1,2,90,91,3,4,5,6,92,7]`(図と同じ入力)。

```python
def unrolled(a: list[int], adds: list[list[int]], cap: int) -> list[int]:
    node: list[list[int]] = []
    for i in range(0, len(a), cap):
        node.append(a[i:min(len(a), i + cap)])
    for i, v in adds:
        n = 0
        at = i
        while at > len(node[n]):
            at -= len(node[n])
            n += 1
        if len(node[n]) == cap:
            half = cap // 2
            next_: list[list[int]] = []
            for q in range(len(node)):
                if q == n:
                    next_.append(node[q][0:half])
                    next_.append(node[q][half:cap])
                else:
                    next_.append(node[q])
            node = next_
            if at > half:
                at -= half
                n += 1
        node[n].append(v)
        for k in range(len(node[n]) - 1, at, -1):
            node[n][k - 1], node[n][k] = node[n][k], node[n][k - 1]
    out: list[int] = []
    for b in node:
        for v in b:
            out.append(v)
    return out
```

```typescript
function unrolled(a: number[], adds: number[][], cap: number): number[] {
  let node: number[][] = [];
  for (let i = 0; i < a.length; i += cap) {
    node.push(a.slice(i, Math.min(a.length, i + cap)));
  }
  for (const [i, v] of adds) {
    let n = 0;
    let at = i;
    while (at > node[n].length) {
      at -= node[n].length;
      n++;
    }
    if (node[n].length === cap) {
      const half = Math.floor(cap / 2);
      const next: number[][] = [];
      for (let q = 0; q < node.length; q++) {
        if (q === n) {
          next.push(node[q].slice(0, half));
          next.push(node[q].slice(half, cap));
        } else {
          next.push(node[q]);
        }
      }
      node = next;
      if (at > half) {
        at -= half;
        n++;
      }
    }
    node[n].push(v);
    for (let k = node[n].length - 1; k > at; k--) {
      [node[n][k - 1], node[n][k]] = [node[n][k], node[n][k - 1]];
    }
  }
  const out: number[] = [];
  for (const b of node) {
    for (const v of b) {
      out.push(v);
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

std::vector<int> unrolled(const std::vector<int>& a, const std::vector<std::vector<int>>& adds, int cap) {
    std::vector<std::vector<int>> node;
    for (int i = 0; i < (int)a.size(); i += cap) {
        node.push_back(std::vector<int>(a.begin() + i, a.begin() + std::min((int)a.size(), i + cap)));
    }
    for (const auto& item : adds) {
        int i = item[0], v = item[1];
        int n = 0;
        int at = i;
        while (at > (int)node[n].size()) {
            at -= (int)node[n].size();
            n++;
        }
        if ((int)node[n].size() == cap) {
            int half = cap / 2;
            std::vector<std::vector<int>> next;
            for (int q = 0; q < (int)node.size(); q++) {
                if (q == n) {
                    next.push_back(std::vector<int>(node[q].begin() + 0, node[q].begin() + half));
                    next.push_back(std::vector<int>(node[q].begin() + half, node[q].begin() + cap));
                } else {
                    next.push_back(node[q]);
                }
            }
            node = next;
            if (at > half) {
                at -= half;
                n++;
            }
        }
        node[n].push_back(v);
        for (int k = (int)node[n].size() - 1; k > at; k--) {
            std::swap(node[n][k - 1], node[n][k]);
        }
    }
    std::vector<int> out;
    for (const std::vector<int>& b : node) {
        for (int v : b) {
            out.push_back(v);
        }
    }
    return out;
}
```

```rust
fn unrolled(a: &[i32], adds: &[Vec<i32>], cap: i32) -> Vec<i32> {
    let mut node: Vec<Vec<i32>> = vec![];
    for i in (0..a.len() as i32).step_by(cap as usize) {
        node.push(a[i as usize..(a.len() as i32).min(i + cap) as usize].to_vec());
    }
    for item in adds {
        let (i, v) = (item[0], item[1]);
        let mut n: i32 = 0;
        let mut at = i;
        while at > node[n as usize].len() as i32 {
            at -= node[n as usize].len() as i32;
            n += 1;
        }
        if node[n as usize].len() as i32 == cap {
            let half = cap / 2;
            let mut next: Vec<Vec<i32>> = vec![];
            for q in 0..node.len() as i32 {
                if q == n {
                    next.push(node[q as usize][0..half as usize].to_vec());
                    next.push(node[q as usize][half as usize..cap as usize].to_vec());
                } else {
                    next.push(node[q as usize].clone());
                }
            }
            node = next.clone();
            if at > half {
                at -= half;
                n += 1;
            }
        }
        node[n as usize].push(v);
        for k in (at + 1..=node[n as usize].len() as i32 - 1).rev() {
            node[n as usize].swap((k - 1) as usize, k as usize);
        }
    }
    let mut out: Vec<i32> = vec![];
    for b in &node {
        for &v in b {
            out.push(v);
        }
    }
    out
}
```

```csharp
static List<int> Unrolled(List<int> a, List<List<int>> adds, int cap)
{
    var node = new List<List<int>>();
    for (int i = 0; i < a.Count; i += cap)
    {
        node.Add(a.GetRange(i, Math.Min(a.Count, i + cap) - i));
    }
    foreach (var item in adds)
    {
        int i = item[0], v = item[1];
        int n = 0;
        int at = i;
        while (at > node[n].Count)
        {
            at -= node[n].Count;
            n++;
        }
        if (node[n].Count == cap)
        {
            int half = cap / 2;
            var next = new List<List<int>>();
            for (int q = 0; q < node.Count; q++)
            {
                if (q == n)
                {
                    next.Add(node[q].GetRange(0, half - 0));
                    next.Add(node[q].GetRange(half, cap - half));
                }
                else
                {
                    next.Add(node[q]);
                }
            }
            node = next;
            if (at > half)
            {
                at -= half;
                n++;
            }
        }
        node[n].Add(v);
        for (int k = node[n].Count - 1; k > at; k--)
        {
            (node[n][k - 1], node[n][k]) = (node[n][k], node[n][k - 1]);
        }
    }
    var @out = new List<int>();
    foreach (List<int> b in node)
    {
        foreach (int v in b)
        {
            @out.Add(v);
        }
    }
    return @out;
}
```
