---
name: ロビンソン・フォールズ距離
category: バイオインフォマティクス
subcategory: 系統樹・クラスタリング
complexity: O(n)
summary: "2 つの系統樹が作る「仲間分け」を比べ、片方にしかない分け方の数を違いとする。"
---

## 概要

同じ生き物の系統樹でも、調べる遺伝子や方法によって形が変わる。どのくらい違うのかを数で言いたい。1981 年、ロビンソンとフォールズは、木の枝を 1 本切るたびに生き物が 2 組に分かれることに注目し、その分け方を集まりとして比べた。

## 仕組み

1. 木の枝ごとに、その下にいる生き物の集まりを書き出す
2. 2 つの木で、集まりを比べる
3. 片方にしかない集まりの数を合計する

## 特性・トレードオフ

- **計算量**: 番号をうまく付ければ O(n)
- **弱点**: 1 種を動かすだけで大きく変わることがある

## 実装例

`robinsonFoulds([8,8,9,6,6,7,7,10,9,10,-1],[8,8,7,7,6,6,9,9,10,10,-1],6)` の結果は `6`(図と同じ入力)。

```python
def robinson_foulds(a: list[int], b: list[int], leaf: int) -> int:
    sets: list[list[int]] = []
    for parent in [a, b]:
        mask = [0] * len(parent)
        own: list[int] = []
        for v in range(len(parent)):
            if v < leaf:
                mask[v] = 1 << v
            if parent[v] >= 0:
                mask[parent[v]] += mask[v]
            if v >= leaf and parent[v] >= 0:
                own.append(mask[v])
        sets.append(own)
    out = 0
    for k in range(2):
        for m in sets[k]:
            if not m in sets[1 - k]:
                out += 1
    return out
```

```typescript
function robinsonFoulds(a: number[], b: number[], leaf: number): number {
  const sets: number[][] = [];
  for (const parent of [a, b]) {
    const mask = Array<number>(parent.length).fill(0);
    const own: number[] = [];
    for (let v = 0; v < parent.length; v++) {
      if (v < leaf) {
        mask[v] = 1 << v;
      }
      if (parent[v] >= 0) {
        mask[parent[v]] += mask[v];
      }
      if (v >= leaf && parent[v] >= 0) {
        own.push(mask[v]);
      }
    }
    sets.push(own);
  }
  let out = 0;
  for (let k = 0; k < 2; k++) {
    for (const m of sets[k]) {
      if (!sets[1 - k].includes(m)) {
        out++;
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

int robinsonFoulds(const std::vector<int>& a, const std::vector<int>& b, int leaf) {
    std::vector<std::vector<int>> sets;
    for (const std::vector<int>& parent : std::vector<std::vector<int>>{a, b}) {
        std::vector<int> mask((int)parent.size(), 0);
        std::vector<int> own;
        for (int v = 0; v < (int)parent.size(); v++) {
            if (v < leaf) {
                mask[v] = 1 << v;
            }
            if (parent[v] >= 0) {
                mask[parent[v]] += mask[v];
            }
            if (v >= leaf && parent[v] >= 0) {
                own.push_back(mask[v]);
            }
        }
        sets.push_back(own);
    }
    int out = 0;
    for (int k = 0; k < 2; k++) {
        for (int m : sets[k]) {
            if (!(std::find(sets[1 - k].begin(), sets[1 - k].end(), m) != sets[1 - k].end())) {
                out++;
            }
        }
    }
    return out;
}
```

```rust
fn robinson_foulds(a: &[i32], b: &[i32], leaf: i32) -> i32 {
    let mut sets: Vec<Vec<i32>> = vec![];
    for parent in vec![a.to_vec(), b.to_vec()] {
        let mut mask = vec![0; (parent.len() as i32) as usize];
        let mut own: Vec<i32> = vec![];
        for v in 0..parent.len() as i32 {
            if v < leaf {
                mask[v as usize] = 1 << v;
            }
            if parent[v as usize] >= 0 {
                mask[parent[v as usize] as usize] += mask[v as usize];
            }
            if v >= leaf && parent[v as usize] >= 0 {
                own.push(mask[v as usize]);
            }
        }
        sets.push(own.clone());
    }
    let mut out: i32 = 0;
    for k in 0..2 {
        for &m in &sets[k as usize] {
            if !sets[(1 - k) as usize].contains(&m) {
                out += 1;
            }
        }
    }
    out
}
```

```csharp
static int RobinsonFoulds(List<int> a, List<int> b, int leaf)
{
    var sets = new List<List<int>>();
    foreach (List<int> parent in new List<List<int>> { a, b }) {
        List<int> mask = Enumerable.Repeat(0, parent.Count).ToList();
        var own = new List<int>();
        for (int v = 0; v < parent.Count; v++)
        {
            if (v < leaf)
            {
                mask[v] = 1 << v;
            }
            if (parent[v] >= 0)
            {
                mask[parent[v]] += mask[v];
            }
            if (v >= leaf && parent[v] >= 0)
            {
                own.Add(mask[v]);
            }
        }
        sets.Add(own);
    }
    int @out = 0;
    for (int k = 0; k < 2; k++)
    {
        foreach (int m in sets[k])
        {
            if (!sets[1 - k].Contains(m))
            {
                @out++;
            }
        }
    }
    return @out;
}
```
