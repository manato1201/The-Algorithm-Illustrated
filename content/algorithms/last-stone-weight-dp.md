---
name: 石のぶつけ合い
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n × 合計)
summary: 石を 2 つずつぶつけて差だけを残すとき、最後に残る重さの最小を求める。
---

## 概要

ぶつける順番を考え始めると、組み合わせが多すぎる。よく見ると、どの順番でも結果は「石に + か − を付けた合計」になる。だから、重さができるだけ半分に近い 2 組に分ける問題と同じ。

## 仕組み

1. 合計の半分までで、作れる重さの和をすべて印にする
2. 半分以下で最も大きい和 h を探す
3. 残る重さは 合計 − 2h

## 特性・トレードオフ

- **計算量**: 石の数 × 合計の半分
- **気づき**: 順番の問題が、分け方の問題に変わる
- **速くする**: 印をビットの並びで持つと、ずらして重ねるだけで済む

## 実装例

`lastStone([2,7,4,1,8,1])` の結果は `1`(図と同じ入力)。

```python
def last_stone(w: list[int]) -> int:
    total = sum(w)
    half = total // 2
    can = [False] * (half + 1)
    can[0] = True
    for x in w:
        for s in range(half, x - 1, -1):
            can[s] = can[s] or can[s - x]
    h = half
    while not can[h]:
        h -= 1
    return total - 2 * h
```

```typescript
function lastStone(w: number[]): number {
  const total = w.reduce((s, x) => s + x, 0);
  const half = Math.floor(total / 2);
  const can = Array<boolean>(half + 1).fill(false);
  can[0] = true;
  for (const x of w) {
    for (let s = half; s >= x; s--) {
      can[s] = can[s] || can[s - x];
    }
  }
  let h = half;
  while (!can[h]) {
    h--;
  }
  return total - 2 * h;
}
```

```cpp
#include <numeric>
#include <vector>

int lastStone(const std::vector<int>& w) {
    int total = std::accumulate(w.begin(), w.end(), 0);
    int half = total / 2;
    std::vector<bool> can(half + 1, false);
    can[0] = true;
    for (int x : w) {
        for (int s = half; s >= x; s--) {
            can[s] = can[s] || can[s - x];
        }
    }
    int h = half;
    while (!can[h]) {
        h--;
    }
    return total - 2 * h;
}
```

```rust
fn last_stone(w: &[i32]) -> i32 {
    let total = w.iter().sum::<i32>();
    let half = total / 2;
    let mut can = vec![false; (half + 1) as usize];
    can[0] = true;
    for &x in w {
        for s in (x..=half).rev() {
            can[s as usize] = can[s as usize] || can[(s - x) as usize];
        }
    }
    let mut h = half;
    while !can[h as usize] {
        h -= 1;
    }
    total - 2 * h
}
```

```csharp
static int LastStone(List<int> w)
{
    int total = w.Sum();
    int half = total / 2;
    List<bool> can = Enumerable.Repeat(false, half + 1).ToList();
    can[0] = true;
    foreach (int x in w)
    {
        for (int s = half; s >= x; s--)
        {
            can[s] = can[s] || can[s - x];
        }
    }
    int h = half;
    while (!can[h])
    {
        h--;
    }
    return total - 2 * h;
}
```
