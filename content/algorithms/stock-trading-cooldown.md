---
name: 休みつきの株取引
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n)
summary: 売った次の日は買えない、という決まりで、何度売買してもよいときの利益の最大。
---

## 概要

「持っている」「売ったばかり」「何もしていない」の 3 つの状態を行き来すると見ると、決まりがどれだけ増えても同じ書き方で解ける。状態機械としての動的計画法のよい例。

## 仕組み

1. 日ごとに 3 つの状態の利益の最大を持つ
2. 持っている = 昨日から持っている、または何もしていない状態から買う
3. 売ったばかり = 昨日持っていて今日売る
4. 何もしていない = 昨日も何もしていない、または昨日売った

## 特性・トレードオフ

- **計算量**: 日数 × 状態の数
- **広げ方**: 手数料、売買の回数の上限も、状態や式を足すだけ
- **コツ**: 状態と矢印の図を先に描くと、式がそのまま出てくる

## 実装例

`cooldown([1,4,5,0,3,6,2])` の結果は `9`(図と同じ入力)。

```python
def cooldown(price: list[int]) -> int:
    hold = -price[0]
    sold = -10**9
    rest = 0
    for i in range(1, len(price)):
        h = max(hold, rest - price[i])
        s = hold + price[i]
        r = max(rest, sold)
        hold = h
        sold = s
        rest = r
    return max(sold, rest)
```

```typescript
function cooldown(price: number[]): number {
  let hold = -price[0];
  let sold = -1e9;
  let rest = 0;
  for (let i = 1; i < price.length; i++) {
    const h = Math.max(hold, rest - price[i]);
    const s = hold + price[i];
    const r = Math.max(rest, sold);
    hold = h;
    sold = s;
    rest = r;
  }
  return Math.max(sold, rest);
}
```

```cpp
#include <algorithm>
#include <vector>

int cooldown(const std::vector<int>& price) {
    int hold = -price[0];
    int sold = -1000000000;
    int rest = 0;
    for (int i = 1; i < (int)price.size(); i++) {
        int h = std::max(hold, rest - price[i]);
        int s = hold + price[i];
        int r = std::max(rest, sold);
        hold = h;
        sold = s;
        rest = r;
    }
    return std::max(sold, rest);
}
```

```rust
fn cooldown(price: &[i32]) -> i32 {
    let mut hold = -price[0];
    let mut sold = -1_000_000_000;
    let mut rest: i32 = 0;
    for i in 1..price.len() as i32 {
        let h = hold.max(rest - price[i as usize]);
        let s = hold + price[i as usize];
        let r = rest.max(sold);
        hold = h;
        sold = s;
        rest = r;
    }
    sold.max(rest)
}
```

```csharp
static int Cooldown(List<int> price)
{
    int hold = -price[0];
    int sold = -1_000_000_000;
    int rest = 0;
    for (int i = 1; i < price.Count; i++)
    {
        int h = Math.Max(hold, rest - price[i]);
        int s = hold + price[i];
        int r = Math.Max(rest, sold);
        hold = h;
        sold = s;
        rest = r;
    }
    return Math.Max(sold, rest);
}
```
