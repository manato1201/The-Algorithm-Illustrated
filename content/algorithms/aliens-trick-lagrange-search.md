---
name: ラグランジュ緩和の二分探索(エイリアン DP)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n log V)
summary: 「ちょうど k 個選ぶ」を「1 個ごとに罰金 λ を払う」に変え、罰金を二分探索して k 個に合わせる。
---

## 概要

「ちょうど k 個」という条件は、動的計画法の表を k 倍に大きくする。1 個選ぶたびに料金を取ることにすれば、個数を覚えなくてよい。料金を上げれば選ぶ数は減るので、ちょうど k 個になる料金を二分探索できる。2016 年の国際大会の「エイリアン」の問題で広まった。

## 仕組み

1. 料金 λ を決めて、個数を気にせず最もよい選び方を求める
2. 選んだ個数が k より多ければ料金を上げ、少なければ下げる
3. 最後に、払った料金 λ × k を戻す

## 特性・トレードオフ

- **条件**: k を増やしたときの得が、だんだん減っていくこと
- **計算量**: 二分探索の回数 × O(n)

## 実装例

`pickExactly([25,49,36,12,48,37,23,59],3)` の結果は `156`(図と同じ入力)。

```python
def pick_exactly(data: list[int], k: int) -> int:
    lo = 0
    hi = 128
    out = 0
    while lo < hi:
        fee = (lo + hi) // 2
        # 料金を引いた得と、そのときの個数(同じ得なら多い方)
        a = 0
        an = 0
        b = 0
        bn = 0
        for v in data:
            take = a + v - fee
            tn = an + 1
            better = take > b or take == b and tn > bn
            a = b
            an = bn
            if better:
                b = take
                bn = tn
        if bn >= k:
            lo = fee + 1
            out = b + fee * k
        else:
            hi = fee
    return out
```

```typescript
function pickExactly(data: number[], k: number): number {
  let lo = 0;
  let hi = 128;
  let out = 0;
  while (lo < hi) {
    const fee = Math.floor((lo + hi) / 2);
    // 料金を引いた得と、そのときの個数(同じ得なら多い方)
    let a = 0;
    let an = 0;
    let b = 0;
    let bn = 0;
    for (const v of data) {
      const take = a + v - fee;
      const tn = an + 1;
      const better = take > b || take === b && tn > bn;
      a = b;
      an = bn;
      if (better) {
        b = take;
        bn = tn;
      }
    }
    if (bn >= k) {
      lo = fee + 1;
      out = b + fee * k;
    } else {
      hi = fee;
    }
  }
  return out;
}
```

```cpp
#include <vector>

int pickExactly(const std::vector<int>& data, int k) {
    int lo = 0;
    int hi = 128;
    int out = 0;
    while (lo < hi) {
        int fee = (lo + hi) / 2;
        // 料金を引いた得と、そのときの個数(同じ得なら多い方)
        int a = 0;
        int an = 0;
        int b = 0;
        int bn = 0;
        for (int v : data) {
            int take = a + v - fee;
            int tn = an + 1;
            bool better = take > b || take == b && tn > bn;
            a = b;
            an = bn;
            if (better) {
                b = take;
                bn = tn;
            }
        }
        if (bn >= k) {
            lo = fee + 1;
            out = b + fee * k;
        } else {
            hi = fee;
        }
    }
    return out;
}
```

```rust
fn pick_exactly(data: &[i32], k: i32) -> i32 {
    let mut lo: i32 = 0;
    let mut hi: i32 = 128;
    let mut out: i32 = 0;
    while lo < hi {
        let fee = (lo + hi) / 2;
        // 料金を引いた得と、そのときの個数(同じ得なら多い方)
        let mut a: i32 = 0;
        let mut an: i32 = 0;
        let mut b: i32 = 0;
        let mut bn: i32 = 0;
        for &v in data {
            let take = a + v - fee;
            let tn = an + 1;
            let better = take > b || take == b && tn > bn;
            a = b;
            an = bn;
            if better {
                b = take;
                bn = tn;
            }
        }
        if bn >= k {
            lo = fee + 1;
            out = b + fee * k;
        } else {
            hi = fee;
        }
    }
    out
}
```

```csharp
static int PickExactly(List<int> data, int k)
{
    int lo = 0;
    int hi = 128;
    int @out = 0;
    while (lo < hi)
    {
        int fee = (lo + hi) / 2;
        // 料金を引いた得と、そのときの個数(同じ得なら多い方)
        int a = 0;
        int an = 0;
        int b = 0;
        int bn = 0;
        foreach (int v in data)
        {
            int take = a + v - fee;
            int tn = an + 1;
            bool better = take > b || take == b && tn > bn;
            a = b;
            an = bn;
            if (better)
            {
                b = take;
                bn = tn;
            }
        }
        if (bn >= k)
        {
            lo = fee + 1;
            @out = b + fee * k;
        }
        else
        {
            hi = fee;
        }
    }
    return @out;
}
```
