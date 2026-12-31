---
name: 締め切りのある講座を多く取る
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: 締め切りの早い順に講座を入れ、間に合わなくなったら、いちばん長い講座を 1 つあきらめる。
---

## 概要

「締め切りの早い順」だけでも「短い順」だけでも、最も多くは取れない。1968 年、ムーアは、締め切り順に入れながら、はみ出したら最も長い物を捨てるという簡単な直し方で、必ず最も多くなることを示した。一度取った物を後悔して捨てる「後悔つきの貪欲法」の代表。

## 仕組み

1. 締め切りの早い順に並べる
2. 講座を取り、かかる日数を足す
3. 締め切りを過ぎたら、いちばん長い講座を捨てる
4. 残った数が答え

## 特性・トレードオフ

- **捨ててよい理由**: 数は変わらず、使う日数だけが減る

## 実装例

`mostCourses([[100,200],[200,1300],[1000,1250],[900,1100],[150,700],[300,900],[250,1000]])` の結果は `5`(図と同じ入力)。

```python
def most_courses(list_: list[list[int]]) -> int:
    order = list(range(len(list_)))
    taken: list[int] = []
    order.sort(key=lambda i: list_[i][1])
    day = 0
    for k in range(len(order)):
        i = order[k]
        day += list_[i][0]
        taken.append(i)
        if day > list_[i][1]:
            long = 0
            for q in range(1, len(taken)):
                if list_[taken[q]][0] > list_[taken[long]][0]:
                    long = q
            drop = taken[long]
            day -= list_[drop][0]
            taken.pop(long)
    return len(taken)
```

```typescript
function mostCourses(list: number[][]): number {
  const order = Array.from({ length: list.length }, (_, i) => i);
  const taken: number[] = [];
  order.sort((x, y) => list[x][1] - list[y][1]);
  let day = 0;
  for (let k = 0; k < order.length; k++) {
    const i = order[k];
    day += list[i][0];
    taken.push(i);
    if (day > list[i][1]) {
      let long = 0;
      for (let q = 1; q < taken.length; q++) {
        if (list[taken[q]][0] > list[taken[long]][0]) {
          long = q;
        }
      }
      const drop = taken[long];
      day -= list[drop][0];
      taken.splice(long, 1);
    }
  }
  return taken.length;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

int mostCourses(const std::vector<std::vector<int>>& list) {
    std::vector<int> order = range((int)list.size());
    std::vector<int> taken;
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return list[x][1] < list[y][1]; });
    int day = 0;
    for (int k = 0; k < (int)order.size(); k++) {
        int i = order[k];
        day += list[i][0];
        taken.push_back(i);
        if (day > list[i][1]) {
            int long_ = 0;
            for (int q = 1; q < (int)taken.size(); q++) {
                if (list[taken[q]][0] > list[taken[long_]][0]) {
                    long_ = q;
                }
            }
            int drop = taken[long_];
            day -= list[drop][0];
            taken.erase(taken.begin() + long_);
        }
    }
    return (int)taken.size();
}
```

```rust
fn most_courses(list: &[Vec<i32>]) -> i32 {
    let mut order = (0..list.len() as i32).collect::<Vec<i32>>();
    let mut taken: Vec<i32> = vec![];
    order.sort_by_key(|&i| list[i as usize][1]);
    let mut day: i32 = 0;
    for k in 0..order.len() as i32 {
        let i = order[k as usize];
        day += list[i as usize][0];
        taken.push(i);
        if day > list[i as usize][1] {
            let mut long: i32 = 0;
            for q in 1..taken.len() as i32 {
                if list[taken[q as usize] as usize][0] > list[taken[long as usize] as usize][0] {
                    long = q;
                }
            }
            let drop = taken[long as usize];
            day -= list[drop as usize][0];
            taken.remove(long as usize);
        }
    }
    taken.len() as i32
}
```

```csharp
static int MostCourses(List<List<int>> list)
{
    List<int> order = Enumerable.Range(0, list.Count).ToList();
    var taken = new List<int>();
    order = order.OrderBy(i => list[i][1]).ToList();
    int day = 0;
    for (int k = 0; k < order.Count; k++)
    {
        int i = order[k];
        day += list[i][0];
        taken.Add(i);
        if (day > list[i][1])
        {
            int @long = 0;
            for (int q = 1; q < taken.Count; q++)
            {
                if (list[taken[q]][0] > list[taken[@long]][0])
                {
                    @long = q;
                }
            }
            int drop = taken[@long];
            day -= list[drop][0];
            taken.RemoveAt((int)(@long));
        }
    }
    return taken.Count;
}
```
