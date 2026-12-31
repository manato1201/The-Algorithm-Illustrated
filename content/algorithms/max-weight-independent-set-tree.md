---
name: 木の最大独立集合
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(V)
summary: 隣り合う点を同時に選ばずに、木の点の重みの合計を最大にする。
---

## 概要

「上司と部下を同時に招かないパーティー」の問題。ふつうのグラフでは難しいが、木なら「自分を選ぶ」「選ばない」の 2 つの値を子から親へ集めるだけで解ける。木の上の動的計画法の基本。

## 仕組み

1. 葉から順に、選ぶ場合と選ばない場合の最大を求める
2. 選ぶなら、子はどれも選ばない
3. 選ばないなら、子は良い方を取る
4. 根の良い方が答え

## 特性・トレードオフ

- **計算量**: 点を 1 回ずつ見る O(V)
- **復元**: 根から順に、どちらを取ったかをたどる
- **仲間**: 木の最小頂点被覆、木の最大マッチングも同じ形

## 実装例

`partyTree([-1,0,0,1,1,2,2],[10,5,8,6,7,3,4])` の結果は `30`(図と同じ入力)。

```python
def party_tree(parent: list[int], w: list[int]) -> int:
    n = len(parent)
    take = w[:]
    skip = [0] * n
    # 親の番号は自分より小さいので、後ろから見れば子が先になる
    for v in range(n - 1, -1, -1):
        if v > 0:
            take[parent[v]] += skip[v]
            skip[parent[v]] += max(take[v], skip[v])
    picked = [False] * n
    for v in range(n):
        picked[v] = take[v] > skip[v] and (v == 0 or not picked[parent[v]])
    return max(take[0], skip[0])
```

```typescript
function partyTree(parent: number[], w: number[]): number {
  const n = parent.length;
  const take = [...w];
  const skip = Array<number>(n).fill(0);
  // 親の番号は自分より小さいので、後ろから見れば子が先になる
  for (let v = n - 1; v >= 0; v--) {
    if (v > 0) {
      take[parent[v]] += skip[v];
      skip[parent[v]] += Math.max(take[v], skip[v]);
    }
  }
  const picked = Array<boolean>(n).fill(false);
  for (let v = 0; v < n; v++) {
    picked[v] = take[v] > skip[v] && (v === 0 || !picked[parent[v]]);
  }
  return Math.max(take[0], skip[0]);
}
```

```cpp
#include <algorithm>
#include <vector>

int partyTree(const std::vector<int>& parent, const std::vector<int>& w) {
    int n = (int)parent.size();
    std::vector<int> take = w;
    std::vector<int> skip(n, 0);
    // 親の番号は自分より小さいので、後ろから見れば子が先になる
    for (int v = n - 1; v >= 0; v--) {
        if (v > 0) {
            take[parent[v]] += skip[v];
            skip[parent[v]] += std::max(take[v], skip[v]);
        }
    }
    std::vector<bool> picked(n, false);
    for (int v = 0; v < n; v++) {
        picked[v] = take[v] > skip[v] && (v == 0 || !picked[parent[v]]);
    }
    return std::max(take[0], skip[0]);
}
```

```rust
fn party_tree(parent: &[i32], w: &[i32]) -> i32 {
    let n = parent.len() as i32;
    let mut take = w.to_vec();
    let mut skip = vec![0; n as usize];
    // 親の番号は自分より小さいので、後ろから見れば子が先になる
    for v in (0..=n - 1).rev() {
        if v > 0 {
            take[parent[v as usize] as usize] += skip[v as usize];
            skip[parent[v as usize] as usize] += take[v as usize].max(skip[v as usize]);
        }
    }
    let mut picked = vec![false; n as usize];
    for v in 0..n {
        picked[v as usize] = take[v as usize] > skip[v as usize] && (v == 0 || !picked[parent[v as usize] as usize]);
    }
    take[0].max(skip[0])
}
```

```csharp
static int PartyTree(List<int> parent, List<int> w)
{
    int n = parent.Count;
    var take = new List<int>(w);
    List<int> skip = Enumerable.Repeat(0, n).ToList();
    // 親の番号は自分より小さいので、後ろから見れば子が先になる
    for (int v = n - 1; v >= 0; v--)
    {
        if (v > 0)
        {
            take[parent[v]] += skip[v];
            skip[parent[v]] += Math.Max(take[v], skip[v]);
        }
    }
    List<bool> picked = Enumerable.Repeat(false, n).ToList();
    for (int v = 0; v < n; v++)
    {
        picked[v] = take[v] > skip[v] && (v == 0 || !picked[parent[v]]);
    }
    return Math.Max(take[0], skip[0]);
}
```
