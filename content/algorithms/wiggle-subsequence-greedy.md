---
name: ジグザグ部分列
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n)
summary: 上がる・下がるを交互に繰り返す部分列の、最も長い長さを求める。
---

## 概要

同じ向きに続くあいだは、途中の点を選んでも得をしない。山の頂上と谷の底だけを選べばよい。だから、向きが変わった回数を数えるだけで答えが出る。動的計画法でも解けるが、1 回なぞるだけで済む。

## 仕組み

1. 前の差と、いまの差の向きを比べる
2. 向きが変わったら、長さを 1 増やす
3. 差が 0 のところは無視する

## 特性・トレードオフ

- **計算量**: O(n)、覚えるのは 2 つの数だけ
- **絵で見ると**: 折れ線の山と谷の数 + 両端

## 実装例

`wiggle([1,7,4,9,2,5,5,8,3])` の結果は `7`(図と同じ入力)。

```python
def wiggle(a: list[int]) -> int:
    up = 1
    down = 1
    for i in range(1, len(a)):
        if a[i] > a[i - 1]:
            up = down + 1
        if a[i] < a[i - 1]:
            down = up + 1
    return max(up, down)
```

```typescript
function wiggle(a: number[]): number {
  let up = 1;
  let down = 1;
  for (let i = 1; i < a.length; i++) {
    if (a[i] > a[i - 1]) {
      up = down + 1;
    }
    if (a[i] < a[i - 1]) {
      down = up + 1;
    }
  }
  return Math.max(up, down);
}
```

```cpp
#include <algorithm>
#include <vector>

int wiggle(const std::vector<int>& a) {
    int up = 1;
    int down = 1;
    for (int i = 1; i < (int)a.size(); i++) {
        if (a[i] > a[i - 1]) {
            up = down + 1;
        }
        if (a[i] < a[i - 1]) {
            down = up + 1;
        }
    }
    return std::max(up, down);
}
```

```rust
fn wiggle(a: &[i32]) -> i32 {
    let mut up: i32 = 1;
    let mut down: i32 = 1;
    for i in 1..a.len() as i32 {
        if a[i as usize] > a[(i - 1) as usize] {
            up = down + 1;
        }
        if a[i as usize] < a[(i - 1) as usize] {
            down = up + 1;
        }
    }
    up.max(down)
}
```

```csharp
static int Wiggle(List<int> a)
{
    int up = 1;
    int down = 1;
    for (int i = 1; i < a.Count; i++)
    {
        if (a[i] > a[i - 1])
        {
            up = down + 1;
        }
        if (a[i] < a[i - 1])
        {
            down = up + 1;
        }
    }
    return Math.Max(up, down);
}
```
