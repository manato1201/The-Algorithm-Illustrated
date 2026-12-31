---
name: ホームはいくつ要るか
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: 着く時刻と出る時刻を別々に並べて混ぜ、同時に止まっている列車の数の最大を数える。
---

## 概要

時刻表を作るとき、同時に何本の列車が止まるかで、要るホームの数が決まる。列車ごとに重なりを調べると 2 乗の手間になる。大事なのは「どの列車か」ではなく「いま何本いるか」だけなので、着く時刻と出る時刻をばらばらにして並べてよい。会議室の数を決める問題も同じ。

## 仕組み

1. 着く時刻と、出る時刻を、別々に小さい順に並べる
2. 小さい方を 1 つ取る。着くなら +1、出るなら −1
3. 途中の最大が、要るホームの数

## 特性・トレードオフ

- **同じ時刻なら**: 着く方を先に数えると、入れ替えの余裕を見込める

## 実装例

`platforms([[900,910],[940,1200],[950,1120],[1100,1130],[1500,1900],[1800,2000]])` の結果は `3`(図と同じ入力)。

```python
def platforms(trains: list[list[int]]) -> int:
    come: list[int] = []
    go: list[int] = []
    for a, b in trains:
        come.append(a)
        go.append(b)
    come.sort()
    go.sort()
    i = 0
    j = 0
    now = 0
    best = 0
    while i < len(come):
        t = 0
        if come[i] <= go[j]:
            t = come[i]
            now += 1
            i += 1
            if now > best:
                best = now
        else:
            t = go[j]
            now -= 1
            j += 1
    return best
```

```typescript
function platforms(trains: number[][]): number {
  const come: number[] = [];
  const go: number[] = [];
  for (const [a, b] of trains) {
    come.push(a);
    go.push(b);
  }
  come.sort((x, y) => x - y);
  go.sort((x, y) => x - y);
  let i = 0;
  let j = 0;
  let now = 0;
  let best = 0;
  while (i < come.length) {
    let t = 0;
    if (come[i] <= go[j]) {
      t = come[i];
      now++;
      i++;
      if (now > best) {
        best = now;
      }
    } else {
      t = go[j];
      now--;
      j++;
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int platforms(const std::vector<std::vector<int>>& trains) {
    std::vector<int> come;
    std::vector<int> go;
    for (const auto& item : trains) {
        int a = item[0], b = item[1];
        come.push_back(a);
        go.push_back(b);
    }
    std::sort(come.begin(), come.end());
    std::sort(go.begin(), go.end());
    int i = 0;
    int j = 0;
    int now = 0;
    int best = 0;
    while (i < (int)come.size()) {
        int t = 0;
        if (come[i] <= go[j]) {
            t = come[i];
            now++;
            i++;
            if (now > best) {
                best = now;
            }
        } else {
            t = go[j];
            now--;
            j++;
        }
    }
    return best;
}
```

```rust
fn platforms(trains: &[Vec<i32>]) -> i32 {
    let mut come: Vec<i32> = vec![];
    let mut go: Vec<i32> = vec![];
    for item in trains {
        let (a, b) = (item[0], item[1]);
        come.push(a);
        go.push(b);
    }
    come.sort();
    go.sort();
    let mut i: i32 = 0;
    let mut j: i32 = 0;
    let mut now: i32 = 0;
    let mut best: i32 = 0;
    while i < come.len() as i32 {
        let mut t: i32 = 0;
        if come[i as usize] <= go[j as usize] {
            t = come[i as usize];
            now += 1;
            i += 1;
            if now > best {
                best = now;
            }
        } else {
            t = go[j as usize];
            now -= 1;
            j += 1;
        }
    }
    best
}
```

```csharp
static int Platforms(List<List<int>> trains)
{
    var come = new List<int>();
    var go = new List<int>();
    foreach (var item in trains)
    {
        int a = item[0], b = item[1];
        come.Add(a);
        go.Add(b);
    }
    come.Sort();
    go.Sort();
    int i = 0;
    int j = 0;
    int now = 0;
    int best = 0;
    while (i < come.Count)
    {
        int t = 0;
        if (come[i] <= go[j])
        {
            t = come[i];
            now++;
            i++;
            if (now > best)
            {
                best = now;
            }
        }
        else
        {
            t = go[j];
            now--;
            j++;
        }
    }
    return best;
}
```
