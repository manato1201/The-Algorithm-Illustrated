---
name: ハヴェル・ハキミの定理
category: グラフ
subcategory: 連結性・順序
complexity: O(V² log V)
summary: 「それぞれ何人と友だちか」の一覧から、そんなグラフが作れるかを判定する。
---

## 概要

全員が友だちの数を答えたとき、その答えは矛盾していないか。最も多い人を、次に多い人たちから順につないでも損はしない、という事実を使い、1 人ずつ片づけていく。

## 仕組み

1. 数を大きい順に並べる
2. 先頭の d 人分を、続く d 人から 1 ずつ引く
3. 負になったら作れない。全部 0 になれば作れる

## 特性・トレードオフ

- **合計**: 合計が奇数なら、その時点で作れない
- **作り方**: 引いた相手を記録すれば、グラフがそのままできる
- **別の判定**: エルデシュ・ガライの不等式なら、作らずに判定できる

## 実装例

`isGraphic([4,3,3,2,2,2])` の結果は `true`(図と同じ入力)。

```python
def is_graphic(deg: list[int]) -> bool:
    deg = deg[:]
    while True:
        deg.sort(key=lambda x: -x)
        d = deg[0]
        if d == 0:
            return True
        if d >= len(deg):
            return False
        deg[0] = 0
        for i in range(1, d + 1):
            deg[i] -= 1
        if min(deg) < 0:
            return False
    return False
```

```typescript
function isGraphic(deg: number[]): boolean {
  deg = [...deg];
  while (true) {
    deg.sort((x, y) => -x - -y);
    const d = deg[0];
    if (d === 0) {
      return true;
    }
    if (d >= deg.length) {
      return false;
    }
    deg[0] = 0;
    for (let i = 1; i <= d; i++) {
      deg[i]--;
    }
    if (Math.min(...deg) < 0) {
      return false;
    }
  }
  return false;
}
```

```cpp
#include <algorithm>
#include <vector>

bool isGraphic(std::vector<int> deg) {
    while (true) {
        std::stable_sort(deg.begin(), deg.end(), [&](const auto& x, const auto& y) { return -x < -y; });
        int d = deg[0];
        if (d == 0) {
            return true;
        }
        if (d >= (int)deg.size()) {
            return false;
        }
        deg[0] = 0;
        for (int i = 1; i <= d; i++) {
            deg[i]--;
        }
        if (*std::min_element(deg.begin(), deg.end()) < 0) {
            return false;
        }
    }
    return false;
}
```

```rust
fn is_graphic(deg: &[i32]) -> bool {
    let mut deg = deg.to_vec();
    loop {
        deg.sort_by_key(|&x| -x);
        let d = deg[0];
        if d == 0 {
            return true;
        }
        if d >= deg.len() as i32 {
            return false;
        }
        deg[0] = 0;
        for i in 1..=d {
            deg[i as usize] -= 1;
        }
        if *deg.iter().min().unwrap() < 0 {
            return false;
        }
    }
    false
}
```

```csharp
static bool IsGraphic(List<int> deg)
{
    deg = new List<int>(deg);
    while (true)
    {
        deg = deg.OrderBy(x => -x).ToList();
        int d = deg[0];
        if (d == 0)
        {
            return true;
        }
        if (d >= deg.Count)
        {
            return false;
        }
        deg[0] = 0;
        for (int i = 1; i <= d; i++)
        {
            deg[i]--;
        }
        if (deg.Min() < 0)
        {
            return false;
        }
    }
    return false;
}
```
