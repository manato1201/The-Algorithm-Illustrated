---
name: エクラ(品ごとの客の番号で数える)
category: 機械学習
subcategory: 教師なし学習
complexity: O(組の数 × 客の数)
summary: 品ごとに「買った客の番号」の集まりを持ち、2 つの集まりの重なりを取るだけで、いっしょに買われる組の人数を求める。
---

## 概要

いっしょに買われる品を見つけるアプリオリ法は、組を伸ばすたびに記録の全部を読み直す。1997 年、ザキたちは、表を縦に持ち替え、品ごとの客の番号を並べておけば、2 つの重なりを取るだけで人数が分かり、読み直しが要らなくなることを示した。

## 仕組み

1. 品ごとに、買った客の番号を集める
2. 人数が足りない品を捨てる
3. 2 つの組の客の重なりを取る。それが、合わせた組を買った客
4. 人数が足りる限り、深く進む

## 特性・トレードオフ

- **速くする**: 番号の集まりをビットで持てば、重なりは 1 つの演算で済む

## 実装例

`eclat([["パン","牛乳","卵"],["パン","牛乳"],["牛乳","卵"],["パン","牛乳","茶"],["パン","卵"],["パン","牛乳","卵"]],["パン","牛乳","卵","茶"],3)` の結果は `[1,2,4,3,5,6]`(図と同じ入力)。

```python
def eclat(carts: list[list[str]], item: list[str], need: int) -> list[int]:
    out: list[int] = []
    who: list[int] = []
    for k in range(len(item)):
        bits = 0
        for c in range(len(carts)):
            for v in carts[c]:
                if v == item[k]:
                    bits |= 1 << c
        if bin(bits).count("1") >= need:
            out.append(1 << k)
            who.append(bits)
    i = 0
    while i < len(out):
        # いちばん大きい品より後ろの品だけを足す
        for j in range(len(item)):
            add = 1 << j
            if add <= out[i]:
                continue
            at = -1
            for q in range(len(out)):
                if out[q] == add:
                    at = q
            if at < 0:
                continue
            both = who[i] & who[at]
            many = bin(both).count("1")
            if many >= need:
                out.append(out[i] | add)
                who.append(both)
        i += 1
    return out
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function eclat(carts: string[][], item: string[], need: number): number[] {
  const out: number[] = [];
  const who: number[] = [];
  for (let k = 0; k < item.length; k++) {
    let bits = 0;
    for (let c = 0; c < carts.length; c++) {
      for (const v of carts[c]) {
        if (v === item[k]) {
          bits |= 1 << c;
        }
      }
    }
    if (popcount(bits) >= need) {
      out.push(1 << k);
      who.push(bits);
    }
  }
  let i = 0;
  while (i < out.length) {
    // いちばん大きい品より後ろの品だけを足す
    for (let j = 0; j < item.length; j++) {
      const add = 1 << j;
      if (add <= out[i]) {
        continue;
      }
      let at = -1;
      for (let q = 0; q < out.length; q++) {
        if (out[q] === add) {
          at = q;
        }
      }
      if (at < 0) {
        continue;
      }
      const both = who[i] & who[at];
      const many = popcount(both);
      if (many >= need) {
        out.push(out[i] | add);
        who.push(both);
      }
    }
    i++;
  }
  return out;
}
```

```cpp
#include <bit>
#include <string>
#include <vector>

std::vector<int> eclat(const std::vector<std::vector<std::string>>& carts, const std::vector<std::string>& item, int need) {
    std::vector<int> out;
    std::vector<int> who;
    for (int k = 0; k < (int)item.size(); k++) {
        int bits = 0;
        for (int c = 0; c < (int)carts.size(); c++) {
            for (const std::string& v : carts[c]) {
                if (v == item[k]) {
                    bits |= 1 << c;
                }
            }
        }
        if (std::popcount((unsigned long long)bits) >= need) {
            out.push_back(1 << k);
            who.push_back(bits);
        }
    }
    int i = 0;
    while (i < (int)out.size()) {
        // いちばん大きい品より後ろの品だけを足す
        for (int j = 0; j < (int)item.size(); j++) {
            int add = 1 << j;
            if (add <= out[i]) {
                continue;
            }
            int at = -1;
            for (int q = 0; q < (int)out.size(); q++) {
                if (out[q] == add) {
                    at = q;
                }
            }
            if (at < 0) {
                continue;
            }
            int both = who[i] & who[at];
            int many = std::popcount((unsigned long long)both);
            if (many >= need) {
                out.push_back(out[i] | add);
                who.push_back(both);
            }
        }
        i++;
    }
    return out;
}
```

```rust
fn eclat(carts: &[Vec<String>], item: &[String], need: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut who: Vec<i32> = vec![];
    for k in 0..item.len() as i32 {
        let mut bits: i32 = 0;
        for c in 0..carts.len() as i32 {
            for v in &carts[c as usize] {
                if v[..] == item[k as usize][..] {
                    bits |= 1 << c;
                }
            }
        }
        if (bits as u32).count_ones() as i32 >= need {
            out.push(1 << k);
            who.push(bits);
        }
    }
    let mut i: i32 = 0;
    while i < out.len() as i32 {
        // いちばん大きい品より後ろの品だけを足す
        for j in 0..item.len() as i32 {
            let add = 1 << j;
            if add <= out[i as usize] {
                continue;
            }
            let mut at: i32 = -1;
            for q in 0..out.len() as i32 {
                if out[q as usize] == add {
                    at = q;
                }
            }
            if at < 0 {
                continue;
            }
            let both = who[i as usize] & who[at as usize];
            let many = (both as u32).count_ones() as i32;
            if many >= need {
                out.push(out[i as usize] | add);
                who.push(both);
            }
        }
        i += 1;
    }
    out
}
```

```csharp
static List<int> Eclat(List<List<string>> carts, List<string> item, int need)
{
    var @out = new List<int>();
    var who = new List<int>();
    for (int k = 0; k < item.Count; k++)
    {
        int bits = 0;
        for (int c = 0; c < carts.Count; c++)
        {
            foreach (string v in carts[c])
            {
                if (v == item[k])
                {
                    bits |= 1 << c;
                }
            }
        }
        if (System.Numerics.BitOperations.PopCount((ulong)bits) >= need)
        {
            @out.Add(1 << k);
            who.Add(bits);
        }
    }
    int i = 0;
    while (i < @out.Count)
    {
        // いちばん大きい品より後ろの品だけを足す
        for (int j = 0; j < item.Count; j++)
        {
            int add = 1 << j;
            if (add <= @out[i])
            {
                continue;
            }
            int at = -1;
            for (int q = 0; q < @out.Count; q++)
            {
                if (@out[q] == add)
                {
                    at = q;
                }
            }
            if (at < 0)
            {
                continue;
            }
            int both = who[i] & who[at];
            int many = System.Numerics.BitOperations.PopCount((ulong)both);
            if (many >= need)
            {
                @out.Add(@out[i] | add);
                who.Add(both);
            }
        }
        i++;
    }
    return @out;
}
```
