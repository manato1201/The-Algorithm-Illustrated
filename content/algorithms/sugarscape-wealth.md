---
name: シュガースケープ(砂糖を集める人々)
category: シミュレーション・群知能
subcategory: 群れ行動シミュレーション
complexity: "1 歩が O(人数 × 見える範囲)"
summary: 見える中でいちばん砂糖の多い所へ動くだけの人々から、持ち物の大きな差が、ひとりでに生まれる様子を調べる。
---

## 概要

1996 年、エプスタインとアクステルは、社会を人の集まりから「育てる」という考えで、砂糖の山がある世界に単純な人々を住まわせた。みんな同じ決まりで動いているのに、少しの運と目の良さの違いから、わずかな人に富が集まる。社会の不平等や移住を、計算で調べる分野の始まりになった。

## 仕組み

1. 見える範囲で、砂糖がいちばん多い空き地を探す
2. そこへ動いて、砂糖を全部取る
3. 毎日、決まった量を食べる。なくなると、いなくなる
4. 砂糖は少しずつ生え直す

## 特性・トレードオフ

- **差の測り方**: ジニ係数で 1 つの数にできる
- **足せる決まり**: 子ども、取引、病気

## 実装例

`sugarscape(24,8,40,5)` の結果は `[38,61,127,48]`(図と同じ入力)。

```python
def sugarscape(n: int, people: int, days: int, seed: int) -> list[int]:
    most: list[int] = []
    sugar: list[int] = []
    at: list[int] = []
    have: list[int] = []
    eye: list[int] = []
    eat: list[int] = []
    for i in range(n):
        # 砂糖の山は 6 番と 18 番
        d = min(abs(i - 6), abs(i - 18))
        most.append(max(1, 5 - d // 2))
        sugar.append(most[i])
    s = seed
    for k in range(people):
        at.append(k * 3)
        have.append(6)
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        eye.append(s % 4 + 1)
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        eat.append(s % 3 + 1)
    for t in range(1, days + 1):
        for k in range(people):
            if have[k] < 0:
                continue
            best = at[k]
            for i in range(max(0, at[k] - eye[k]), min(n - 1, at[k] + eye[k]) + 1):
                free = True
                for q in range(people):
                    if q != k and have[q] >= 0 and at[q] == i:
                        free = False
                if free and sugar[i] > sugar[best]:
                    best = i
            at[k] = best
            have[k] += sugar[best] - eat[k]
            sugar[best] = 0
            if have[k] < 0:
                have[k] = -1
        for i in range(n):
            sugar[i] = min(most[i], sugar[i] + 1)
    out: list[int] = []
    for v in have:
        if v >= 0:
            out.append(v)
    return out
```

```typescript
function sugarscape(n: number, people: number, days: number, seed: number): number[] {
  const most: number[] = [];
  const sugar: number[] = [];
  const at: number[] = [];
  const have: number[] = [];
  const eye: number[] = [];
  const eat: number[] = [];
  for (let i = 0; i < n; i++) {
    // 砂糖の山は 6 番と 18 番
    const d = Math.min(Math.abs(i - 6), Math.abs(i - 18));
    most.push(Math.max(1, 5 - Math.floor(d / 2)));
    sugar.push(most[i]);
  }
  let s = seed;
  for (let k = 0; k < people; k++) {
    at.push(k * 3);
    have.push(6);
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    eye.push(s % 4 + 1);
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    eat.push(s % 3 + 1);
  }
  for (let t = 1; t <= days; t++) {
    for (let k = 0; k < people; k++) {
      if (have[k] < 0) {
        continue;
      }
      let best = at[k];
      for (let i = Math.max(0, at[k] - eye[k]); i <= Math.min(n - 1, at[k] + eye[k]); i++) {
        let free = true;
        for (let q = 0; q < people; q++) {
          if (q !== k && have[q] >= 0 && at[q] === i) {
            free = false;
          }
        }
        if (free && sugar[i] > sugar[best]) {
          best = i;
        }
      }
      at[k] = best;
      have[k] += sugar[best] - eat[k];
      sugar[best] = 0;
      if (have[k] < 0) {
        have[k] = -1;
      }
    }
    for (let i = 0; i < n; i++) {
      sugar[i] = Math.min(most[i], sugar[i] + 1);
    }
  }
  const out: number[] = [];
  for (const v of have) {
    if (v >= 0) {
      out.push(v);
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<long long> sugarscape(long long n, long long people, long long days, long long seed) {
    std::vector<long long> most;
    std::vector<long long> sugar;
    std::vector<long long> at;
    std::vector<long long> have;
    std::vector<long long> eye;
    std::vector<long long> eat;
    for (long long i = 0; i < n; i++) {
        // 砂糖の山は 6 番と 18 番
        long long d = std::min<long long>(std::abs(i - 6), std::abs(i - 18));
        most.push_back(std::max<long long>(1, 5 - d / 2));
        sugar.push_back(most[i]);
    }
    long long s = seed;
    for (long long k = 0; k < people; k++) {
        at.push_back(k * 3);
        have.push_back(6);
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        eye.push_back(s % 4 + 1);
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        eat.push_back(s % 3 + 1);
    }
    for (long long t = 1; t <= days; t++) {
        for (long long k = 0; k < people; k++) {
            if (have[k] < 0) {
                continue;
            }
            long long best = at[k];
            for (long long i = std::max<long long>(0, at[k] - eye[k]); i <= std::min<long long>(n - 1, at[k] + eye[k]); i++) {
                bool free = true;
                for (long long q = 0; q < people; q++) {
                    if (q != k && have[q] >= 0 && at[q] == i) {
                        free = false;
                    }
                }
                if (free && sugar[i] > sugar[best]) {
                    best = i;
                }
            }
            at[k] = best;
            have[k] += sugar[best] - eat[k];
            sugar[best] = 0;
            if (have[k] < 0) {
                have[k] = -1;
            }
        }
        for (long long i = 0; i < n; i++) {
            sugar[i] = std::min<long long>(most[i], sugar[i] + 1);
        }
    }
    std::vector<long long> out;
    for (long long v : have) {
        if (v >= 0) {
            out.push_back(v);
        }
    }
    return out;
}
```

```rust
fn sugarscape(n: i64, people: i64, days: i64, seed: i64) -> Vec<i64> {
    let mut most: Vec<i64> = vec![];
    let mut sugar: Vec<i64> = vec![];
    let mut at: Vec<i64> = vec![];
    let mut have: Vec<i64> = vec![];
    let mut eye: Vec<i64> = vec![];
    let mut eat: Vec<i64> = vec![];
    for i in 0..n {
        // 砂糖の山は 6 番と 18 番
        let d = (i - 6).abs().min((i - 18).abs());
        most.push(1_i64.max(5 - d / 2));
        sugar.push(most[i as usize]);
    }
    let mut s = seed;
    for k in 0..people {
        at.push(k * 3);
        have.push(6);
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        eye.push(s % 4 + 1);
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        eat.push(s % 3 + 1);
    }
    for t in 1..=days {
        for k in 0..people {
            if have[k as usize] < 0 {
                continue;
            }
            let mut best = at[k as usize];
            for i in 0_i64.max(at[k as usize] - eye[k as usize])..=(n - 1).min(at[k as usize] + eye[k as usize]) {
                let mut free = true;
                for q in 0..people {
                    if q != k && have[q as usize] >= 0 && at[q as usize] == i {
                        free = false;
                    }
                }
                if free && sugar[i as usize] > sugar[best as usize] {
                    best = i;
                }
            }
            at[k as usize] = best;
            have[k as usize] += sugar[best as usize] - eat[k as usize];
            sugar[best as usize] = 0;
            if have[k as usize] < 0 {
                have[k as usize] = -1;
            }
        }
        for i in 0..n {
            sugar[i as usize] = most[i as usize].min(sugar[i as usize] + 1);
        }
    }
    let mut out: Vec<i64> = vec![];
    for &v in &have {
        if v >= 0 {
            out.push(v);
        }
    }
    out
}
```

```csharp
static List<long> Sugarscape(long n, long people, long days, long seed)
{
    var most = new List<long>();
    var sugar = new List<long>();
    var at = new List<long>();
    var have = new List<long>();
    var eye = new List<long>();
    var eat = new List<long>();
    for (long i = 0; i < n; i++)
    {
        // 砂糖の山は 6 番と 18 番
        long d = Math.Min(Math.Abs(i - 6), Math.Abs(i - 18));
        most.Add(Math.Max(1, 5 - d / 2));
        sugar.Add(most[(int)i]);
    }
    long s = seed;
    for (long k = 0; k < people; k++)
    {
        at.Add(k * 3);
        have.Add(6);
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        eye.Add(s % 4 + 1);
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        eat.Add(s % 3 + 1);
    }
    for (long t = 1; t <= days; t++)
    {
        for (long k = 0; k < people; k++)
        {
            if (have[(int)k] < 0)
            {
                continue;
            }
            long best = at[(int)k];
            for (long i = Math.Max(0, at[(int)k] - eye[(int)k]); i <= Math.Min(n - 1, at[(int)k] + eye[(int)k]); i++)
            {
                bool free = true;
                for (long q = 0; q < people; q++)
                {
                    if (q != k && have[(int)q] >= 0 && at[(int)q] == i)
                    {
                        free = false;
                    }
                }
                if (free && sugar[(int)i] > sugar[(int)best])
                {
                    best = i;
                }
            }
            at[(int)k] = best;
            have[(int)k] += sugar[(int)best] - eat[(int)k];
            sugar[(int)best] = 0;
            if (have[(int)k] < 0)
            {
                have[(int)k] = -1;
            }
        }
        for (long i = 0; i < n; i++)
        {
            sugar[(int)i] = Math.Min(most[(int)i], sugar[(int)i] + 1);
        }
    }
    var @out = new List<long>();
    foreach (long v in have)
    {
        if (v >= 0)
        {
            @out.Add(v);
        }
    }
    return @out;
}
```
