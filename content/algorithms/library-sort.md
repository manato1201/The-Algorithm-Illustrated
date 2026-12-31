---
name: ライブラリソート
category: ソート
subcategory: 比較ベース
complexity: O(n log n)(高い確率で)
summary: 本棚のようにすき間を空けておき、ずらす手間を減らす挿入ソート。
---

## 概要

図書館の本棚は、新しい本が入ることを見込んで所々を空けてある。挿入ソートも、すき間があれば少しずらすだけで済む。すき間が埋まってきたら、棚を広げて並べ直す。

## 仕組み

1. 値の間に空きを入れて並べる
2. 入れる位置を二分探索で探し(空きは飛ばす)、そこに入れる
3. ふさがっていれば、いちばん近い右の空きまでずらす
4. 値の数が倍になるたびに、空きを入れ直す

## 特性・トレードオフ

- **計算量**: 高い確率で O(n log n)。ずらす数の平均は定数
- **場所**: 空きのぶん、(1+ε)n のメモリが要る
- **位置づけ**: 「すき間のある配列」は、データベースの索引でも使われる

## 実装例

`librarySort([5,2,9,1,7,3])` の結果は `[1,2,3,5,7,9]`(図と同じ入力)。

```python
def spread(shelf: list[int], size: int) -> list[int]:
    # 値を 1 つおきに並べ直す(空きは -1)
    out = [-1] * size
    k = 0
    for x in shelf:
        if x >= 0:
            out[2 * k + 1] = x
            k += 1
    return out


def library_sort(a: list[int]) -> list[int]:
    n = len(a)
    shelf = [a[0]]
    room = 1
    for i in range(1, n):
        if i >= room:
            room = 2 * room
            shelf = spread(shelf, 2 * room + 2)
        p = len(shelf)
        # 自分より大きい最初の値の場所を探す
        for k in range(len(shelf) - 1, -1, -1):
            if shelf[k] > a[i]:
                p = k
        gap = p
        while gap < len(shelf) and shelf[gap] >= 0:
            gap += 1
        if gap >= len(shelf):
            # 右に空きがないので、左の空きを使う
            gap = p - 1
            while shelf[gap] >= 0:
                gap -= 1
            for k in range(gap, p - 1):
                shelf[k] = shelf[k + 1]
            p -= 1
        else:
            for k in range(gap, p, -1):
                shelf[k] = shelf[k - 1]
        shelf[p] = a[i]
    out: list[int] = []
    for x in shelf:
        if x >= 0:
            out.append(x)
    return out
```

```typescript
function spread(shelf: number[], size: number): number[] {
  // 値を 1 つおきに並べ直す(空きは -1)
  const out = Array<number>(size).fill(-1);
  let k = 0;
  for (const x of shelf) {
    if (x >= 0) {
      out[2 * k + 1] = x;
      k++;
    }
  }
  return out;
}

function librarySort(a: number[]): number[] {
  const n = a.length;
  let shelf: number[] = [a[0]];
  let room = 1;
  for (let i = 1; i < n; i++) {
    if (i >= room) {
      room = 2 * room;
      shelf = spread(shelf, 2 * room + 2);
    }
    let p = shelf.length;
    // 自分より大きい最初の値の場所を探す
    for (let k = shelf.length - 1; k >= 0; k--) {
      if (shelf[k] > a[i]) {
        p = k;
      }
    }
    let gap = p;
    while (gap < shelf.length && shelf[gap] >= 0) {
      gap++;
    }
    if (gap >= shelf.length) {
      // 右に空きがないので、左の空きを使う
      gap = p - 1;
      while (shelf[gap] >= 0) {
        gap--;
      }
      for (let k = gap; k < p - 1; k++) {
        shelf[k] = shelf[k + 1];
      }
      p--;
    } else {
      for (let k = gap; k > p; k--) {
        shelf[k] = shelf[k - 1];
      }
    }
    shelf[p] = a[i];
  }
  const out: number[] = [];
  for (const x of shelf) {
    if (x >= 0) {
      out.push(x);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> spread(const std::vector<int>& shelf, int size) {
    // 値を 1 つおきに並べ直す(空きは -1)
    std::vector<int> out(size, -1);
    int k = 0;
    for (int x : shelf) {
        if (x >= 0) {
            out[2 * k + 1] = x;
            k++;
        }
    }
    return out;
}

std::vector<int> librarySort(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<int> shelf = {a[0]};
    int room = 1;
    for (int i = 1; i < n; i++) {
        if (i >= room) {
            room = 2 * room;
            shelf = spread(shelf, 2 * room + 2);
        }
        int p = (int)shelf.size();
        // 自分より大きい最初の値の場所を探す
        for (int k = (int)shelf.size() - 1; k >= 0; k--) {
            if (shelf[k] > a[i]) {
                p = k;
            }
        }
        int gap = p;
        while (gap < (int)shelf.size() && shelf[gap] >= 0) {
            gap++;
        }
        if (gap >= (int)shelf.size()) {
            // 右に空きがないので、左の空きを使う
            gap = p - 1;
            while (shelf[gap] >= 0) {
                gap--;
            }
            for (int k = gap; k < p - 1; k++) {
                shelf[k] = shelf[k + 1];
            }
            p--;
        } else {
            for (int k = gap; k > p; k--) {
                shelf[k] = shelf[k - 1];
            }
        }
        shelf[p] = a[i];
    }
    std::vector<int> out;
    for (int x : shelf) {
        if (x >= 0) {
            out.push_back(x);
        }
    }
    return out;
}
```

```rust
fn spread(shelf: &[i32], size: i32) -> Vec<i32> {
    // 値を 1 つおきに並べ直す(空きは -1)
    let mut out = vec![-1; size as usize];
    let mut k: i32 = 0;
    for &x in shelf {
        if x >= 0 {
            out[(2 * k + 1) as usize] = x;
            k += 1;
        }
    }
    out
}

fn library_sort(a: &[i32]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut shelf = vec![a[0]];
    let mut room: i32 = 1;
    for i in 1..n {
        if i >= room {
            room = 2 * room;
            shelf = spread(&shelf, 2 * room + 2);
        }
        let mut p = shelf.len() as i32;
        // 自分より大きい最初の値の場所を探す
        for k in (0..=shelf.len() as i32 - 1).rev() {
            if shelf[k as usize] > a[i as usize] {
                p = k;
            }
        }
        let mut gap = p;
        while gap < shelf.len() as i32 && shelf[gap as usize] >= 0 {
            gap += 1;
        }
        if gap >= shelf.len() as i32 {
            // 右に空きがないので、左の空きを使う
            gap = p - 1;
            while shelf[gap as usize] >= 0 {
                gap -= 1;
            }
            for k in gap..p - 1 {
                shelf[k as usize] = shelf[(k + 1) as usize];
            }
            p -= 1;
        } else {
            for k in (p + 1..=gap).rev() {
                shelf[k as usize] = shelf[(k - 1) as usize];
            }
        }
        shelf[p as usize] = a[i as usize];
    }
    let mut out: Vec<i32> = vec![];
    for &x in &shelf {
        if x >= 0 {
            out.push(x);
        }
    }
    out
}
```

```csharp
static List<int> Spread(List<int> shelf, int size)
{
    // 値を 1 つおきに並べ直す(空きは -1)
    List<int> @out = Enumerable.Repeat(-1, size).ToList();
    int k = 0;
    foreach (int x in shelf)
    {
        if (x >= 0)
        {
            @out[2 * k + 1] = x;
            k++;
        }
    }
    return @out;
}

static List<int> LibrarySort(List<int> a)
{
    int n = a.Count;
    var shelf = new List<int> { a[0] };
    int room = 1;
    for (int i = 1; i < n; i++)
    {
        if (i >= room)
        {
            room = 2 * room;
            shelf = Spread(shelf, 2 * room + 2);
        }
        int p = shelf.Count;
        // 自分より大きい最初の値の場所を探す
        for (int k = shelf.Count - 1; k >= 0; k--)
        {
            if (shelf[k] > a[i])
            {
                p = k;
            }
        }
        int gap = p;
        while (gap < shelf.Count && shelf[gap] >= 0)
        {
            gap++;
        }
        if (gap >= shelf.Count)
        {
            // 右に空きがないので、左の空きを使う
            gap = p - 1;
            while (shelf[gap] >= 0)
            {
                gap--;
            }
            for (int k = gap; k < p - 1; k++)
            {
                shelf[k] = shelf[k + 1];
            }
            p--;
        }
        else
        {
            for (int k = gap; k > p; k--)
            {
                shelf[k] = shelf[k - 1];
            }
        }
        shelf[p] = a[i];
    }
    var @out = new List<int>();
    foreach (int x in shelf)
    {
        if (x >= 0)
        {
            @out.Add(x);
        }
    }
    return @out;
}
```
