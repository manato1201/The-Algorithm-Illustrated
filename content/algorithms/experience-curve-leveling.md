---
name: 経験値カーブの設計
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: O(レベルの数)
summary: 次のレベルまでの必要な量を式で決め、合計の表を作っておいて、経験値からレベルを二分探索で求める。
---

## 概要

レベルを上げるのに必要な量がずっと同じだと、強くなるほど一瞬で上がってしまう。必要な量を「前の何倍か」で増やすと、1 つ上がるのにかかる時間をそろえられる。式を 1 つ変えるだけで、遊ぶ時間の長さを調整できるのが、表を手で書くより便利なところ。

## 仕組み

1. n → n+1 に必要な量を、基本 × 倍率ⁿ で決める
2. 合計を前もって足しておく
3. 経験値から、合計の表を二分探索してレベルを出す

## 特性・トレードオフ

- **倍率の目安**: 1.1〜1.5。大きいほど後半が長くなる
- **注意**: 敵からもらえる量も、同じくらいの割合で増やす

## 実装例

`levelOf(20,130,10,600)` の結果は `9`(図と同じ入力)。

```python
def level_of(base: int, rate: int, top: int, exp: int) -> int:
    total = [0]
    need = base
    for i in range(1, top):
        total.append(total[i - 1] + need)
        need = need * rate // 100
    lo = 0
    hi = top
    while hi - lo > 1:
        m = (lo + hi) // 2
        ok = total[m] <= exp
        if ok:
            lo = m
        else:
            hi = m
    return lo + 1
```

```typescript
function levelOf(base: number, rate: number, top: number, exp: number): number {
  const total = [0];
  let need = base;
  for (let i = 1; i < top; i++) {
    total.push(total[i - 1] + need);
    need = Math.floor(need * rate / 100);
  }
  let lo = 0;
  let hi = top;
  while (hi - lo > 1) {
    const m = Math.floor((lo + hi) / 2);
    const ok = total[m] <= exp;
    if (ok) {
      lo = m;
    } else {
      hi = m;
    }
  }
  return lo + 1;
}
```

```cpp
#include <vector>

int levelOf(int base, int rate, int top, int exp_) {
    std::vector<int> total = {0};
    int need = base;
    for (int i = 1; i < top; i++) {
        total.push_back(total[i - 1] + need);
        need = need * rate / 100;
    }
    int lo = 0;
    int hi = top;
    while (hi - lo > 1) {
        int m = (lo + hi) / 2;
        bool ok = total[m] <= exp_;
        if (ok) {
            lo = m;
        } else {
            hi = m;
        }
    }
    return lo + 1;
}
```

```rust
fn level_of(base: i32, rate: i32, top: i32, exp: i32) -> i32 {
    let mut total = vec![0];
    let mut need = base;
    for i in 1..top {
        total.push(total[(i - 1) as usize] + need);
        need = need * rate / 100;
    }
    let mut lo: i32 = 0;
    let mut hi = top;
    while hi - lo > 1 {
        let m = (lo + hi) / 2;
        let ok = total[m as usize] <= exp;
        if ok {
            lo = m;
        } else {
            hi = m;
        }
    }
    lo + 1
}
```

```csharp
static int LevelOf(int @base, int rate, int top, int exp)
{
    var total = new List<int> { 0 };
    int need = @base;
    for (int i = 1; i < top; i++)
    {
        total.Add(total[i - 1] + need);
        need = need * rate / 100;
    }
    int lo = 0;
    int hi = top;
    while (hi - lo > 1)
    {
        int m = (lo + hi) / 2;
        bool ok = total[m] <= exp;
        if (ok)
        {
            lo = m;
        }
        else
        {
            hi = m;
        }
    }
    return lo + 1;
}
```
