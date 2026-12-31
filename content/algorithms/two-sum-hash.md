---
name: "2 つの和(ハッシュで相手を探す)"
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: 「いまの数の相手」がもう出てきたかを表で調べ、足すと決まった値になる 2 つを 1 回の走査で見つける。
---

## 概要

2 つ選んで足すと目標になる組を探すとき、全部の組を試すと n² 回かかる。しかし、1 つ決めれば相手は「目標 − その数」と 1 つに決まる。出てきた数を表に書いておけば、相手がいるかは一瞬で分かる。「探す」を「引く」に変える、最も有名な練習問題。

## 仕組み

1. 左から 1 つずつ見る
2. 「目標 − いまの数」が表にあれば、それが答え
3. なければ、いまの数と場所を表に書いて進む

## 特性・トレードオフ

- **計算量**: O(n)。並べて両端から探すなら O(n log n)
- **工夫**: 先に調べてから書くと、自分自身を相手にしない

## 実装例

`twoSum([8,3,14,5,11,7,2],18)` の結果は `[4,5]`(図と同じ入力)。

```python
def two_sum(data: list[int], goal: int) -> list[int]:
    seen: dict[int, int] = {}
    for i in range(len(data)):
        want = goal - data[i]
        if want in seen:
            j = seen[want]
            return [j, i]
        seen[data[i]] = i
    return []
```

```typescript
function twoSum(data: number[], goal: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < data.length; i++) {
    const want = goal - data[i];
    if (seen.has(want)) {
      const j = seen.get(want)!;
      return [j, i];
    }
    seen.set(data[i], i);
  }
  return [];
}
```

```cpp
#include <map>
#include <vector>

std::vector<int> twoSum(const std::vector<int>& data, int goal) {
    std::map<int, int> seen;
    for (int i = 0; i < (int)data.size(); i++) {
        int want = goal - data[i];
        if (seen.count(want) > 0) {
            int j = seen.at(want);
            return std::vector<int>{j, i};
        }
        seen[data[i]] = i;
    }
    return std::vector<int>{};
}
```

```rust
use std::collections::BTreeMap;

fn two_sum(data: &[i32], goal: i32) -> Vec<i32> {
    let mut seen: BTreeMap<i32, i32> = BTreeMap::new();
    for i in 0..data.len() as i32 {
        let want = goal - data[i as usize];
        if seen.contains_key(&want) {
            let j = seen[&want];
            return vec![j, i];
        }
        seen.insert(data[i as usize], i);
    }
    vec![]
}
```

```csharp
static List<int> TwoSum(List<int> data, int goal)
{
    var seen = new Dictionary<int, int>();
    for (int i = 0; i < data.Count; i++)
    {
        int want = goal - data[i];
        if (seen.ContainsKey(want))
        {
            int j = seen[want];
            return new List<int> { j, i };
        }
        seen[data[i]] = i;
    }
    return new List<int>();
}
```
