---
name: 身長と人数から列を戻す
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n²)
summary: 「身長」と「自分以上に高い人が前に何人いるか」から、もとの列を並べ直す。
---

## 概要

背の低い人は、高い人から見ると居ないのと同じ。だから高い人から順に置いていけば、後から低い人を割り込ませても、前に決めた条件は崩れない。決める順番を選ぶだけで、難しそうな問題が割り込みだけになる。

## 仕組み

1. 身長の高い順(同じなら人数の少ない順)に並べる
2. 1 人ずつ、「前にいる人数」と同じ場所に割り込む
3. 全員入れば、もとの列になる

## 特性・トレードオフ

- **計算量**: 割り込みに O(n) かかるので O(n²)
- **正しい理由**: 後から入る人は低いので、人数に影響しない

## 実装例

`rebuildQueue([[7,0],[4,4],[7,1],[5,0],[6,1],[5,2]])` の結果は `[[5,0],[7,0],[5,2],[6,1],[4,4],[7,1]]`(図と同じ入力)。

```python
def rebuild_queue(people: list[list[int]]) -> list[list[int]]:
    people = [row[:] for row in people]
    people.sort(key=lambda x: -x[0] * 100 + x[1])
    line: list[list[int]] = []
    for p in people:
        line.append(p)
        for i in range(len(line) - 1, p[1], -1):
            line[i - 1], line[i] = line[i], line[i - 1]
    return line
```

```typescript
function rebuildQueue(people: number[][]): number[][] {
  people = people.map((row) => [...row]);
  people.sort((x, y) => -x[0] * 100 + x[1] - (-y[0] * 100 + y[1]));
  const line: number[][] = [];
  for (const p of people) {
    line.push(p);
    for (let i = line.length - 1; i > p[1]; i--) {
      [line[i - 1], line[i]] = [line[i], line[i - 1]];
    }
  }
  return line;
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

std::vector<std::vector<int>> rebuildQueue(std::vector<std::vector<int>> people) {
    std::stable_sort(people.begin(), people.end(), [&](const auto& x, const auto& y) { return -x[0] * 100 + x[1] < -y[0] * 100 + y[1]; });
    std::vector<std::vector<int>> line;
    for (const std::vector<int>& p : people) {
        line.push_back(p);
        for (int i = (int)line.size() - 1; i > p[1]; i--) {
            std::swap(line[i - 1], line[i]);
        }
    }
    return line;
}
```

```rust
fn rebuild_queue(people: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut people = people.to_vec();
    people.sort_by_key(|x| -x[0] * 100 + x[1]);
    let mut line: Vec<Vec<i32>> = vec![];
    for p in &people {
        line.push(p.clone());
        for i in (p[1] + 1..=line.len() as i32 - 1).rev() {
            line.swap((i - 1) as usize, i as usize);
        }
    }
    line
}
```

```csharp
static List<List<int>> RebuildQueue(List<List<int>> people)
{
    people = people.Select(row => new List<int>(row)).ToList();
    people = people.OrderBy(x => -x[0] * 100 + x[1]).ToList();
    var line = new List<List<int>>();
    foreach (List<int> p in people)
    {
        line.Add(p);
        for (int i = line.Count - 1; i > p[1]; i--)
        {
            (line[i - 1], line[i]) = (line[i], line[i - 1]);
        }
    }
    return line;
}
```
