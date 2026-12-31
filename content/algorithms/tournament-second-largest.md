---
name: 勝ち抜き戦で 2 番目を求める
category: 探索
subcategory: 配列探索
complexity: 比較 n + ⌈log₂ n⌉ − 2 回
summary: 勝ち抜き戦で 1 位を決め、1 位に負けた相手だけから 2 位を選ぶ。
---

## 概要

2 番目に大きい値を素直に求めると、比較が約 2n 回かかる。2 位は必ず 1 位と直接当たって負けているので、勝ち抜き戦の記録を残しておけば、候補は log₂ n 人しかいない。これより少ない回数では求められないことも証明されている。

## 仕組み

1. 隣どうしを戦わせ、勝った方を次の回へ進める
2. 最後に残った 1 位について、負かした相手を集める
3. その中の最大が 2 位

## 特性・トレードオフ

- **比較の回数**: 1 位に n−1 回、2 位に ⌈log₂ n⌉−1 回
- **歴史**: 1883 年に、ルイス・キャロルがテニス大会の 2 位の決め方の不公平さとして論じた
- **一般化**: 続ければ勝ち抜き戦ソートになる

## 実装例

`firstAndSecond([6,3,8,5,9,2,7,4])` の結果は `[9,8]`(図と同じ入力)。

```python
def first_and_second(a: list[int]) -> list[int]:
    n = len(a)
    tree = [0] * (2 * n)
    for i in range(n):
        tree[n + i] = a[i]
    for i in range(n - 1, 0, -1):
        tree[i] = max(tree[2 * i], tree[2 * i + 1])
    at = 1
    second = -10**9
    # 1 位の道をたどり、負かした相手の最大を取る
    while at < n:
        left = tree[2 * at] == tree[1]
        second = max(second, tree[2 * at + 1] if left else tree[2 * at])
        at = 2 * at if left else 2 * at + 1
    return [tree[1], second]
```

```typescript
function firstAndSecond(a: number[]): number[] {
  const n = a.length;
  const tree = Array<number>(2 * n).fill(0);
  for (let i = 0; i < n; i++) {
    tree[n + i] = a[i];
  }
  for (let i = n - 1; i >= 1; i--) {
    tree[i] = Math.max(tree[2 * i], tree[2 * i + 1]);
  }
  let at = 1;
  let second = -1e9;
  // 1 位の道をたどり、負かした相手の最大を取る
  while (at < n) {
    const left = tree[2 * at] === tree[1];
    second = Math.max(second, left ? tree[2 * at + 1] : tree[2 * at]);
    at = left ? 2 * at : 2 * at + 1;
  }
  return [tree[1], second];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> firstAndSecond(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<int> tree(2 * n, 0);
    for (int i = 0; i < n; i++) {
        tree[n + i] = a[i];
    }
    for (int i = n - 1; i >= 1; i--) {
        tree[i] = std::max(tree[2 * i], tree[2 * i + 1]);
    }
    int at = 1;
    int second = -1000000000;
    // 1 位の道をたどり、負かした相手の最大を取る
    while (at < n) {
        bool left = tree[2 * at] == tree[1];
        second = std::max(second, left ? tree[2 * at + 1] : tree[2 * at]);
        at = left ? 2 * at : 2 * at + 1;
    }
    return std::vector<int>{tree[1], second};
}
```

```rust
fn first_and_second(a: &[i32]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut tree = vec![0; (2 * n) as usize];
    for i in 0..n {
        tree[(n + i) as usize] = a[i as usize];
    }
    for i in (1..=n - 1).rev() {
        tree[i as usize] = tree[(2 * i) as usize].max(tree[(2 * i + 1) as usize]);
    }
    let mut at: i32 = 1;
    let mut second = -1_000_000_000;
    // 1 位の道をたどり、負かした相手の最大を取る
    while at < n {
        let left = tree[(2 * at) as usize] == tree[1];
        second = second.max(if left { tree[(2 * at + 1) as usize] } else { tree[(2 * at) as usize] });
        at = if left { 2 * at } else { 2 * at + 1 };
    }
    vec![tree[1], second]
}
```

```csharp
static List<int> FirstAndSecond(List<int> a)
{
    int n = a.Count;
    List<int> tree = Enumerable.Repeat(0, 2 * n).ToList();
    for (int i = 0; i < n; i++)
    {
        tree[n + i] = a[i];
    }
    for (int i = n - 1; i >= 1; i--)
    {
        tree[i] = Math.Max(tree[2 * i], tree[2 * i + 1]);
    }
    int at = 1;
    int second = -1_000_000_000;
    // 1 位の道をたどり、負かした相手の最大を取る
    while (at < n)
    {
        bool left = tree[2 * at] == tree[1];
        second = Math.Max(second, left ? tree[2 * at + 1] : tree[2 * at]);
        at = left ? 2 * at : 2 * at + 1;
    }
    return new List<int> { tree[1], second };
}
```
