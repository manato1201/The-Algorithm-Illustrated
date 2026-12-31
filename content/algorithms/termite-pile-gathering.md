---
name: シロアリの山作り
category: シミュレーション・群知能
subcategory: 群れ行動シミュレーション
complexity: "1 歩が O(アリの数)"
summary: 木くずに当たったら拾い、別の木くずに当たったらその横に置く。だれも命令しないのに、散らばった木くずが山に集まる。
---

## 概要

シロアリは、設計図も指揮者もなしに、人の背より高い塚を作る。1994 年、レズニックは、子どもも試せる言葉 StarLogo で、「拾う・置く」の 2 つの決まりだけのシロアリを見せた。山は消えることはあっても新しくはできないので、必ず数が減っていく。集まりの知恵を学ぶ見本になっている。

## 仕組み

1. でたらめに歩く
2. 手ぶらで木くずに当たったら、拾う
3. 持っているときに別の木くずに当たったら、となりの空き地に置く
4. くり返すと、山の数が減っていく

## 特性・トレードオフ

- **理由**: 山は消えることはあっても、新しくできることはない
- **仲間**: 似た物どうしを集める形にすると、データの分類に使える

## 実装例

`termites(36,6,3000,5)` の結果は `[0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]`(図と同じ入力)。

```python
def termites(n: int, ants: int, steps: int, seed: int) -> list[int]:
    wood = [0] * n
    at: list[int] = []
    hold = [0] * ants
    s = seed
    left = 14
    while left > 0:
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        i = s % n
        if wood[i] == 0:
            wood[i] = 1
            left -= 1
    for k in range(ants):
        at.append(k * (n // ants))
    for t in range(1, steps + 1):
        for k in range(ants):
            s = s * 16807 % 2147483647 * 16807 % 2147483647
            go = 1 if s % 2 == 0 else -1
            at[k] = (at[k] + go + n) % n
            if wood[at[k]] == 0:
                continue
            if hold[k] == 0:
                hold[k] = 1
                wood[at[k]] = 0
                # 拾ったら、少し離れた所へ跳ぶ
                s = s * 16807 % 2147483647 * 16807 % 2147483647
                at[k] = (at[k] + s % n) % n
            else:
                i = at[k]
                while wood[i] == 1:
                    i = (i + go + n) % n
                wood[i] = 1
                hold[k] = 0
                s = s * 16807 % 2147483647 * 16807 % 2147483647
                at[k] = (at[k] + s % n) % n
    # 持ったままの分を、固まりの横に置く
    for k in range(ants):
        if hold[k] == 0:
            continue
        i = at[k]
        while wood[i] == 0:
            i = (i + 1) % n
        while wood[i] == 1:
            i = (i + 1) % n
        wood[i] = 1
        hold[k] = 0
    return wood
```

```typescript
function termites(n: number, ants: number, steps: number, seed: number): number[] {
  const wood = Array<number>(n).fill(0);
  const at: number[] = [];
  const hold = Array<number>(ants).fill(0);
  let s = seed;
  let left = 14;
  while (left > 0) {
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const i = s % n;
    if (wood[i] === 0) {
      wood[i] = 1;
      left--;
    }
  }
  for (let k = 0; k < ants; k++) {
    at.push(k * Math.floor(n / ants));
  }
  for (let t = 1; t <= steps; t++) {
    for (let k = 0; k < ants; k++) {
      s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
      const go = s % 2 === 0 ? 1 : -1;
      at[k] = (at[k] + go + n) % n;
      if (wood[at[k]] === 0) {
        continue;
      }
      if (hold[k] === 0) {
        hold[k] = 1;
        wood[at[k]] = 0;
        // 拾ったら、少し離れた所へ跳ぶ
        s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
        at[k] = (at[k] + s % n) % n;
      } else {
        let i = at[k];
        while (wood[i] === 1) {
          i = (i + go + n) % n;
        }
        wood[i] = 1;
        hold[k] = 0;
        s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
        at[k] = (at[k] + s % n) % n;
      }
    }
  }
  // 持ったままの分を、固まりの横に置く
  for (let k = 0; k < ants; k++) {
    if (hold[k] === 0) {
      continue;
    }
    let i = at[k];
    while (wood[i] === 0) {
      i = (i + 1) % n;
    }
    while (wood[i] === 1) {
      i = (i + 1) % n;
    }
    wood[i] = 1;
    hold[k] = 0;
  }
  return wood;
}
```

```cpp
#include <vector>

std::vector<long long> termites(long long n, long long ants, long long steps, long long seed) {
    std::vector<long long> wood(n, 0);
    std::vector<long long> at;
    std::vector<long long> hold(ants, 0);
    long long s = seed;
    long long left = 14;
    while (left > 0) {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long long i = s % n;
        if (wood[i] == 0) {
            wood[i] = 1;
            left--;
        }
    }
    for (long long k = 0; k < ants; k++) {
        at.push_back(k * (n / ants));
    }
    for (long long t = 1; t <= steps; t++) {
        for (long long k = 0; k < ants; k++) {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            long long go = s % 2 == 0 ? 1 : -1;
            at[k] = (at[k] + go + n) % n;
            if (wood[at[k]] == 0) {
                continue;
            }
            if (hold[k] == 0) {
                hold[k] = 1;
                wood[at[k]] = 0;
                // 拾ったら、少し離れた所へ跳ぶ
                s = s * 16807 % 2147483647 * 16807 % 2147483647;
                at[k] = (at[k] + s % n) % n;
            } else {
                long long i = at[k];
                while (wood[i] == 1) {
                    i = (i + go + n) % n;
                }
                wood[i] = 1;
                hold[k] = 0;
                s = s * 16807 % 2147483647 * 16807 % 2147483647;
                at[k] = (at[k] + s % n) % n;
            }
        }
    }
    // 持ったままの分を、固まりの横に置く
    for (long long k = 0; k < ants; k++) {
        if (hold[k] == 0) {
            continue;
        }
        long long i = at[k];
        while (wood[i] == 0) {
            i = (i + 1) % n;
        }
        while (wood[i] == 1) {
            i = (i + 1) % n;
        }
        wood[i] = 1;
        hold[k] = 0;
    }
    return wood;
}
```

```rust
fn termites(n: i64, ants: i64, steps: i64, seed: i64) -> Vec<i64> {
    let mut wood = vec![0; n as usize];
    let mut at: Vec<i64> = vec![];
    let mut hold = vec![0; ants as usize];
    let mut s = seed;
    let mut left: i64 = 14;
    while left > 0 {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let mut i = s % n;
        if wood[i as usize] == 0 {
            wood[i as usize] = 1;
            left -= 1;
        }
    }
    for k in 0..ants {
        at.push(k * (n / ants));
    }
    for t in 1..=steps {
        for k in 0..ants {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            let go = if s % 2 == 0 { 1 } else { -1 };
            at[k as usize] = (at[k as usize] + go + n) % n;
            if wood[at[k as usize] as usize] == 0 {
                continue;
            }
            if hold[k as usize] == 0 {
                hold[k as usize] = 1;
                wood[at[k as usize] as usize] = 0;
                // 拾ったら、少し離れた所へ跳ぶ
                s = s * 16807 % 2147483647 * 16807 % 2147483647;
                at[k as usize] = (at[k as usize] + s % n) % n;
            } else {
                let mut i = at[k as usize];
                while wood[i as usize] == 1 {
                    i = (i + go + n) % n;
                }
                wood[i as usize] = 1;
                hold[k as usize] = 0;
                s = s * 16807 % 2147483647 * 16807 % 2147483647;
                at[k as usize] = (at[k as usize] + s % n) % n;
            }
        }
    }
    // 持ったままの分を、固まりの横に置く
    for k in 0..ants {
        if hold[k as usize] == 0 {
            continue;
        }
        let mut i = at[k as usize];
        while wood[i as usize] == 0 {
            i = (i + 1) % n;
        }
        while wood[i as usize] == 1 {
            i = (i + 1) % n;
        }
        wood[i as usize] = 1;
        hold[k as usize] = 0;
    }
    wood
}
```

```csharp
static List<long> Termites(long n, long ants, long steps, long seed)
{
    List<long> wood = Enumerable.Repeat((long)0, (int)n).ToList();
    var at = new List<long>();
    List<long> hold = Enumerable.Repeat((long)0, (int)ants).ToList();
    long s = seed;
    long left = 14;
    while (left > 0)
    {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long i = s % n;
        if (wood[(int)i] == 0)
        {
            wood[(int)i] = 1;
            left--;
        }
    }
    for (long k = 0; k < ants; k++)
    {
        at.Add(k * (n / ants));
    }
    for (long t = 1; t <= steps; t++)
    {
        for (long k = 0; k < ants; k++)
        {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            long go = s % 2 == 0 ? 1 : -1;
            at[(int)k] = (at[(int)k] + go + n) % n;
            if (wood[(int)at[(int)k]] == 0)
            {
                continue;
            }
            if (hold[(int)k] == 0)
            {
                hold[(int)k] = 1;
                wood[(int)at[(int)k]] = 0;
                // 拾ったら、少し離れた所へ跳ぶ
                s = s * 16807 % 2147483647 * 16807 % 2147483647;
                at[(int)k] = (at[(int)k] + s % n) % n;
            }
            else
            {
                long i = at[(int)k];
                while (wood[(int)i] == 1)
                {
                    i = (i + go + n) % n;
                }
                wood[(int)i] = 1;
                hold[(int)k] = 0;
                s = s * 16807 % 2147483647 * 16807 % 2147483647;
                at[(int)k] = (at[(int)k] + s % n) % n;
            }
        }
    }
    // 持ったままの分を、固まりの横に置く
    for (long k = 0; k < ants; k++)
    {
        if (hold[(int)k] == 0)
        {
            continue;
        }
        long i = at[(int)k];
        while (wood[(int)i] == 0)
        {
            i = (i + 1) % n;
        }
        while (wood[(int)i] == 1)
        {
            i = (i + 1) % n;
        }
        wood[(int)i] = 1;
        hold[(int)k] = 0;
    }
    return wood;
}
```
