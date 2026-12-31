---
name: 文書リストの積集合
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(m log(n/m))
summary: 「両方の語を含む文書」を、短いリストから順に、飛ばしながら見つける。
---

## 概要

検索語を 2 つ入れたら、両方を含む文書だけがほしい。リストを頭から並べて比べると、長い方を全部読むことになる。短い方の番号ごとに、長い方を 1・2・4・8 と歩幅を倍にして飛べば、関係ない所を読まずに済む。

## 仕組み

1. 短い方のリストから、文書の番号を 1 つ取る
2. 長い方で、歩幅を倍にしながら番号を超える所まで飛ぶ
3. その間を二分探索し、同じ番号があれば答えに入れる

## 特性・トレードオフ

- **計算量**: 短い方の長さ × log(すき間)
- **3 語以上**: 短い順に積を取ると、すぐに小さくなる

## 実装例

`intersect([8,21,40,55],[1,3,5,8,9,12,15,18,21,24,27,33,36,40,44,48,52,57,60,66])` の結果は `[8,21,40]`(図と同じ入力)。

```python
def intersect(a: list[int], b: list[int]) -> list[int]:
    out: list[int] = []
    from_ = 0
    for i in range(len(a)):
        step = 1
        while from_ + step < len(b) and b[from_ + step] < a[i]:
            step *= 2
        lo = from_
        hi = min(len(b), from_ + step + 1)
        while lo < hi:
            mid = (lo + hi) // 2
            if b[mid] < a[i]:
                lo = mid + 1
            else:
                hi = mid
        hit = lo < len(b) and b[lo] == a[i]
        if hit:
            out.append(a[i])
        from_ = lo
    return out
```

```typescript
function intersect(a: number[], b: number[]): number[] {
  const out: number[] = [];
  let from = 0;
  for (let i = 0; i < a.length; i++) {
    let step = 1;
    while (from + step < b.length && b[from + step] < a[i]) {
      step *= 2;
    }
    let lo = from;
    let hi = Math.min(b.length, from + step + 1);
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (b[mid] < a[i]) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    const hit = lo < b.length && b[lo] === a[i];
    if (hit) {
      out.push(a[i]);
    }
    from = lo;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> intersect(const std::vector<int>& a, const std::vector<int>& b) {
    std::vector<int> out;
    int from = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        int step = 1;
        while (from + step < (int)b.size() && b[from + step] < a[i]) {
            step *= 2;
        }
        int lo = from;
        int hi = std::min((int)b.size(), from + step + 1);
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (b[mid] < a[i]) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        bool hit = lo < (int)b.size() && b[lo] == a[i];
        if (hit) {
            out.push_back(a[i]);
        }
        from = lo;
    }
    return out;
}
```

```rust
fn intersect(a: &[i32], b: &[i32]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut from: i32 = 0;
    for i in 0..a.len() as i32 {
        let mut step: i32 = 1;
        while from + step < b.len() as i32 && b[(from + step) as usize] < a[i as usize] {
            step *= 2;
        }
        let mut lo = from;
        let mut hi = (b.len() as i32).min(from + step + 1);
        while lo < hi {
            let mid = (lo + hi) / 2;
            if b[mid as usize] < a[i as usize] {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        let hit = lo < b.len() as i32 && b[lo as usize] == a[i as usize];
        if hit {
            out.push(a[i as usize]);
        }
        from = lo;
    }
    out
}
```

```csharp
static List<int> Intersect(List<int> a, List<int> b)
{
    var @out = new List<int>();
    int from = 0;
    for (int i = 0; i < a.Count; i++)
    {
        int step = 1;
        while (from + step < b.Count && b[from + step] < a[i])
        {
            step *= 2;
        }
        int lo = from;
        int hi = Math.Min(b.Count, from + step + 1);
        while (lo < hi)
        {
            int mid = (lo + hi) / 2;
            if (b[mid] < a[i])
            {
                lo = mid + 1;
            }
            else
            {
                hi = mid;
            }
        }
        bool hit = lo < b.Count && b[lo] == a[i];
        if (hit)
        {
            @out.Add(a[i]);
        }
        from = lo;
    }
    return @out;
}
```
