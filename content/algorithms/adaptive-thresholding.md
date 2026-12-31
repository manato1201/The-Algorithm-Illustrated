---
name: 適応的しきい値処理
category: コンピュータビジョン
subcategory: セグメンテーション・追跡
complexity: O(画素数)
summary: まわりの平均と比べて白黒を決め、影のかかった書類でも文字だけを取り出す。
---

## 概要

スマートフォンで撮った書類には、手の影が入る。全体で 1 つの境目を使うと、影の部分が真っ黒につぶれる。「まわりより暗いか」を場所ごとに比べれば、影の中の文字も見分けられる。まわりの平均は、積分画像ですぐに求まる。

## 仕組み

1. 画素ごとに、まわりの窓の平均を求める
2. 平均より決まった分だけ暗ければ、文字とみなす
3. 全部の画素で行う

## 特性・トレードオフ

- **計算量**: 積分画像を使えば、窓の広さによらず一定
- **決めること**: 窓の広さと、どれだけ暗ければ文字とするか

## 実装例

`adaptive([9,9,5,9,8,8,4,8,7,6,2,6,5,5,1,4,4,0,4,4],2,2)` の結果は `[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,1,0,0]`(図と同じ入力)。

```python
def adaptive(a: list[int], half: int, gap: int) -> list[int]:
    n = len(a)
    s = [0]
    out: list[int] = []
    for v in a:
        s.append(s[len(s) - 1] + v)
    for i in range(n):
        lo = max(0, i - half)
        hi = min(n, i + half + 1)
        mean = (s[hi] - s[lo]) / (hi - lo)
        ink = 1 if a[i] < mean - gap else 0
        out.append(ink)
    return out
```

```typescript
function adaptive(a: number[], half: number, gap: number): number[] {
  const n = a.length;
  const s = [0];
  const out: number[] = [];
  for (const v of a) {
    s.push(s[s.length - 1] + v);
  }
  for (let i = 0; i < n; i++) {
    const lo = Math.max(0, i - half);
    const hi = Math.min(n, i + half + 1);
    const mean = (s[hi] - s[lo]) / (hi - lo);
    const ink = a[i] < mean - gap ? 1 : 0;
    out.push(ink);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> adaptive(const std::vector<int>& a, int half, int gap) {
    int n = (int)a.size();
    std::vector<int> s = {0};
    std::vector<int> out;
    for (int v : a) {
        s.push_back(s[(int)s.size() - 1] + v);
    }
    for (int i = 0; i < n; i++) {
        int lo = std::max(0, i - half);
        int hi = std::min(n, i + half + 1);
        double mean = (double)(s[hi] - s[lo]) / (hi - lo);
        int ink = a[i] < mean - gap ? 1 : 0;
        out.push_back(ink);
    }
    return out;
}
```

```rust
fn adaptive(a: &[i32], half: i32, gap: i32) -> Vec<i32> {
    let n = a.len() as i32;
    let mut s = vec![0];
    let mut out: Vec<i32> = vec![];
    for &v in a {
        s.push(s[(s.len() as i32 - 1) as usize] + v);
    }
    for i in 0..n {
        let lo = 0_i32.max(i - half);
        let hi = n.min(i + half + 1);
        let mean = (s[hi as usize] - s[lo as usize]) as f64 / (hi - lo) as f64;
        let ink = if (a[i as usize] as f64) < mean - gap as f64 { 1 } else { 0 };
        out.push(ink);
    }
    out
}
```

```csharp
static List<int> Adaptive(List<int> a, int half, int gap)
{
    int n = a.Count;
    var s = new List<int> { 0 };
    var @out = new List<int>();
    foreach (int v in a)
    {
        s.Add(s[s.Count - 1] + v);
    }
    for (int i = 0; i < n; i++)
    {
        int lo = Math.Max(0, i - half);
        int hi = Math.Min(n, i + half + 1);
        double mean = (double)(s[hi] - s[lo]) / (hi - lo);
        int ink = a[i] < mean - gap ? 1 : 0;
        @out.Add(ink);
    }
    return @out;
}
```
