---
name: ローリングビットマップ
category: 情報検索・ランキング
subcategory: スコアリング
complexity: まとまりごとに O(1)〜O(個数)
summary: 番号の集合を区間に分け、少ない区間は番号の列、混んだ区間はビットの列、続きの区間は「始めと長さ」で、いちばん小さく持つ。
---

## 概要

条件に合う何億件もの番号を持つとき、1 件 1 ビットなら速いが、まばらだと大半が 0 でむだになる。2014 年ごろ、シャンビやルミアたちは、区間ごとに入れ物の形を選ぶだけで、小ささと速さを両立できることを示した。いま多くの検索やデータベースの部品になっている。

## 仕組み

1. 番号の上の桁で、区間に分ける
2. 区間ごとの個数と並びを見て、入れ物を選ぶ
3. 合わせるときは、同じ区間どうしだけを比べる

## 特性・トレードオフ

- **選び方**: 個数が少なければ列、多ければビット、続いていれば始めと長さ
- **本物の大きさ**: 1 区間は 65536 個、境目は 4096 個

## 実装例

`roaring([1,9,16,17,18,19,20,21,22,23,24,25,32,34,35,38,39,41,42,44,47,50,62],4,16)` の結果は `[8,8,16,8]`(図と同じ入力)。

```python
def roaring(ids: list[int], blocks: int, size: int) -> list[int]:
    out: list[int] = []
    for b in range(blocks):
        many = 0
        runs = 0
        last = -5
        for v in ids:
            if v // size != b:
                continue
            many += 1
            if v != last + 1:
                runs += 1
            last = v
        list_ = many * 4
        bits = size
        run = runs * 8
        best = min(list_, min(bits, run))
        out.append(best)
    return out
```

```typescript
function roaring(ids: number[], blocks: number, size: number): number[] {
  const out: number[] = [];
  for (let b = 0; b < blocks; b++) {
    let many = 0;
    let runs = 0;
    let last = -5;
    for (const v of ids) {
      if (Math.floor(v / size) !== b) {
        continue;
      }
      many++;
      if (v !== last + 1) {
        runs++;
      }
      last = v;
    }
    const list = many * 4;
    const bits = size;
    const run = runs * 8;
    const best = Math.min(list, Math.min(bits, run));
    out.push(best);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> roaring(const std::vector<int>& ids, int blocks, int size) {
    std::vector<int> out;
    for (int b = 0; b < blocks; b++) {
        int many = 0;
        int runs = 0;
        int last = -5;
        for (int v : ids) {
            if (v / size != b) {
                continue;
            }
            many++;
            if (v != last + 1) {
                runs++;
            }
            last = v;
        }
        int list = many * 4;
        int bits = size;
        int run = runs * 8;
        int best = std::min(list, std::min(bits, run));
        out.push_back(best);
    }
    return out;
}
```

```rust
fn roaring(ids: &[i32], blocks: i32, size: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for b in 0..blocks {
        let mut many: i32 = 0;
        let mut runs: i32 = 0;
        let mut last: i32 = -5;
        for &v in ids {
            if v / size != b {
                continue;
            }
            many += 1;
            if v != last + 1 {
                runs += 1;
            }
            last = v;
        }
        let list = many * 4;
        let bits = size;
        let run = runs * 8;
        let best = list.min(bits.min(run));
        out.push(best);
    }
    out
}
```

```csharp
static List<int> Roaring(List<int> ids, int blocks, int size)
{
    var @out = new List<int>();
    for (int b = 0; b < blocks; b++)
    {
        int many = 0;
        int runs = 0;
        int last = -5;
        foreach (int v in ids)
        {
            if (v / size != b)
            {
                continue;
            }
            many++;
            if (v != last + 1)
            {
                runs++;
            }
            last = v;
        }
        int list = many * 4;
        int bits = size;
        int run = runs * 8;
        int best = Math.Min(list, Math.Min(bits, run));
        @out.Add(best);
    }
    return @out;
}
```
