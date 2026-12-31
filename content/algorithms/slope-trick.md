---
name: スロープトリック
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n log n)
summary: 折れ線の関数を「傾きの変わる場所」の集まりとしてヒープで持ち、足し算と最小値をすばやく行う。
---

## 概要

数の列を少しずつ直して、減らない列にしたい。直す量の合計の最小は、動的計画法では「値の数」だけ表が広がってしまう。しかしその表は、いつも下にふくらんだ折れ線になる。形をそのまま持たず、折れ曲がる場所だけを持てばよい、という考え方。

## 仕組み

1. いまの値を、大きい順のヒープに 2 つ分の折れ目として加える
2. いちばん大きい折れ目が、いまの値より大きければ、差を費用に足す
3. その折れ目を取り除く

## 特性・トレードオフ

- **計算量**: ヒープの操作だけで O(n log n)
- **意味**: ヒープの先頭が「ここまでで最もよい最後の値」になる

## 実装例

`makeNonDecreasing([3,5,1,4,2,6,5])` の結果は `7`(図と同じ入力)。

```python
def make_non_decreasing(data: list[int]) -> int:
    bend: list[int] = []
    cost = 0
    for i in range(len(data)):
        v = data[i]
        bend.append(v)
        bend.sort()
        top = bend[len(bend) - 1]
        if top > v:
            cost += top - v
            bend.pop()
            bend.append(v)
            bend.sort()
    return cost
```

```typescript
function makeNonDecreasing(data: number[]): number {
  const bend: number[] = [];
  let cost = 0;
  for (let i = 0; i < data.length; i++) {
    const v = data[i];
    bend.push(v);
    bend.sort((x, y) => x - y);
    const top = bend[bend.length - 1];
    if (top > v) {
      cost += top - v;
      bend.pop()!;
      bend.push(v);
      bend.sort((x, y) => x - y);
    }
  }
  return cost;
}
```

```cpp
#include <algorithm>
#include <vector>

int makeNonDecreasing(const std::vector<int>& data) {
    std::vector<int> bend;
    int cost = 0;
    for (int i = 0; i < (int)data.size(); i++) {
        int v = data[i];
        bend.push_back(v);
        std::sort(bend.begin(), bend.end());
        int top = bend[(int)bend.size() - 1];
        if (top > v) {
            cost += top - v;
            bend.pop_back();
            bend.push_back(v);
            std::sort(bend.begin(), bend.end());
        }
    }
    return cost;
}
```

```rust
fn make_non_decreasing(data: &[i32]) -> i32 {
    let mut bend: Vec<i32> = vec![];
    let mut cost: i32 = 0;
    for i in 0..data.len() as i32 {
        let v = data[i as usize];
        bend.push(v);
        bend.sort();
        let top = bend[(bend.len() as i32 - 1) as usize];
        if top > v {
            cost += top - v;
            bend.pop().unwrap();
            bend.push(v);
            bend.sort();
        }
    }
    cost
}
```

```csharp
static int MakeNonDecreasing(List<int> data)
{
    var bend = new List<int>();
    int cost = 0;
    for (int i = 0; i < data.Count; i++)
    {
        int v = data[i];
        bend.Add(v);
        bend.Sort();
        int top = bend[bend.Count - 1];
        if (top > v)
        {
            cost += top - v;
            bend.RemoveAt(bend.Count - 1);
            bend.Add(v);
            bend.Sort();
        }
    }
    return cost;
}
```
