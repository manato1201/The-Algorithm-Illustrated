---
name: XOR が最大の組(ビットの木)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n × ビット数)
summary: 数を上の桁から木に入れておき、調べる数と反対のビットの枝へ下りていくことで、XOR が最大になる相手を見つける。
---

## 概要

全部の組を試すと 2 乗の手間がかかる。XOR では、上の桁が 1 になることが、下の桁を全部合わせたより価値がある。だから上の桁から順に「反対の枝があれば必ずそちらへ」と決めてよい。欲ばりな選び方が正しいことと、木の形がぴったり合った問題。

## 仕組み

1. 数を 2 進数にして、上の桁から木に入れる
2. 調べる数の上の桁から、反対のビットの枝を探す
3. あれば進んで、答えのその桁を 1 にする
4. なければ同じビットの枝へ進む

## 特性・トレードオフ

- **使い道**: 区間の XOR の最大も、累積の XOR を入れれば求まる

## 実装例

`maxXor([3,10,5,15,2,8],4)` の結果は `15`(図と同じ入力)。

```python
def max_xor(a: list[int], bits: int) -> int:
    kid = [[-1, -1]]
    for x in a:
        v = 0
        for b in range(bits - 1, -1, -1):
            d = x >> b & 1
            if kid[v][d] < 0:
                kid[v][d] = len(kid)
                kid.append([-1, -1])
            v = kid[v][d]
    best = 0
    for i in range(len(a)):
        v = 0
        got = 0
        for b in range(bits - 1, -1, -1):
            want = 1 - (a[i] >> b & 1)
            if kid[v][want] >= 0:
                got |= 1 << b
                v = kid[v][want]
            else:
                v = kid[v][1 - want]
        best = max(best, got)
    return best
```

```typescript
function maxXor(a: number[], bits: number): number {
  const kid = [[-1, -1]];
  for (const x of a) {
    let v = 0;
    for (let b = bits - 1; b >= 0; b--) {
      const d = x >> b & 1;
      if (kid[v][d] < 0) {
        kid[v][d] = kid.length;
        kid.push([-1, -1]);
      }
      v = kid[v][d];
    }
  }
  let best = 0;
  for (let i = 0; i < a.length; i++) {
    let v = 0;
    let got = 0;
    for (let b = bits - 1; b >= 0; b--) {
      const want = 1 - (a[i] >> b & 1);
      if (kid[v][want] >= 0) {
        got |= 1 << b;
        v = kid[v][want];
      } else {
        v = kid[v][1 - want];
      }
    }
    best = Math.max(best, got);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int maxXor(const std::vector<int>& a, int bits) {
    std::vector<std::vector<int>> kid = {std::vector<int>{-1, -1}};
    for (int x : a) {
        int v = 0;
        for (int b = bits - 1; b >= 0; b--) {
            int d = x >> b & 1;
            if (kid[v][d] < 0) {
                kid[v][d] = (int)kid.size();
                kid.push_back(std::vector<int>{-1, -1});
            }
            v = kid[v][d];
        }
    }
    int best = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        int v = 0;
        int got = 0;
        for (int b = bits - 1; b >= 0; b--) {
            int want = 1 - (a[i] >> b & 1);
            if (kid[v][want] >= 0) {
                got |= 1 << b;
                v = kid[v][want];
            } else {
                v = kid[v][1 - want];
            }
        }
        best = std::max(best, got);
    }
    return best;
}
```

```rust
fn max_xor(a: &[i32], bits: i32) -> i32 {
    let mut kid = vec![vec![-1, -1]];
    for &x in a {
        let mut v: i32 = 0;
        for b in (0..=bits - 1).rev() {
            let d = x >> b & 1;
            if kid[v as usize][d as usize] < 0 {
                kid[v as usize][d as usize] = kid.len() as i32;
                kid.push(vec![-1, -1]);
            }
            v = kid[v as usize][d as usize];
        }
    }
    let mut best: i32 = 0;
    for i in 0..a.len() as i32 {
        let mut v: i32 = 0;
        let mut got: i32 = 0;
        for b in (0..=bits - 1).rev() {
            let want = 1 - (a[i as usize] >> b & 1);
            if kid[v as usize][want as usize] >= 0 {
                got |= 1 << b;
                v = kid[v as usize][want as usize];
            } else {
                v = kid[v as usize][(1 - want) as usize];
            }
        }
        best = best.max(got);
    }
    best
}
```

```csharp
static int MaxXor(List<int> a, int bits)
{
    var kid = new List<List<int>> { new List<int> { -1, -1 } };
    foreach (int x in a)
    {
        int v = 0;
        for (int b = bits - 1; b >= 0; b--)
        {
            int d = x >> b & 1;
            if (kid[v][d] < 0)
            {
                kid[v][d] = kid.Count;
                kid.Add(new List<int> { -1, -1 });
            }
            v = kid[v][d];
        }
    }
    int best = 0;
    for (int i = 0; i < a.Count; i++)
    {
        int v = 0;
        int got = 0;
        for (int b = bits - 1; b >= 0; b--)
        {
            int want = 1 - (a[i] >> b & 1);
            if (kid[v][want] >= 0)
            {
                got |= 1 << b;
                v = kid[v][want];
            }
            else
            {
                v = kid[v][1 - want];
            }
        }
        best = Math.Max(best, got);
    }
    return best;
}
```
