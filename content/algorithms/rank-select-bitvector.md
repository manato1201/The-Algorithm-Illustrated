---
name: 簡潔ビットベクトル
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: O(1)
summary: ビットの列に少しだけ表を足して、「ここまでに 1 はいくつ」をすぐに答える。
---

## 概要

何十億もの木や文字列を、できるだけ小さく持ちたい。印のビットだけを並べ、区切りごとの合計を小さな表に書いておけば、途中までの 1 の数がすぐ分かる。これだけで木の親や子までたどれる、簡潔データ構造の土台。

## 仕組み

1. ビットの列を、同じ長さの区切りに分ける
2. 区切りの始まりまでの 1 の数を表に書く
3. rank(i) = 区切りの表 + 区切りの中で i より前の 1 の数
4. select(k) は、表を二分探索してから区切りの中を探す

## 特性・トレードオフ

- **場所**: もとのビット数 + 数 %
- **区切りの中**: CPU の「1 を数える命令」で一瞬

## 実装例

`rankSelect([1,0,1,1,0,0,1,0,1,1,0,1,0,1,1,0],4,[6,13],8)` の結果は `[3,7,13]`(図と同じ入力)。

```python
def rank_select(bits: list[int], block: int, asks: list[int], k: int) -> list[int]:
    table: list[int] = []
    out: list[int] = []
    ones = 0
    for i in range(len(bits)):
        if i % block == 0:
            table.append(ones)
        ones += bits[i]
    for i in asks:
        q = i // block
        r = table[q]
        for j in range(q * block, i):
            r += bits[j]
        out.append(r)
    b = len(table) - 1
    while table[b] >= k:
        b -= 1
    at = b * block
    seen = table[b]
    while True:
        seen += bits[at]
        if seen == k:
            break
        at += 1
    out.append(at)
    return out
```

```typescript
function rankSelect(bits: number[], block: number, asks: number[], k: number): number[] {
  const table: number[] = [];
  const out: number[] = [];
  let ones = 0;
  for (let i = 0; i < bits.length; i++) {
    if (i % block === 0) {
      table.push(ones);
    }
    ones += bits[i];
  }
  for (const i of asks) {
    const q = Math.floor(i / block);
    let r = table[q];
    for (let j = q * block; j < i; j++) {
      r += bits[j];
    }
    out.push(r);
  }
  let b = table.length - 1;
  while (table[b] >= k) {
    b--;
  }
  let at = b * block;
  let seen = table[b];
  while (true) {
    seen += bits[at];
    if (seen === k) {
      break;
    }
    at++;
  }
  out.push(at);
  return out;
}
```

```cpp
#include <vector>

std::vector<int> rankSelect(const std::vector<int>& bits, int block, const std::vector<int>& asks, int k) {
    std::vector<int> table;
    std::vector<int> out;
    int ones = 0;
    for (int i = 0; i < (int)bits.size(); i++) {
        if (i % block == 0) {
            table.push_back(ones);
        }
        ones += bits[i];
    }
    for (int i : asks) {
        int q = i / block;
        int r = table[q];
        for (int j = q * block; j < i; j++) {
            r += bits[j];
        }
        out.push_back(r);
    }
    int b = (int)table.size() - 1;
    while (table[b] >= k) {
        b--;
    }
    int at = b * block;
    int seen = table[b];
    while (true) {
        seen += bits[at];
        if (seen == k) {
            break;
        }
        at++;
    }
    out.push_back(at);
    return out;
}
```

```rust
fn rank_select(bits: &[i32], block: i32, asks: &[i32], k: i32) -> Vec<i32> {
    let mut table: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    let mut ones: i32 = 0;
    for i in 0..bits.len() as i32 {
        if i % block == 0 {
            table.push(ones);
        }
        ones += bits[i as usize];
    }
    for &i in asks {
        let q = i / block;
        let mut r = table[q as usize];
        for j in q * block..i {
            r += bits[j as usize];
        }
        out.push(r);
    }
    let mut b = table.len() as i32 - 1;
    while table[b as usize] >= k {
        b -= 1;
    }
    let mut at = b * block;
    let mut seen = table[b as usize];
    loop {
        seen += bits[at as usize];
        if seen == k {
            break;
        }
        at += 1;
    }
    out.push(at);
    out
}
```

```csharp
static List<int> RankSelect(List<int> bits, int block, List<int> asks, int k)
{
    var table = new List<int>();
    var @out = new List<int>();
    int ones = 0;
    for (int i = 0; i < bits.Count; i++)
    {
        if (i % block == 0)
        {
            table.Add(ones);
        }
        ones += bits[i];
    }
    foreach (int i in asks)
    {
        int q = i / block;
        int r = table[q];
        for (int j = q * block; j < i; j++)
        {
            r += bits[j];
        }
        @out.Add(r);
    }
    int b = table.Count - 1;
    while (table[b] >= k)
    {
        b--;
    }
    int at = b * block;
    int seen = table[b];
    while (true)
    {
        seen += bits[at];
        if (seen == k)
        {
            break;
        }
        at++;
    }
    @out.Add(at);
    return @out;
}
```
