---
name: 待ち時間で広がるマッチメイキング
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: "1 回が O(n log n)"
summary: 初めは強さの近い相手だけを探し、待つほど許す差を広げて、公平さと待ち時間をつり合わせる。
---

## 概要

強さのぴったり合う相手だけを探すと、上手な人ほど永遠に待たされる。だれでもよいとすれば、一方的な試合になる。待った時間に比例して許す差を広げれば、人の多い時間は公平に、少ない時間も試合ができる。多くの対戦ゲームが、この形を土台にしている。

## 仕組み

1. 待っている人を、強さの順に並べる
2. となりどうしの差が、2 人の許す差の両方に収まれば組にする
3. 残った人の許す差を広げて、次の回へ

## 特性・トレードオフ

- **計算量**: 並べ替えだけなので O(n log n)
- **調整**: 広がる速さと上限で、遊び心地が大きく変わる

## 実装例

`matchmaking([1500,1520,1810,1200,1690,1330,2100,1950],20,40)` の結果は `[[0,1],[3,5],[4,2],[7,6]]`(図と同じ入力)。

```python
def matchmaking(skill: list[int], first: int, grow: int) -> list[list[int]]:
    out: list[list[int]] = []
    wait = list(range(len(skill)))
    time = 0
    while len(wait) > 1:
        wait.sort(key=lambda i: skill[i])
        ok = first + grow * time
        next_: list[int] = []
        k = 0
        while k < len(wait):
            a = wait[k]
            if k + 1 < len(wait) and skill[wait[k + 1]] - skill[a] <= ok:
                out.append([a, wait[k + 1]])
                k += 2
            else:
                next_.append(a)
                k += 1
        wait = next_
        time += 1
    return out
```

```typescript
function matchmaking(skill: number[], first: number, grow: number): number[][] {
  const out: number[][] = [];
  let wait = Array.from({ length: skill.length }, (_, i) => i);
  let time = 0;
  while (wait.length > 1) {
    wait.sort((x, y) => skill[x] - skill[y]);
    const ok = first + grow * time;
    const next: number[] = [];
    let k = 0;
    while (k < wait.length) {
      const a = wait[k];
      if (k + 1 < wait.length && skill[wait[k + 1]] - skill[a] <= ok) {
        out.push([a, wait[k + 1]]);
        k += 2;
      } else {
        next.push(a);
        k++;
      }
    }
    wait = next;
    time++;
  }
  return out;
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

std::vector<std::vector<int>> matchmaking(const std::vector<int>& skill, int first, int grow) {
    std::vector<std::vector<int>> out;
    std::vector<int> wait = range((int)skill.size());
    int time_ = 0;
    while ((int)wait.size() > 1) {
        std::stable_sort(wait.begin(), wait.end(), [&](const auto& x, const auto& y) { return skill[x] < skill[y]; });
        int ok = first + grow * time_;
        std::vector<int> next;
        int k = 0;
        while (k < (int)wait.size()) {
            int a = wait[k];
            if (k + 1 < (int)wait.size() && skill[wait[k + 1]] - skill[a] <= ok) {
                out.push_back(std::vector<int>{a, wait[k + 1]});
                k += 2;
            } else {
                next.push_back(a);
                k++;
            }
        }
        wait = next;
        time_++;
    }
    return out;
}
```

```rust
fn matchmaking(skill: &[i32], first: i32, grow: i32) -> Vec<Vec<i32>> {
    let mut out: Vec<Vec<i32>> = vec![];
    let mut wait = (0..skill.len() as i32).collect::<Vec<i32>>();
    let mut time: i32 = 0;
    while wait.len() as i32 > 1 {
        wait.sort_by_key(|&i| skill[i as usize]);
        let ok = first + grow * time;
        let mut next: Vec<i32> = vec![];
        let mut k: i32 = 0;
        while k < wait.len() as i32 {
            let a = wait[k as usize];
            if k + 1 < wait.len() as i32 && skill[wait[(k + 1) as usize] as usize] - skill[a as usize] <= ok {
                out.push(vec![a, wait[(k + 1) as usize]]);
                k += 2;
            } else {
                next.push(a);
                k += 1;
            }
        }
        wait = next.clone();
        time += 1;
    }
    out
}
```

```csharp
static List<List<int>> Matchmaking(List<int> skill, int first, int grow)
{
    var @out = new List<List<int>>();
    List<int> wait = Enumerable.Range(0, skill.Count).ToList();
    int time = 0;
    while (wait.Count > 1)
    {
        wait = wait.OrderBy(i => skill[i]).ToList();
        int ok = first + grow * time;
        var next = new List<int>();
        int k = 0;
        while (k < wait.Count)
        {
            int a = wait[k];
            if (k + 1 < wait.Count && skill[wait[k + 1]] - skill[a] <= ok)
            {
                @out.Add(new List<int> { a, wait[k + 1] });
                k += 2;
            }
            else
            {
                next.Add(a);
                k++;
            }
        }
        wait = next;
        time++;
    }
    return @out;
}
```
