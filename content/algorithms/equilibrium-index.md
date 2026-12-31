---
name: 左右がつり合う場所
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: 左の合計と右の合計が同じになる場所を、全体の合計を先に求めておき、左から 1 回見るだけで見つける。
---

## 概要

場所ごとに左右を足し直すと 2 乗の手間になる。全体の合計が分かっていれば、右の合計は「全体 − 左 − 自分」で出る。1 つを知れば、もう 1 つは引き算で分かる、という累積和の考えの、いちばん短い例。てんびんを支える場所を探すのと似ている。

## 仕組み

1. 全体の合計を求める
2. 左の合計を足しながら進む
3. 右 = 全体 − 左 − 自分
4. 左 = 右 なら、その場所が答え

## 特性・トレードオフ

- **仲間**: 左の積と右の積を掛ける「自分以外の積」

## 実装例

`equilibrium([-7,1,5,2,-4,3,0])` の結果は `[3,6]`(図と同じ入力)。

```python
def equilibrium(a: list[int]) -> list[int]:
    out: list[int] = []
    all = 0
    left = 0
    for x in a:
        all += x
    for i in range(len(a)):
        right = all - left - a[i]
        if left == right:
            out.append(i)
        left += a[i]
    return out
```

```typescript
function equilibrium(a: number[]): number[] {
  const out: number[] = [];
  let all = 0;
  let left = 0;
  for (const x of a) {
    all += x;
  }
  for (let i = 0; i < a.length; i++) {
    const right = all - left - a[i];
    if (left === right) {
      out.push(i);
    }
    left += a[i];
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> equilibrium(const std::vector<int>& a) {
    std::vector<int> out;
    int all = 0;
    int left = 0;
    for (int x : a) {
        all += x;
    }
    for (int i = 0; i < (int)a.size(); i++) {
        int right = all - left - a[i];
        if (left == right) {
            out.push_back(i);
        }
        left += a[i];
    }
    return out;
}
```

```rust
fn equilibrium(a: &[i32]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut all: i32 = 0;
    let mut left: i32 = 0;
    for &x in a {
        all += x;
    }
    for i in 0..a.len() as i32 {
        let right = all - left - a[i as usize];
        if left == right {
            out.push(i);
        }
        left += a[i as usize];
    }
    out
}
```

```csharp
static List<int> Equilibrium(List<int> a)
{
    var @out = new List<int>();
    int all = 0;
    int left = 0;
    foreach (int x in a)
    {
        all += x;
    }
    for (int i = 0; i < a.Count; i++)
    {
        int right = all - left - a[i];
        if (left == right)
        {
            @out.Add(i);
        }
        left += a[i];
    }
    return @out;
}
```
