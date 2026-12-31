---
name: デカルト木
category: データ構造
subcategory: 木構造
complexity: O(n)
summary: 配列の順番を保ったまま、値の小さいものほど上に来る木を作る。
---

## 概要

配列の区間の最小値は、この木では「2 つの点が最初に出会う親」になる。区間の問題が木の問題に変わるので、多くの速い方法の土台になっている。スタックを使うと、左から 1 回なぞるだけで作れる。

## 仕組み

1. 値を左から見て、右の端の道をスタックに持つ
2. 新しい値より大きいものをスタックから下ろし、新しい値の左の子にする
3. 残ったスタックの一番上の、右の子になる

## 特性・トレードオフ

- **計算量**: どの値も 1 回積まれて 1 回下りるだけの O(n)
- **性質**: 左から順に読むと、もとの配列に戻る
- **使いどころ**: 区間の最小値、ヒストグラムの最大長方形、Treap の一括作成

## 実装例

`cartesian([5,2,6,1,4,3,7])` の結果は `[1,3,1,-1,5,3,5]`(図と同じ入力)。

```python
def cartesian(a: list[int]) -> list[int]:
    n = len(a)
    parent = [-1] * n
    stack: list[int] = []
    for i in range(n):
        last = -1
        while len(stack) > 0 and a[stack[len(stack) - 1]] > a[i]:
            last = stack.pop()
        if last >= 0:
            parent[last] = i
        if len(stack) > 0:
            parent[i] = stack[len(stack) - 1]
        stack.append(i)
    return parent
```

```typescript
function cartesian(a: number[]): number[] {
  const n = a.length;
  const parent = Array<number>(n).fill(-1);
  const stack: number[] = [];
  for (let i = 0; i < n; i++) {
    let last = -1;
    while (stack.length > 0 && a[stack[stack.length - 1]] > a[i]) {
      last = stack.pop()!;
    }
    if (last >= 0) {
      parent[last] = i;
    }
    if (stack.length > 0) {
      parent[i] = stack[stack.length - 1];
    }
    stack.push(i);
  }
  return parent;
}
```

```cpp
#include <vector>

std::vector<int> cartesian(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<int> parent(n, -1);
    std::vector<int> stack;
    for (int i = 0; i < n; i++) {
        int last = -1;
        while ((int)stack.size() > 0 && a[stack[(int)stack.size() - 1]] > a[i]) {
            last = stack.back();
            stack.pop_back();
        }
        if (last >= 0) {
            parent[last] = i;
        }
        if ((int)stack.size() > 0) {
            parent[i] = stack[(int)stack.size() - 1];
        }
        stack.push_back(i);
    }
    return parent;
}
```

```rust
fn cartesian(a: &[i32]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut parent = vec![-1; n as usize];
    let mut stack: Vec<i32> = vec![];
    for i in 0..n {
        let mut last: i32 = -1;
        while stack.len() as i32 > 0 && a[stack[(stack.len() as i32 - 1) as usize] as usize] > a[i as usize] {
            last = stack.pop().unwrap();
        }
        if last >= 0 {
            parent[last as usize] = i;
        }
        if stack.len() as i32 > 0 {
            parent[i as usize] = stack[(stack.len() as i32 - 1) as usize];
        }
        stack.push(i);
    }
    parent
}
```

```csharp
static List<int> Cartesian(List<int> a)
{
    int n = a.Count;
    List<int> parent = Enumerable.Repeat(-1, n).ToList();
    var stack = new List<int>();
    for (int i = 0; i < n; i++)
    {
        int last = -1;
        while (stack.Count > 0 && a[stack[stack.Count - 1]] > a[i])
        {
            last = stack[^1];
            stack.RemoveAt(stack.Count - 1);
        }
        if (last >= 0)
        {
            parent[last] = i;
        }
        if (stack.Count > 0)
        {
            parent[i] = stack[stack.Count - 1];
        }
        stack.Add(i);
    }
    return parent;
}
```
