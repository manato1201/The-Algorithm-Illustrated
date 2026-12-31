---
name: 給油の回数を減らす
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: 通り過ぎた給油所を覚えておき、燃料が切れたときに「あそこで入れておけばよかった」と、いちばん多く入る所を選ぶ。
---

## 概要

先を見て、どこで入れるべきかを決めるのは難しい。だが「入れるかどうかは、困ったときに決める」と考えると簡単になる。通り過ぎた所の量を山に積んでおき、足りなくなったら多い順に取り出す。決めるのを後回しにする、貪欲法の大切なこつ。

## 仕組み

1. いまの燃料で行ける所まで進む
2. 通った給油所の量を、山に入れる
3. 届かなければ、山からいちばん多い量を取り出す(1 回と数える)
4. 山が空なら、たどり着けない

## 特性・トレードオフ

- **こつ**: 決定を後回しにすると、正しい選び方がはっきりする

## 実装例

`refuel(100,10,[[10,60],[20,30],[30,30],[45,20],[60,40],[80,15]])` の結果は `2`(図と同じ入力)。

```python
def refuel(goal: int, start: int, stops: list[list[int]]) -> int:
    heap: list[int] = []
    used: list[int] = []
    far = start
    i = 0
    out = 0
    while far < goal:
        while i < len(stops) and stops[i][0] <= far:
            heap.append(i)
            i += 1
        if len(heap) == 0:
            return -1
        top = 0
        for k in range(1, len(heap)):
            if stops[heap[k]][1] > stops[heap[top]][1]:
                top = k
        s = heap[top]
        heap.pop(top)
        used.append(s)
        far += stops[s][1]
        out += 1
    return out
```

```typescript
function refuel(goal: number, start: number, stops: number[][]): number {
  const heap: number[] = [];
  const used: number[] = [];
  let far = start;
  let i = 0;
  let out = 0;
  while (far < goal) {
    while (i < stops.length && stops[i][0] <= far) {
      heap.push(i);
      i++;
    }
    if (heap.length === 0) {
      return -1;
    }
    let top = 0;
    for (let k = 1; k < heap.length; k++) {
      if (stops[heap[k]][1] > stops[heap[top]][1]) {
        top = k;
      }
    }
    const s = heap[top];
    heap.splice(top, 1);
    used.push(s);
    far += stops[s][1];
    out++;
  }
  return out;
}
```

```cpp
#include <vector>

int refuel(int goal, int start, const std::vector<std::vector<int>>& stops) {
    std::vector<int> heap;
    std::vector<int> used;
    int far_ = start;
    int i = 0;
    int out = 0;
    while (far_ < goal) {
        while (i < (int)stops.size() && stops[i][0] <= far_) {
            heap.push_back(i);
            i++;
        }
        if ((int)heap.size() == 0) {
            return -1;
        }
        int top = 0;
        for (int k = 1; k < (int)heap.size(); k++) {
            if (stops[heap[k]][1] > stops[heap[top]][1]) {
                top = k;
            }
        }
        int s = heap[top];
        heap.erase(heap.begin() + top);
        used.push_back(s);
        far_ += stops[s][1];
        out++;
    }
    return out;
}
```

```rust
fn refuel(goal: i32, start: i32, stops: &[Vec<i32>]) -> i32 {
    let mut heap: Vec<i32> = vec![];
    let mut used: Vec<i32> = vec![];
    let mut far = start;
    let mut i: i32 = 0;
    let mut out: i32 = 0;
    while far < goal {
        while i < stops.len() as i32 && stops[i as usize][0] <= far {
            heap.push(i);
            i += 1;
        }
        if heap.len() as i32 == 0 {
            return -1;
        }
        let mut top: i32 = 0;
        for k in 1..heap.len() as i32 {
            if stops[heap[k as usize] as usize][1] > stops[heap[top as usize] as usize][1] {
                top = k;
            }
        }
        let s = heap[top as usize];
        heap.remove(top as usize);
        used.push(s);
        far += stops[s as usize][1];
        out += 1;
    }
    out
}
```

```csharp
static int Refuel(int goal, int start, List<List<int>> stops)
{
    var heap = new List<int>();
    var used = new List<int>();
    int far = start;
    int i = 0;
    int @out = 0;
    while (far < goal)
    {
        while (i < stops.Count && stops[i][0] <= far)
        {
            heap.Add(i);
            i++;
        }
        if (heap.Count == 0)
        {
            return -1;
        }
        int top = 0;
        for (int k = 1; k < heap.Count; k++)
        {
            if (stops[heap[k]][1] > stops[heap[top]][1])
            {
                top = k;
            }
        }
        int s = heap[top];
        heap.RemoveAt((int)(top));
        used.Add(s);
        far += stops[s][1];
        @out++;
    }
    return @out;
}
```
