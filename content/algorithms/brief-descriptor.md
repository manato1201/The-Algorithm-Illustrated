---
name: BRIEF 記述子
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: "1 点が O(比べる組の数)"
summary: 特徴点のまわりの 2 点の明るさを比べた結果だけを並べ、短い 0 と 1 の列で表す。
---

## 概要

SIFT の特徴は 128 個の数の並びで、覚えるのも比べるのも重い。2010 年の BRIEF は、決めておいた組の 2 点について「どちらが明るいか」だけを記録する。256 ビットに収まり、比べるのは違う桁を数えるだけで済む。

## 仕組み

1. 点のまわりで比べる 2 点の組を、先に決めておく
2. 1 つ目の方が暗ければ 1、そうでなければ 0 と並べる
3. 違う桁の数が少ない点どうしを、同じ場所とみなす

## 特性・トレードオフ

- **速さ**: 比較は排他的論理和と、1 の数え上げだけ
- **弱点**: 回転に弱い。それを直したのが ORB

## 実装例

`brief([[[3,8,2,6],[7,1,9,4],[5,6,3,8],[2,9,4,1]],[[6,2,7,3],[1,8,2,9],[9,3,6,1],[4,5,8,7]],[[4,9,3,7],[8,2,9,5],[6,7,4,9],[3,9,5,2]],[[5,5,1,6],[7,3,9,2],[…)` の結果は `2`(図と同じ入力)。

```python
def brief(patch: list[list[list[int]]]) -> int:
    pair = [[0, 5], [1, 10], [2, 15], [3, 8], [4, 9], [6, 12], [7, 13], [11, 14]]
    code: list[int] = []
    for p in range(len(patch)):
        c = 0
        for q in pair:
            u = patch[p][q[0] // 4][q[0] % 4]
            v = patch[p][q[1] // 4][q[1] % 4]
            c = c * 2 + (1 if u < v else 0)
        code.append(c)
    best = 1
    for p in range(1, len(patch)):
        gap = bin(code[0] ^ code[p]).count("1")
        if gap < bin(code[0] ^ code[best]).count("1"):
            best = p
    return best
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function brief(patch: number[][][]): number {
  const pair = [[0, 5], [1, 10], [2, 15], [3, 8], [4, 9], [6, 12], [7, 13], [11, 14]];
  const code: number[] = [];
  for (let p = 0; p < patch.length; p++) {
    let c = 0;
    for (const q of pair) {
      const u = patch[p][Math.floor(q[0] / 4)][q[0] % 4];
      const v = patch[p][Math.floor(q[1] / 4)][q[1] % 4];
      c = c * 2 + (u < v ? 1 : 0);
    }
    code.push(c);
  }
  let best = 1;
  for (let p = 1; p < patch.length; p++) {
    const gap = popcount(code[0] ^ code[p]);
    if (gap < popcount(code[0] ^ code[best])) {
      best = p;
    }
  }
  return best;
}
```

```cpp
#include <bit>
#include <vector>

int brief(const std::vector<std::vector<std::vector<int>>>& patch) {
    std::vector<std::vector<int>> pair = {std::vector<int>{0, 5}, std::vector<int>{1, 10}, std::vector<int>{2, 15}, std::vector<int>{3, 8}, std::vector<int>{4, 9}, std::vector<int>{6, 12}, std::vector<int>{7, 13}, std::vector<int>{11, 14}};
    std::vector<int> code;
    for (int p = 0; p < (int)patch.size(); p++) {
        int c = 0;
        for (const std::vector<int>& q : pair) {
            int u = patch[p][q[0] / 4][q[0] % 4];
            int v = patch[p][q[1] / 4][q[1] % 4];
            c = c * 2 + (u < v ? 1 : 0);
        }
        code.push_back(c);
    }
    int best = 1;
    for (int p = 1; p < (int)patch.size(); p++) {
        int gap = std::popcount((unsigned long long)(code[0] ^ code[p]));
        if (gap < std::popcount((unsigned long long)(code[0] ^ code[best]))) {
            best = p;
        }
    }
    return best;
}
```

```rust
fn brief(patch: &[Vec<Vec<i32>>]) -> i32 {
    let pair = vec![vec![0, 5], vec![1, 10], vec![2, 15], vec![3, 8], vec![4, 9], vec![6, 12], vec![7, 13], vec![11, 14]];
    let mut code: Vec<i32> = vec![];
    for p in 0..patch.len() as i32 {
        let mut c: i32 = 0;
        for q in &pair {
            let u = patch[p as usize][(q[0] / 4) as usize][(q[0] % 4) as usize];
            let v = patch[p as usize][(q[1] / 4) as usize][(q[1] % 4) as usize];
            c = c * 2 + (if u < v { 1 } else { 0 });
        }
        code.push(c);
    }
    let mut best: i32 = 1;
    for p in 1..patch.len() as i32 {
        let gap = ((code[0] ^ code[p as usize]) as u32).count_ones() as i32;
        if gap < ((code[0] ^ code[best as usize]) as u32).count_ones() as i32 {
            best = p;
        }
    }
    best
}
```

```csharp
static int Brief(List<List<List<int>>> patch)
{
    var pair = new List<List<int>> { new List<int> { 0, 5 }, new List<int> { 1, 10 }, new List<int> { 2, 15 }, new List<int> { 3, 8 }, new List<int> { 4, 9 }, new List<int> { 6, 12 }, new List<int> { 7, 13 }, new List<int> { 11, 14 } };
    var code = new List<int>();
    for (int p = 0; p < patch.Count; p++)
    {
        int c = 0;
        foreach (List<int> q in pair)
        {
            int u = patch[p][q[0] / 4][q[0] % 4];
            int v = patch[p][q[1] / 4][q[1] % 4];
            c = c * 2 + (u < v ? 1 : 0);
        }
        code.Add(c);
    }
    int best = 1;
    for (int p = 1; p < patch.Count; p++)
    {
        int gap = System.Numerics.BitOperations.PopCount((ulong)(code[0] ^ code[p]));
        if (gap < System.Numerics.BitOperations.PopCount((ulong)(code[0] ^ code[best])))
        {
            best = p;
        }
    }
    return best;
}
```
