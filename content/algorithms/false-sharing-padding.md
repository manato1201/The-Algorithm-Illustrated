---
name: 偽の共有と、すき間を空ける工夫
category: 並行処理・並列アルゴリズム
subcategory: 並列計算パターン
complexity: 写しの行き来が 書いた回数 → 1 回
summary: 別々の変数なのに、同じ「行」に乗っているせいで写しを取り合ってしまう遅さを、すき間を空けてなくす。
---

## 概要

仕事を 4 人で分けたのに、1 人のときより遅い。1990 年代から、多くの人がこの不思議に悩まされた。キャッシュは 64 バイトほどの行ごとに動くので、となりの変数を別の人が書くだけで、自分の写しまで使えなくなる。変数の間をわざと空けるだけで、何倍も速くなることがある。

## 仕組み

1. 変数が、どの行に乗るかを求める
2. 書くたびに、その行を持っていた人から取り上げる
3. 取り上げた回数を数える
4. すき間を空けて、1 人 1 行にすると 0 に近づく

## 特性・トレードオフ

- **見つけ方**: 行の取り合いの回数を測る道具を使う

## 実装例

`falseSharing(4,16)` の結果は `[16,4]`(図と同じ入力)。

```python
def false_sharing(people: int, writes: int) -> list[int]:
    out = [0, 0]
    for plan in range(2):
        # plan 0 = つめて置く(1 行に 4 つ)、1 = 1 行に 1 つ
        owner = [-1] * 4
        for t in range(writes):
            who = t % people
            line = who // 4 if plan == 0 else who
            steal = owner[line] != who
            if steal:
                out[plan] += 1
            owner[line] = who
    return out
```

```typescript
function falseSharing(people: number, writes: number): number[] {
  const out = [0, 0];
  for (let plan = 0; plan < 2; plan++) {
    // plan 0 = つめて置く(1 行に 4 つ)、1 = 1 行に 1 つ
    const owner = Array<number>(4).fill(-1);
    for (let t = 0; t < writes; t++) {
      const who = t % people;
      const line = plan === 0 ? Math.floor(who / 4) : who;
      const steal = owner[line] !== who;
      if (steal) {
        out[plan]++;
      }
      owner[line] = who;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> falseSharing(int people, int writes) {
    std::vector<int> out = {0, 0};
    for (int plan = 0; plan < 2; plan++) {
        // plan 0 = つめて置く(1 行に 4 つ)、1 = 1 行に 1 つ
        std::vector<int> owner(4, -1);
        for (int t = 0; t < writes; t++) {
            int who = t % people;
            int line = plan == 0 ? who / 4 : who;
            bool steal = owner[line] != who;
            if (steal) {
                out[plan]++;
            }
            owner[line] = who;
        }
    }
    return out;
}
```

```rust
fn false_sharing(people: i32, writes: i32) -> Vec<i32> {
    let mut out = vec![0, 0];
    for plan in 0..2 {
        // plan 0 = つめて置く(1 行に 4 つ)、1 = 1 行に 1 つ
        let mut owner = vec![-1; 4];
        for t in 0..writes {
            let who = t % people;
            let line = if plan == 0 { who / 4 } else { who };
            let steal = owner[line as usize] != who;
            if steal {
                out[plan as usize] += 1;
            }
            owner[line as usize] = who;
        }
    }
    out
}
```

```csharp
static List<int> FalseSharing(int people, int writes)
{
    var @out = new List<int> { 0, 0 };
    for (int plan = 0; plan < 2; plan++)
    {
        // plan 0 = つめて置く(1 行に 4 つ)、1 = 1 行に 1 つ
        List<int> owner = Enumerable.Repeat(-1, 4).ToList();
        for (int t = 0; t < writes; t++)
        {
            int who = t % people;
            int line = plan == 0 ? who / 4 : who;
            bool steal = owner[line] != who;
            if (steal)
            {
                @out[plan]++;
            }
            owner[line] = who;
        }
    }
    return @out;
}
```
