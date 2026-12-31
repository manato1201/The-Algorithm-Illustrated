---
name: アプリオリ法
category: 機械学習
subcategory: 教師なし学習
complexity: 組み合わせによる
summary: よく一緒に買われる品物の組を、「少ない組を含む組は調べない」ことで速く見つける。
---

## 概要

「おむつを買う人はビールも買う」のような決まりを、買い物の記録から見つけたい。品物の組は数え切れないほどあるが、ある組がめったに出ないなら、それを含む大きな組も必ず出ない。1994 年のこの気づきで、調べる組が激減した。

## 仕組み

1. 品物 1 つずつの回数を数え、少ないものを捨てる
2. 残った組どうしを合わせて、1 つ大きい組の候補を作る
3. 数えて捨てる、をくり返す

## 特性・トレードオフ

- **名前の由来**: 先に分かっていること(a priori)を使うから
- **弱点**: 記録を何度も読む。FP-growth はそれを 2 回にする

## 実装例

`apriori([[0,1,2],[0,1],[0,2,3],[0,1,2],[1,2],[0,1,2,3]],4,3)` の結果は `[1,2,4,3,5,6,7]`(図と同じ入力)。

```python
def apriori(carts: list[list[int]], items: int, least: int) -> list[int]:
    bits: list[int] = []
    out: list[int] = []
    for c in carts:
        b = 0
        for i in c:
            b |= 1 << i
        bits.append(b)
    level: list[int] = []
    for i in range(items):
        level.append(1 << i)
    while len(level) > 0:
        keep: list[int] = []
        for s in level:
            count = 0
            for b in bits:
                if b & s == s:
                    count += 1
            if count >= least:
                keep.append(s)
                out.append(s)
        level = []
        for i in range(len(keep)):
            for j in range(i + 1, len(keep)):
                s = keep[i] | keep[j]
                if bin(s).count("1") == bin(keep[i]).count("1") + 1 and not s in level:
                    level.append(s)
    return out
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function apriori(carts: number[][], items: number, least: number): number[] {
  const bits: number[] = [];
  const out: number[] = [];
  for (const c of carts) {
    let b = 0;
    for (const i of c) {
      b |= 1 << i;
    }
    bits.push(b);
  }
  let level: number[] = [];
  for (let i = 0; i < items; i++) {
    level.push(1 << i);
  }
  while (level.length > 0) {
    const keep: number[] = [];
    for (const s of level) {
      let count = 0;
      for (const b of bits) {
        if ((b & s) === s) {
          count++;
        }
      }
      if (count >= least) {
        keep.push(s);
        out.push(s);
      }
    }
    level = [];
    for (let i = 0; i < keep.length; i++) {
      for (let j = i + 1; j < keep.length; j++) {
        const s = keep[i] | keep[j];
        if (popcount(s) === popcount(keep[i]) + 1 && !level.includes(s)) {
          level.push(s);
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <bit>
#include <vector>

std::vector<int> apriori(const std::vector<std::vector<int>>& carts, int items, int least) {
    std::vector<int> bits;
    std::vector<int> out;
    for (const std::vector<int>& c : carts) {
        int b = 0;
        for (int i : c) {
            b |= 1 << i;
        }
        bits.push_back(b);
    }
    std::vector<int> level;
    for (int i = 0; i < items; i++) {
        level.push_back(1 << i);
    }
    while ((int)level.size() > 0) {
        std::vector<int> keep;
        for (int s : level) {
            int count = 0;
            for (int b : bits) {
                if ((b & s) == s) {
                    count++;
                }
            }
            if (count >= least) {
                keep.push_back(s);
                out.push_back(s);
            }
        }
        level = std::vector<int>{};
        for (int i = 0; i < (int)keep.size(); i++) {
            for (int j = i + 1; j < (int)keep.size(); j++) {
                int s = keep[i] | keep[j];
                if (std::popcount((unsigned long long)s) == std::popcount((unsigned long long)keep[i]) + 1 && !(std::find(level.begin(), level.end(), s) != level.end())) {
                    level.push_back(s);
                }
            }
        }
    }
    return out;
}
```

```rust
fn apriori(carts: &[Vec<i32>], items: i32, least: i32) -> Vec<i32> {
    let mut bits: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    for c in carts {
        let mut b: i32 = 0;
        for &i in c {
            b |= 1 << i;
        }
        bits.push(b);
    }
    let mut level: Vec<i32> = vec![];
    for i in 0..items {
        level.push(1 << i);
    }
    while level.len() as i32 > 0 {
        let mut keep: Vec<i32> = vec![];
        for &s in &level {
            let mut count: i32 = 0;
            for &b in &bits {
                if b & s == s {
                    count += 1;
                }
            }
            if count >= least {
                keep.push(s);
                out.push(s);
            }
        }
        level = vec![];
        for i in 0..keep.len() as i32 {
            for j in i + 1..keep.len() as i32 {
                let s = keep[i as usize] | keep[j as usize];
                if (s as u32).count_ones() as i32 == (keep[i as usize] as u32).count_ones() as i32 + 1 && !level.contains(&s) {
                    level.push(s);
                }
            }
        }
    }
    out
}
```

```csharp
static List<int> Apriori(List<List<int>> carts, int items, int least)
{
    var bits = new List<int>();
    var @out = new List<int>();
    foreach (List<int> c in carts)
    {
        int b = 0;
        foreach (int i in c)
        {
            b |= 1 << i;
        }
        bits.Add(b);
    }
    var level = new List<int>();
    for (int i = 0; i < items; i++)
    {
        level.Add(1 << i);
    }
    while (level.Count > 0)
    {
        var keep = new List<int>();
        foreach (int s in level)
        {
            int count = 0;
            foreach (int b in bits)
            {
                if ((b & s) == s)
                {
                    count++;
                }
            }
            if (count >= least)
            {
                keep.Add(s);
                @out.Add(s);
            }
        }
        level = new List<int>();
        for (int i = 0; i < keep.Count; i++)
        {
            for (int j = i + 1; j < keep.Count; j++)
            {
                int s = keep[i] | keep[j];
                if (System.Numerics.BitOperations.PopCount((ulong)s) == System.Numerics.BitOperations.PopCount((ulong)keep[i]) + 1 && !level.Contains(s))
                {
                    level.Add(s);
                }
            }
        }
    }
    return @out;
}
```
