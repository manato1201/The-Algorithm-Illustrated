---
name: 再帰なしのクイックソート
category: ソート
subcategory: 比較ベース
complexity: 平均 O(n log n)
summary: これから分ける範囲を、自分でスタックに積むクイックソート。
---

## 概要

再帰で書くと、悪い入力では呼び出しが深くなってスタックがあふれる。範囲を自分で積めば、深さを管理できる。大きい方を先に積み、小さい方から片づけると、積む数は log₂ n 個ほどで収まる。

## 仕組み

1. 全体の範囲をスタックに積む
2. 範囲を 1 つ取り出し、基準で左右に分ける
3. 長さ 2 以上の側を積む。短い方が上に来るようにする
4. スタックが空になったら終わり

## 特性・トレードオフ

- **積む数**: 短い方を先に処理すると、多くても log₂ n 組
- **計算量**: 分け方はふつうのクイックソートと同じ
- **使いどころ**: 再帰を避けたい組み込みや、GPU の実装

## 実装例

`quickSortStack([6,3,8,2,9,1,7,5])` の結果は `[1,2,3,5,6,7,8,9]`(図と同じ入力)。

```python
def quick_sort_stack(a: list[int]) -> list[int]:
    a = a[:]
    stack = [[0, len(a) - 1]]
    while len(stack) > 0:
        lo, hi = stack.pop()
        # 右端を基準にして、小さい値を左へ集める
        pivot = a[hi]
        p = lo
        for i in range(lo, hi):
            if a[i] < pivot:
                a[i], a[p] = a[p], a[i]
                p += 1
        a[p], a[hi] = a[hi], a[p]
        left = [lo, p - 1]
        right = [p + 1, hi]
        small = p - lo < hi - p
        first = right if small else left
        last = left if small else right
        if first[0] < first[1]:
            stack.append(first)
        if last[0] < last[1]:
            stack.append(last)
    return a
```

```typescript
function quickSortStack(a: number[]): number[] {
  a = [...a];
  const stack: number[][] = [[0, a.length - 1]];
  while (stack.length > 0) {
    const [lo, hi] = stack.pop()!;
    // 右端を基準にして、小さい値を左へ集める
    const pivot = a[hi];
    let p = lo;
    for (let i = lo; i < hi; i++) {
      if (a[i] < pivot) {
        [a[i], a[p]] = [a[p], a[i]];
        p++;
      }
    }
    [a[p], a[hi]] = [a[hi], a[p]];
    const left = [lo, p - 1];
    const right = [p + 1, hi];
    const small = p - lo < hi - p;
    const first = small ? right : left;
    const last = small ? left : right;
    if (first[0] < first[1]) {
      stack.push(first);
    }
    if (last[0] < last[1]) {
      stack.push(last);
    }
  }
  return a;
}
```

```cpp
#include <utility>
#include <vector>

std::vector<int> quickSortStack(std::vector<int> a) {
    std::vector<std::vector<int>> stack = {std::vector<int>{0, (int)a.size() - 1}};
    while ((int)stack.size() > 0) {
        std::vector<int> item = stack.back();
        stack.pop_back();
        int lo = item[0], hi = item[1];
        // 右端を基準にして、小さい値を左へ集める
        int pivot = a[hi];
        int p = lo;
        for (int i = lo; i < hi; i++) {
            if (a[i] < pivot) {
                std::swap(a[i], a[p]);
                p++;
            }
        }
        std::swap(a[p], a[hi]);
        std::vector<int> left = {lo, p - 1};
        std::vector<int> right = {p + 1, hi};
        bool small_ = p - lo < hi - p;
        std::vector<int> first = small_ ? right : left;
        std::vector<int> last = small_ ? left : right;
        if (first[0] < first[1]) {
            stack.push_back(first);
        }
        if (last[0] < last[1]) {
            stack.push_back(last);
        }
    }
    return a;
}
```

```rust
fn quick_sort_stack(a: &[i32]) -> Vec<i32> {
    let mut a = a.to_vec();
    let mut stack = vec![vec![0, a.len() as i32 - 1]];
    while stack.len() as i32 > 0 {
        let item = stack.pop().unwrap();
        let (lo, hi) = (item[0], item[1]);
        // 右端を基準にして、小さい値を左へ集める
        let pivot = a[hi as usize];
        let mut p = lo;
        for i in lo..hi {
            if a[i as usize] < pivot {
                a.swap(i as usize, p as usize);
                p += 1;
            }
        }
        a.swap(p as usize, hi as usize);
        let left = vec![lo, p - 1];
        let right = vec![p + 1, hi];
        let small = p - lo < hi - p;
        let first = if small { right.clone() } else { left.clone() };
        let last = if small { left.clone() } else { right.clone() };
        if first[0] < first[1] {
            stack.push(first.clone());
        }
        if last[0] < last[1] {
            stack.push(last.clone());
        }
    }
    a
}
```

```csharp
static List<int> QuickSortStack(List<int> a)
{
    a = new List<int>(a);
    var stack = new List<List<int>> { new List<int> { 0, a.Count - 1 } };
    while (stack.Count > 0)
    {
        var item = stack[^1];
        stack.RemoveAt(stack.Count - 1);
        int lo = item[0], hi = item[1];
        // 右端を基準にして、小さい値を左へ集める
        int pivot = a[hi];
        int p = lo;
        for (int i = lo; i < hi; i++)
        {
            if (a[i] < pivot)
            {
                (a[i], a[p]) = (a[p], a[i]);
                p++;
            }
        }
        (a[p], a[hi]) = (a[hi], a[p]);
        var left = new List<int> { lo, p - 1 };
        var right = new List<int> { p + 1, hi };
        bool small = p - lo < hi - p;
        List<int> first = small ? right : left;
        List<int> last = small ? left : right;
        if (first[0] < first[1])
        {
            stack.Add(first);
        }
        if (last[0] < last[1])
        {
            stack.Add(last);
        }
    }
    return a;
}
```
