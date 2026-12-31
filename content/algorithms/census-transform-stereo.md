---
name: センサス変換
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(画素数 × 窓の大きさ)
summary: まわりとの明暗の並びを 0 と 1 で表し、2 枚の写真で同じ場所を探す。
---

## 概要

左右のカメラでは、同じ物でも明るさが少し違って写る。値をそのまま比べると間違えるので、「まわりより暗いか」の並びに変えてから比べる。1994 年に提案され、車の前方カメラなど、明るさが変わる場所で今も使われている。

## 仕組み

1. 各画素のまわりを、自分より暗ければ 1、そうでなければ 0 と並べる
2. 2 枚の並びの、違う桁の数(ハミング距離)を数える
3. いちばん違いの少ないずれを、その場所のずれとする

## 特性・トレードオフ

- **長所**: 明るさや濃淡の差に強い
- **計算**: 0 と 1 の比較なので、回路でもとても速い

## 実装例

`census([3,7,2,9,5,1,8,4,6,2],[9,13,6,5,11,7,3,12,9,10],4)` の結果は `[-1,-1,0,1,2,2,2,0,-1,-1]`(図と同じ入力)。

```python
def code(a: list[int], i: int) -> int:
    c = 0
    for k in range(-2, 3):
        if k != 0:
            c = c * 2 + (1 if a[i + k] < a[i] else 0)
    return c


def census(left: list[int], right: list[int], most: int) -> list[int]:
    n = len(left)
    out = [-1] * n
    for i in range(2, n - 2):
        best = 0
        low = 10**9
        c = code(left, i)
        d = 0
        while d <= most and i - d >= 2:
            gap = bin(c ^ code(right, i - d)).count("1")
            if gap < low:
                low = gap
                best = d
            d += 1
        out[i] = best
    return out
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function code(a: number[], i: number): number {
  let c = 0;
  for (let k = -2; k <= 2; k++) {
    if (k !== 0) {
      c = c * 2 + (a[i + k] < a[i] ? 1 : 0);
    }
  }
  return c;
}

function census(left: number[], right: number[], most: number): number[] {
  const n = left.length;
  const out = Array<number>(n).fill(-1);
  for (let i = 2; i < n - 2; i++) {
    let best = 0;
    let low = 1e9;
    const c = code(left, i);
    for (let d = 0; d <= most && i - d >= 2; d++) {
      const gap = popcount(c ^ code(right, i - d));
      if (gap < low) {
        low = gap;
        best = d;
      }
    }
    out[i] = best;
  }
  return out;
}
```

```cpp
#include <bit>
#include <vector>

int code(const std::vector<int>& a, int i) {
    int c = 0;
    for (int k = -2; k <= 2; k++) {
        if (k != 0) {
            c = c * 2 + (a[i + k] < a[i] ? 1 : 0);
        }
    }
    return c;
}

std::vector<int> census(const std::vector<int>& left, const std::vector<int>& right, int most) {
    int n = (int)left.size();
    std::vector<int> out(n, -1);
    for (int i = 2; i < n - 2; i++) {
        int best = 0;
        int low = 1000000000;
        int c = code(left, i);
        for (int d = 0; d <= most && i - d >= 2; d++) {
            int gap = std::popcount((unsigned long long)(c ^ code(right, i - d)));
            if (gap < low) {
                low = gap;
                best = d;
            }
        }
        out[i] = best;
    }
    return out;
}
```

```rust
fn code(a: &[i32], i: i32) -> i32 {
    let mut c: i32 = 0;
    for k in -2..=2 {
        if k != 0 {
            c = c * 2 + (if a[(i + k) as usize] < a[i as usize] { 1 } else { 0 });
        }
    }
    c
}

fn census(left: &[i32], right: &[i32], most: i32) -> Vec<i32> {
    let n = left.len() as i32;
    let mut out = vec![-1; n as usize];
    for i in 2..n - 2 {
        let mut best: i32 = 0;
        let mut low = 1_000_000_000;
        let c = code(left, i);
        let mut d: i32 = 0;
        while d <= most && i - d >= 2 {
            let gap = ((c ^ code(right, i - d)) as u32).count_ones() as i32;
            if gap < low {
                low = gap;
                best = d;
            }
            d += 1;
        }
        out[i as usize] = best;
    }
    out
}
```

```csharp
static int Code(List<int> a, int i)
{
    int c = 0;
    for (int k = -2; k <= 2; k++)
    {
        if (k != 0)
        {
            c = c * 2 + (a[i + k] < a[i] ? 1 : 0);
        }
    }
    return c;
}

static List<int> Census(List<int> left, List<int> right, int most)
{
    int n = left.Count;
    List<int> @out = Enumerable.Repeat(-1, n).ToList();
    for (int i = 2; i < n - 2; i++)
    {
        int best = 0;
        int low = 1_000_000_000;
        int c = Code(left, i);
        for (int d = 0; d <= most && i - d >= 2; d++)
        {
            int gap = System.Numerics.BitOperations.PopCount((ulong)(c ^ Code(right, i - d)));
            if (gap < low)
            {
                low = gap;
                best = d;
            }
        }
        @out[i] = best;
    }
    return @out;
}
```
