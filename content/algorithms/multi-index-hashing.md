---
name: マルチインデックスハッシュ
category: 情報検索・ランキング
subcategory: 近似検索
complexity: かけらの数だけ表を引く
summary: ビットの列をいくつかのかけらに切り、「違いが r 個以内なら、どれかのかけらはほぼ同じ」ことを使って、候補だけを調べる。
---

## 概要

写真を 64 ビットの指紋で表すと、似た写真は数ビットだけ違う。だが「3 ビット以内で違う全部の指紋」を 1 つずつ引くと何万回にもなる。2012 年、ノルージたちは、はとの巣の考えを使い、指紋を切って別々の表に入れれば、ぴったり同じかけらを引くだけで候補が集まるとした。

## 仕組み

1. 指紋を m 個のかけらに切り、かけらごとの表に入れる
2. 違いが m − 1 個までなら、少なくとも 1 つのかけらは全く同じ
3. 同じかけらを持つ物を集めて、本当の違いを数える

## 特性・トレードオフ

- **長所**: 取りこぼしが絶対にない
- **条件**: 許す違いが、かけらの数より少ないこと

## 実装例

`multiIndex([2740,2742,1365,2708,3951,644,2676,2996],2741,3,2)` の結果は `[0,1,3,7]`(図と同じ入力)。

```python
def multi_index(codes: list[int], ask: int, parts: int, limit: int) -> list[int]:
    out: list[int] = []
    seen: list[int] = []
    for p in range(parts):
        shift = 8 - p * 4
        key = ask >> shift & 15
        found: list[int] = []
        for i in range(len(codes)):
            if codes[i] >> shift & 15 == key:
                found.append(i)
        for i in found:
            if i in seen:
                continue
            seen.append(i)
            d = bin(codes[i] ^ ask).count("1")
            if d <= limit:
                out.append(i)
    return out
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function multiIndex(codes: number[], ask: number, parts: number, limit: number): number[] {
  const out: number[] = [];
  const seen: number[] = [];
  for (let p = 0; p < parts; p++) {
    const shift = 8 - p * 4;
    const key = ask >> shift & 15;
    const found: number[] = [];
    for (let i = 0; i < codes.length; i++) {
      if ((codes[i] >> shift & 15) === key) {
        found.push(i);
      }
    }
    for (const i of found) {
      if (seen.includes(i)) {
        continue;
      }
      seen.push(i);
      const d = popcount(codes[i] ^ ask);
      if (d <= limit) {
        out.push(i);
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

std::vector<int> multiIndex(const std::vector<int>& codes, int ask, int parts, int limit) {
    std::vector<int> out;
    std::vector<int> seen;
    for (int p = 0; p < parts; p++) {
        int shift = 8 - p * 4;
        int key = ask >> shift & 15;
        std::vector<int> found;
        for (int i = 0; i < (int)codes.size(); i++) {
            if ((codes[i] >> shift & 15) == key) {
                found.push_back(i);
            }
        }
        for (int i : found) {
            if (std::find(seen.begin(), seen.end(), i) != seen.end()) {
                continue;
            }
            seen.push_back(i);
            int d = std::popcount((unsigned long long)(codes[i] ^ ask));
            if (d <= limit) {
                out.push_back(i);
            }
        }
    }
    return out;
}
```

```rust
fn multi_index(codes: &[i32], ask: i32, parts: i32, limit: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut seen: Vec<i32> = vec![];
    for p in 0..parts {
        let shift = 8 - p * 4;
        let key = ask >> shift & 15;
        let mut found: Vec<i32> = vec![];
        for i in 0..codes.len() as i32 {
            if codes[i as usize] >> shift & 15 == key {
                found.push(i);
            }
        }
        for &i in &found {
            if seen.contains(&i) {
                continue;
            }
            seen.push(i);
            let d = ((codes[i as usize] ^ ask) as u32).count_ones() as i32;
            if d <= limit {
                out.push(i);
            }
        }
    }
    out
}
```

```csharp
static List<int> MultiIndex(List<int> codes, int ask, int parts, int limit)
{
    var @out = new List<int>();
    var seen = new List<int>();
    for (int p = 0; p < parts; p++)
    {
        int shift = 8 - p * 4;
        int key = ask >> shift & 15;
        var found = new List<int>();
        for (int i = 0; i < codes.Count; i++)
        {
            if ((codes[i] >> shift & 15) == key)
            {
                found.Add(i);
            }
        }
        foreach (int i in found)
        {
            if (seen.Contains(i))
            {
                continue;
            }
            seen.Add(i);
            int d = System.Numerics.BitOperations.PopCount((ulong)(codes[i] ^ ask));
            if (d <= limit)
            {
                @out.Add(i);
            }
        }
    }
    return @out;
}
```
