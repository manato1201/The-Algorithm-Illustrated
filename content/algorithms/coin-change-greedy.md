---
name: おつりの貪欲法
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(硬貨の種類)
summary: 大きい硬貨からできるだけ使い、おつりの枚数を少なくする。
---

## 概要

レジの人が自然にやっている方法。日本円のように、小さい硬貨の倍数が続く並びなら必ず最少になる。しかし 1・3・4 円の国で 6 円を払うと、4+1+1 の 3 枚になり、3+3 の 2 枚に負ける。いつ欲張ってよいかを考える入り口になる。

## 仕組み

1. 硬貨を大きい順に並べる
2. いちばん大きい硬貨を、入るだけ使う
3. 残りについて、次に大きい硬貨で同じことをする

## 特性・トレードオフ

- **計算量**: 硬貨の種類だけ
- **正しい条件**: 日本円や米ドルの並びでは最少になる
- **だめなとき**: 動的計画法で全部の金額の最少を求める

## 実装例

`change([500,100,50,10,5,1],768)` の結果は `[1,2,1,1,1,3]`(図と同じ入力)。

```python
def change(coins: list[int], amount: int) -> list[int]:
    used: list[int] = []
    rest = amount
    for c in coins:
        k = rest // c
        used.append(k)
        rest -= k * c
    return used
```

```typescript
function change(coins: number[], amount: number): number[] {
  const used: number[] = [];
  let rest = amount;
  for (const c of coins) {
    const k = Math.floor(rest / c);
    used.push(k);
    rest -= k * c;
  }
  return used;
}
```

```cpp
#include <vector>

std::vector<int> change(const std::vector<int>& coins, int amount) {
    std::vector<int> used;
    int rest = amount;
    for (int c : coins) {
        int k = rest / c;
        used.push_back(k);
        rest -= k * c;
    }
    return used;
}
```

```rust
fn change(coins: &[i32], amount: i32) -> Vec<i32> {
    let mut used: Vec<i32> = vec![];
    let mut rest = amount;
    for &c in coins {
        let k = rest / c;
        used.push(k);
        rest -= k * c;
    }
    used
}
```

```csharp
static List<int> Change(List<int> coins, int amount)
{
    var used = new List<int>();
    int rest = amount;
    foreach (int c in coins)
    {
        int k = rest / c;
        used.Add(k);
        rest -= k * c;
    }
    return used;
}
```
