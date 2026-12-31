---
name: エレベーター法(SCAN)
category: スケジューリング
subcategory: CPUスケジューリング
complexity: O(n log n)
summary: ディスクの読み取り部を、エレベーターのように片道ずつ往復させ、途中の要求をまとめてこなす。
---

## 概要

回る円盤のディスクでは、読み取り部を動かす時間がいちばん長い。近い順に行くと、遠い要求がいつまでも待たされる。エレベーターのように、上りきってから下れば、動く距離も短く、誰も置き去りにならない。1960 年代からディスクの制御で使われた。

## 仕組み

1. いまの場所より先にある要求を、近い順にこなす
2. その向きの要求がなくなったら、向きを変える
3. 戻りながら、残りをこなす

## 特性・トレードオフ

- **長所**: 待ち時間の最悪が、往復 1 回分に収まる
- **いま**: SSD には動く部分がないので、この並べ替えはいらない

## 実装例

`elevator([98,183,37,122,14,124,65,67],53)` の結果は `[65,67,98,122,124,183,37,14]`(図と同じ入力)。

```python
def elevator(request: list[int], start: int) -> list[int]:
    up: list[int] = []
    down: list[int] = []
    out: list[int] = []
    for r in request:
        if r >= start:
            up.append(r)
        else:
            down.append(r)
    up.sort()
    down.sort(key=lambda r: -r)
    at = start
    moved = 0
    for list_ in [up, down]:
        for r in list_:
            moved += abs(r - at)
            at = r
            out.append(r)
    return out
```

```typescript
function elevator(request: number[], start: number): number[] {
  const up: number[] = [];
  const down: number[] = [];
  const out: number[] = [];
  for (const r of request) {
    if (r >= start) {
      up.push(r);
    } else {
      down.push(r);
    }
  }
  up.sort((x, y) => x - y);
  down.sort((x, y) => -x - -y);
  let at = start;
  let moved = 0;
  for (const list of [up, down]) {
    for (const r of list) {
      moved += Math.abs(r - at);
      at = r;
      out.push(r);
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<int> elevator(const std::vector<int>& request, int start) {
    std::vector<int> up;
    std::vector<int> down;
    std::vector<int> out;
    for (int r : request) {
        if (r >= start) {
            up.push_back(r);
        } else {
            down.push_back(r);
        }
    }
    std::sort(up.begin(), up.end());
    std::stable_sort(down.begin(), down.end(), [&](const auto& x, const auto& y) { return -x < -y; });
    int at = start;
    int moved = 0;
    for (const std::vector<int>& list : std::vector<std::vector<int>>{up, down}) {
        for (int r : list) {
            moved += std::abs(r - at);
            at = r;
            out.push_back(r);
        }
    }
    return out;
}
```

```rust
fn elevator(request: &[i32], start: i32) -> Vec<i32> {
    let mut up: Vec<i32> = vec![];
    let mut down: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    for &r in request {
        if r >= start {
            up.push(r);
        } else {
            down.push(r);
        }
    }
    up.sort();
    down.sort_by_key(|&r| -r);
    let mut at = start;
    let mut moved: i32 = 0;
    for list in vec![up.clone(), down.clone()] {
        for &r in &list {
            moved += (r - at).abs();
            at = r;
            out.push(r);
        }
    }
    out
}
```

```csharp
static List<int> Elevator(List<int> request, int start)
{
    var up = new List<int>();
    var down = new List<int>();
    var @out = new List<int>();
    foreach (int r in request)
    {
        if (r >= start)
        {
            up.Add(r);
        }
        else
        {
            down.Add(r);
        }
    }
    up.Sort();
    down = down.OrderBy(r => -r).ToList();
    int at = start;
    int moved = 0;
    foreach (List<int> list in new List<List<int>> { up, down }) {
        foreach (int r in list)
        {
            moved += Math.Abs(r - at);
            at = r;
            @out.Add(r);
        }
    }
    return @out;
}
```
