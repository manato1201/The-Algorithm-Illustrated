---
name: 自己組織化リスト(先頭移動)
category: 探索
subcategory: 配列探索
complexity: 償却で最良の静的な順の 2 倍以内
summary: 探した値を先頭へ動かし、よく使う値を前に集めていくリスト。
---

## 概要

よく使う値が前にあれば、先頭からの探索でも速い。しかし、どれがよく使われるかは先には分からない。「使ったら先頭へ」という単純な規則だけで、後から見た最良の固定の順と比べても 2 倍以内に収まることが知られている。

## 仕組み

1. 先頭から順に探す
2. 見つけた値を先頭へ動かし、間の値を 1 つずつ後ろへずらす
3. 次の探索も同じようにする

## 特性・トレードオフ

- **強さ**: 使う値が偏っている、あるいは続けて使うとき
- **仲間**: 1 つ前と入れ替える方法(転置法)は、動きがおだやかで変化に遅い
- **関係**: 圧縮の MTF 変換や、LRU キャッシュと同じ考え

## 実装例

`searchMoveToFront(["A","B","C","D","E"],["D","D","B","D","E","D"])` の結果は `[17,4,1,3,2,5,2]`(図と同じ入力)。

```python
def search_move_to_front(list_: list[str], queries: list[str]) -> list[int]:
    list_ = list_[:]
    cost = [0]
    for q in queries:
        at = list_.index(q)
        cost.append(at + 1)
        cost[0] += at + 1
        for i in range(at, 0, -1):
            list_[i] = list_[i - 1]
        list_[0] = q
    return cost
```

```typescript
function searchMoveToFront(list: string[], queries: string[]): number[] {
  list = [...list];
  const cost: number[] = [0];
  for (const q of queries) {
    const at = list.indexOf(q);
    cost.push(at + 1);
    cost[0] += at + 1;
    for (let i = at; i > 0; i--) {
      list[i] = list[i - 1];
    }
    list[0] = q;
  }
  return cost;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::vector<int> searchMoveToFront(std::vector<std::string> list, const std::vector<std::string>& queries) {
    std::vector<int> cost = {0};
    for (const std::string& q : queries) {
        int at = (int)(std::find(list.begin(), list.end(), q) - list.begin());
        cost.push_back(at + 1);
        cost[0] += at + 1;
        for (int i = at; i > 0; i--) {
            list[i] = list[i - 1];
        }
        list[0] = q;
    }
    return cost;
}
```

```rust
fn search_move_to_front(list: &[String], queries: &[String]) -> Vec<i32> {
    let mut list = list.to_vec();
    let mut cost = vec![0];
    for q in queries {
        let at = list.iter().position(|v| v == q).unwrap() as i32;
        cost.push(at + 1);
        cost[0] += at + 1;
        for i in (1..=at).rev() {
            list[i as usize] = list[(i - 1) as usize].clone();
        }
        list[0] = q.to_string();
    }
    cost
}
```

```csharp
static List<int> SearchMoveToFront(List<string> list, List<string> queries)
{
    list = new List<string>(list);
    var cost = new List<int> { 0 };
    foreach (string q in queries)
    {
        int at = list.IndexOf(q);
        cost.Add(at + 1);
        cost[0] += at + 1;
        for (int i = at; i > 0; i--)
        {
            list[i] = list[i - 1];
        }
        list[0] = q;
    }
    return cost;
}
```
