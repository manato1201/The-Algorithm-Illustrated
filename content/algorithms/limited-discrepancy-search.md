---
name: 限定不一致探索
category: 探索
subcategory: グラフ・経路探索
complexity: O(深さ^k)
summary: 経験則に逆らう回数を 0 回、1 回、2 回…と増やしながら木を探す。
---

## 概要

「たぶんこちら」という経験則がよく当たるなら、間違いは数回しかない。ところが深さ優先探索は、最後の方の選択から変えていくので、最初の 1 回の間違いを直すまでに時間がかかる。逆らう回数の少ない道から試せば、早く良い答えに着く。

## 仕組み

1. 経験則に従う枝を左、逆らう枝を右とする
2. まず、逆らう回数 0 の道(ずっと左)を試す
3. 見つからなければ、逆らう回数を 1 回、2 回と増やす

## 特性・トレードオフ

- **強い場面**: 経験則がよく当たり、木が深いとき
- **手間**: 回数を増やすたびに、上の方の点をもう一度通る
- **仲間**: 反復深化は「深さ」を、これは「逆らう回数」を増やす

## 実装例

`limitedDiscrepancy([7,9,8,4,6,5,1,3],2)` の結果は `6`(図と同じ入力)。

```python
def probe(cost: list[int], limit: int, node: int, left: int, seen: list[int]) -> int:
    if node >= len(cost):
        leaf = node - len(cost)
        if left != 0:
            return -1
        seen.append(leaf)
        return leaf if cost[leaf] <= 1 else -1
    a = probe(cost, limit, 2 * node, left, seen)
    if a >= 0 or left == 0:
        return a
    return probe(cost, limit, 2 * node + 1, left - 1, seen)


def limited_discrepancy(cost: list[int], most: int) -> int:
    seen: list[int] = []
    for limit in range(most + 1):
        hit = probe(cost, limit, 1, limit, seen)
        if hit >= 0:
            return hit
    return -1
```

```typescript
function probe(cost: number[], limit: number, node: number, left: number, seen: number[]): number {
  if (node >= cost.length) {
    const leaf = node - cost.length;
    if (left !== 0) {
      return -1;
    }
    seen.push(leaf);
    return cost[leaf] <= 1 ? leaf : -1;
  }
  const a = probe(cost, limit, 2 * node, left, seen);
  if (a >= 0 || left === 0) {
    return a;
  }
  return probe(cost, limit, 2 * node + 1, left - 1, seen);
}

function limitedDiscrepancy(cost: number[], most: number): number {
  const seen: number[] = [];
  for (let limit = 0; limit <= most; limit++) {
    const hit = probe(cost, limit, 1, limit, seen);
    if (hit >= 0) {
      return hit;
    }
  }
  return -1;
}
```

```cpp
#include <vector>

int probe(const std::vector<int>& cost, int limit, int node, int left, std::vector<int>& seen) {
    if (node >= (int)cost.size()) {
        int leaf = node - (int)cost.size();
        if (left != 0) {
            return -1;
        }
        seen.push_back(leaf);
        return cost[leaf] <= 1 ? leaf : -1;
    }
    int a = probe(cost, limit, 2 * node, left, seen);
    if (a >= 0 || left == 0) {
        return a;
    }
    return probe(cost, limit, 2 * node + 1, left - 1, seen);
}

int limitedDiscrepancy(const std::vector<int>& cost, int most) {
    std::vector<int> seen;
    for (int limit = 0; limit <= most; limit++) {
        int hit = probe(cost, limit, 1, limit, seen);
        if (hit >= 0) {
            return hit;
        }
    }
    return -1;
}
```

```rust
fn probe(cost: &[i32], limit: i32, node: i32, left: i32, seen: &mut Vec<i32>) -> i32 {
    if node >= cost.len() as i32 {
        let leaf = node - cost.len() as i32;
        if left != 0 {
            return -1;
        }
        seen.push(leaf);
        return if cost[leaf as usize] <= 1 { leaf } else { -1 };
    }
    let a = probe(cost, limit, 2 * node, left, seen);
    if a >= 0 || left == 0 {
        return a;
    }
    probe(cost, limit, 2 * node + 1, left - 1, seen)
}

fn limited_discrepancy(cost: &[i32], most: i32) -> i32 {
    let mut seen: Vec<i32> = vec![];
    for limit in 0..=most {
        let hit = probe(cost, limit, 1, limit, &mut seen);
        if hit >= 0 {
            return hit;
        }
    }
    -1
}
```

```csharp
static int Probe(List<int> cost, int limit, int node, int left, List<int> seen)
{
    if (node >= cost.Count)
    {
        int leaf = node - cost.Count;
        if (left != 0)
        {
            return -1;
        }
        seen.Add(leaf);
        return cost[leaf] <= 1 ? leaf : -1;
    }
    int a = Probe(cost, limit, 2 * node, left, seen);
    if (a >= 0 || left == 0)
    {
        return a;
    }
    return Probe(cost, limit, 2 * node + 1, left - 1, seen);
}

static int LimitedDiscrepancy(List<int> cost, int most)
{
    var seen = new List<int>();
    for (int limit = 0; limit <= most; limit++)
    {
        int hit = Probe(cost, limit, 1, limit, seen);
        if (hit >= 0)
        {
            return hit;
        }
    }
    return -1;
}
```
