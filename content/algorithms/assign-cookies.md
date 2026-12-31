---
name: クッキーの配り方
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: それぞれの子が欲しい大きさ以上のクッキーを 1 枚ずつ配り、満足する子を最大にする。
---

## 概要

大きいクッキーを、欲しがりの少ない子にあげるのはもったいない。両方を小さい順に並べ、「足りる中でいちばん小さいもの」を渡していけば、無駄が出ない。2 つの列を並べて端から合わせる、貪欲法の基本の形。

## 仕組み

1. 子の欲しい大きさと、クッキーを、小さい順に並べる
2. いちばん小さいクッキーが足りれば渡し、次の子へ
3. 足りなければ、そのクッキーは誰にも足りないので飛ばす

## 特性・トレードオフ

- **計算量**: 並べ替えの O(n log n)
- **正しい理由**: 渡し方を交換しても、満足する子の数は増えない
- **仲間**: 仕事と人の割り当て、救命ボートの問題

## 実装例

`cookies([3,1,5,2,4],[2,1,1,4,3])` の結果は `4`(図と同じ入力)。

```python
def cookies(want: list[int], size: list[int]) -> int:
    want = want[:]
    size = size[:]
    want.sort()
    size.sort()
    child = 0
    for i in range(len(size)):
        if child == len(want):
            break
        ok = size[i] >= want[child]
        if ok:
            child += 1
    return child
```

```typescript
function cookies(want: number[], size: number[]): number {
  want = [...want];
  size = [...size];
  want.sort((x, y) => x - y);
  size.sort((x, y) => x - y);
  let child = 0;
  for (let i = 0; i < size.length; i++) {
    if (child === want.length) {
      break;
    }
    const ok = size[i] >= want[child];
    if (ok) {
      child++;
    }
  }
  return child;
}
```

```cpp
#include <algorithm>
#include <vector>

int cookies(std::vector<int> want, std::vector<int> size) {
    std::sort(want.begin(), want.end());
    std::sort(size.begin(), size.end());
    int child = 0;
    for (int i = 0; i < (int)size.size(); i++) {
        if (child == (int)want.size()) {
            break;
        }
        bool ok = size[i] >= want[child];
        if (ok) {
            child++;
        }
    }
    return child;
}
```

```rust
fn cookies(want: &[i32], size: &[i32]) -> i32 {
    let mut want = want.to_vec();
    let mut size = size.to_vec();
    want.sort();
    size.sort();
    let mut child: i32 = 0;
    for i in 0..size.len() as i32 {
        if child == want.len() as i32 {
            break;
        }
        let ok = size[i as usize] >= want[child as usize];
        if ok {
            child += 1;
        }
    }
    child
}
```

```csharp
static int Cookies(List<int> want, List<int> size)
{
    want = new List<int>(want);
    size = new List<int>(size);
    want.Sort();
    size.Sort();
    int child = 0;
    for (int i = 0; i < size.Count; i++)
    {
        if (child == want.Count)
        {
            break;
        }
        bool ok = size[i] >= want[child];
        if (ok)
        {
            child++;
        }
    }
    return child;
}
```
