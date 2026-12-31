---
name: 整合フィルタ(探す形と重ねる)
category: 数値計算
subcategory: 信号処理
complexity: O(長さ × 形の長さ)
summary: 探したい形を少しずつずらして掛け合わせ、雑音にうもれた信号の場所を、山として浮かび上がらせる。
---

## 概要

1943 年、レーダーの研究をしていたノースは、雑音の中の弱い反射を見つけるのに最も良いフィルタは何かを考えた。答えは「送った形そのものを重ねて掛ける」こと。同じ形なら全部がプラスで足され、雑音は打ち消し合う。重力波の発見でも、同じ考えが使われた。

## 仕組み

1. 探す形を、信号の上に重ねる
2. 重なった所を掛けて、全部足す
3. 形を 1 つずらしてくり返し、いちばん大きい所を答えにする

## 特性・トレードオフ

- **なぜ強いか**: 形の長さの分だけ、信号が足し合わされる
- **注意**: 探す形が分かっていないと使えない

## 実装例

`matched([1,2,3,-2,-3,1],22,13,6)` の結果は `13`(図と同じ入力)。

```python
def matched(shape: list[int], n: int, at: int, seed: int) -> int:
    a: list[int] = []
    m = len(shape)
    s = seed
    for i in range(n + m):
        s = s * 16807 % 2147483647
        v = s // 512 % 5 - 2
        if i >= at and i < at + m:
            v += shape[i - at]
        a.append(v)
    score: list[int] = []
    best = 0
    for i in range(n + 1):
        v = 0
        for k in range(m):
            v += a[i + k] * shape[k]
        score.append(v)
        if v > score[best]:
            best = i
    return best
```

```typescript
function matched(shape: number[], n: number, at: number, seed: number): number {
  const a: number[] = [];
  const m = shape.length;
  let s = seed;
  for (let i = 0; i < n + m; i++) {
    s = (s * 16807) % 2147483647;
    let v = Math.floor(s / 512) % 5 - 2;
    if (i >= at && i < at + m) {
      v += shape[i - at];
    }
    a.push(v);
  }
  const score: number[] = [];
  let best = 0;
  for (let i = 0; i <= n; i++) {
    let v = 0;
    for (let k = 0; k < m; k++) {
      v += a[i + k] * shape[k];
    }
    score.push(v);
    if (v > score[best]) {
      best = i;
    }
  }
  return best;
}
```

```cpp
#include <vector>

long long matched(const std::vector<long long>& shape, long long n, long long at, long long seed) {
    std::vector<long long> a;
    long long m = (long long)shape.size();
    long long s = seed;
    for (long long i = 0; i < n + m; i++) {
        s = s * 16807 % 2147483647;
        long long v = s / 512 % 5 - 2;
        if (i >= at && i < at + m) {
            v += shape[i - at];
        }
        a.push_back(v);
    }
    std::vector<long long> score;
    long long best = 0;
    for (long long i = 0; i <= n; i++) {
        long long v = 0;
        for (long long k = 0; k < m; k++) {
            v += a[i + k] * shape[k];
        }
        score.push_back(v);
        if (v > score[best]) {
            best = i;
        }
    }
    return best;
}
```

```rust
fn matched(shape: &[i64], n: i64, at: i64, seed: i64) -> i64 {
    let mut a: Vec<i64> = vec![];
    let m = shape.len() as i64;
    let mut s = seed;
    for i in 0..n + m {
        s = s * 16807 % 2147483647;
        let mut v = s / 512 % 5 - 2;
        if i >= at && i < at + m {
            v += shape[(i - at) as usize];
        }
        a.push(v);
    }
    let mut score: Vec<i64> = vec![];
    let mut best: i64 = 0;
    for i in 0..=n {
        let mut v: i64 = 0;
        for k in 0..m {
            v += a[(i + k) as usize] * shape[k as usize];
        }
        score.push(v);
        if v > score[best as usize] {
            best = i;
        }
    }
    best
}
```

```csharp
static long Matched(List<long> shape, long n, long at, long seed)
{
    var a = new List<long>();
    long m = shape.Count;
    long s = seed;
    for (long i = 0; i < n + m; i++)
    {
        s = s * 16807 % 2147483647;
        long v = s / 512 % 5 - 2;
        if (i >= at && i < at + m)
        {
            v += shape[(int)(i - at)];
        }
        a.Add(v);
    }
    var score = new List<long>();
    long best = 0;
    for (long i = 0; i <= n; i++)
    {
        long v = 0;
        for (long k = 0; k < m; k++)
        {
            v += a[(int)(i + k)] * shape[(int)k];
        }
        score.Add(v);
        if (v > score[(int)best])
        {
            best = i;
        }
    }
    return best;
}
```
