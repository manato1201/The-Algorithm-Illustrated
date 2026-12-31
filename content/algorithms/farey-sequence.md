---
name: ファレイ数列
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(項の数)
summary: 分母が n 以下の分数を、小さい順に 1 つずつ、前の 2 つだけから作り出す。
---

## 概要

1816 年、地質学者のファレイは、分母に上限のある分数を並べると「真ん中の分数は、両どなりの上どうし・下どうしを足した形になる」と雑誌に書いた。証明は数学者のコーシーが付けた。前の 2 つがあれば次が計算でき、並べ替えも、約分もいらない。

## 仕組み

1. 先頭は 0/1 と 1/n
2. k = (n + 前の前の分母) ÷ 前の分母 の切り捨て
3. 次の分子 = k × 前の分子 − 前の前の分子(分母も同じ)
4. 1/1 になるまでくり返す

## 特性・トレードオフ

- **となりの性質**: b × c − a × d が、いつも 1 になる
- **図で見ると**: 分数の上に置いた円が、となりとちょうど接する

## 実装例

`farey(5)` の結果は `[[0,1],[1,5],[1,4],[1,3],[2,5],[1,2],[3,5],[2,3],[3,4],[4,5],[1,1]]`(図と同じ入力)。

```python
def farey(n: int) -> list[list[int]]:
    out = [[0, 1], [1, n]]
    while out[len(out) - 1][0] < out[len(out) - 1][1]:
        k = len(out)
        a = out[k - 2][0]
        b = out[k - 2][1]
        c = out[k - 1][0]
        d = out[k - 1][1]
        t = (n + b) // d
        out.append([t * c - a, t * d - b])
    return out
```

```typescript
function farey(n: number): number[][] {
  const out = [[0, 1], [1, n]];
  while (out[out.length - 1][0] < out[out.length - 1][1]) {
    const k = out.length;
    const a = out[k - 2][0];
    const b = out[k - 2][1];
    const c = out[k - 1][0];
    const d = out[k - 1][1];
    const t = Math.floor((n + b) / d);
    out.push([t * c - a, t * d - b]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> farey(int n) {
    std::vector<std::vector<int>> out = {std::vector<int>{0, 1}, std::vector<int>{1, n}};
    while (out[(int)out.size() - 1][0] < out[(int)out.size() - 1][1]) {
        int k = (int)out.size();
        int a = out[k - 2][0];
        int b = out[k - 2][1];
        int c = out[k - 1][0];
        int d = out[k - 1][1];
        int t = (n + b) / d;
        out.push_back(std::vector<int>{t * c - a, t * d - b});
    }
    return out;
}
```

```rust
fn farey(n: i32) -> Vec<Vec<i32>> {
    let mut out = vec![vec![0, 1], vec![1, n]];
    while out[(out.len() as i32 - 1) as usize][0] < out[(out.len() as i32 - 1) as usize][1] {
        let k = out.len() as i32;
        let a = out[(k - 2) as usize][0];
        let b = out[(k - 2) as usize][1];
        let c = out[(k - 1) as usize][0];
        let d = out[(k - 1) as usize][1];
        let t = (n + b) / d;
        out.push(vec![t * c - a, t * d - b]);
    }
    out
}
```

```csharp
static List<List<int>> Farey(int n)
{
    var @out = new List<List<int>> { new List<int> { 0, 1 }, new List<int> { 1, n } };
    while (@out[@out.Count - 1][0] < @out[@out.Count - 1][1])
    {
        int k = @out.Count;
        int a = @out[k - 2][0];
        int b = @out[k - 2][1];
        int c = @out[k - 1][0];
        int d = @out[k - 1][1];
        int t = (n + b) / d;
        @out.Add(new List<int> { t * c - a, t * d - b });
    }
    return @out;
}
```
