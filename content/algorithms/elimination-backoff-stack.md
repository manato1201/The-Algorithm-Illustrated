---
name: 消し合いによる退避
category: 並行処理・並列アルゴリズム
subcategory: ロックフリー構造・分散協調
complexity: 平均 O(1)
summary: 積む人と取る人が出会ったら、スタックに触らずに直接手渡しして、混雑を減らす。
---

## 概要

みんなが 1 つのスタックの先頭を取り合うと、人数が増えるほど遅くなる。2004 年、ヘンドラーたちは「積むと取るが出会えば、打ち消し合って何もなかったのと同じ」ことに注目した。失敗した人を待ち合わせ場所へ送ると、混むほど出会いやすく、逆に速くなる。

## 仕組み

1. まず、スタックの先頭の書きかえを試す
2. 失敗したら、待ち合わせ場所の 1 つをくじで選ぶ
3. 積む人と取る人が出会えば手渡し。出会わなければやり直す

## 特性・トレードオフ

- **長所**: 混んでいるほど、手渡しが増える
- **正しさ**: 積んだ直後に取ったのと同じ結果になる

## 実装例

`elimination([1,2,0,3,0,4,0,0,5,0,6,0],3,3)` の結果は `3`(図と同じ入力)。

```python
def elimination(want: list[int], room: int, seed: int) -> int:
    # 0 は「取る」、それ以外は「その数を積む」
    live = list(range(len(want)))
    s = seed
    direct = 0
    stack = [9]
    while len(live) > 0:
        next_: list[int] = []
        slot = [[] for _ in range(room)]
        first = live[0]
        if want[first] > 0:
            stack.append(want[first])
        elif len(stack) > 0:
            v = stack.pop()
        for k in range(1, len(live)):
            s = s * 16807 % 2147483647
            slot[s // 16 % room].append(live[k])
        for q in slot:
            give = -1
            take = -1
            for i in q:
                if want[i] > 0 and give < 0:
                    give = i
                if want[i] == 0 and take < 0:
                    take = i
            met = give >= 0 and take >= 0
            if met:
                direct += 1
            for i in q:
                if not met or i != give and i != take:
                    next_.append(i)
        next_.sort()
        live = next_
    return direct
```

```typescript
function elimination(want: number[], room: number, seed: number): number {
  // 0 は「取る」、それ以外は「その数を積む」
  let live = Array.from({ length: want.length }, (_, i) => i);
  let s = seed;
  let direct = 0;
  const stack: number[] = [9];
  while (live.length > 0) {
    const next: number[] = [];
    const slot: number[][] = Array.from({ length: room }, () => []);
    const first = live[0];
    if (want[first] > 0) {
      stack.push(want[first]);
    } else if (stack.length > 0) {
      const v = stack.pop()!;
    }
    for (let k = 1; k < live.length; k++) {
      s = (s * 16807) % 2147483647;
      slot[Math.floor(s / 16) % room].push(live[k]);
    }
    for (const q of slot) {
      let give = -1;
      let take = -1;
      for (const i of q) {
        if (want[i] > 0 && give < 0) {
          give = i;
        }
        if (want[i] === 0 && take < 0) {
          take = i;
        }
      }
      const met = give >= 0 && take >= 0;
      if (met) {
        direct++;
      }
      for (const i of q) {
        if (!met || i !== give && i !== take) {
          next.push(i);
        }
      }
    }
    next.sort((x, y) => x - y);
    live = next;
  }
  return direct;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<long long> range(long long n) {
    std::vector<long long> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

long long elimination(const std::vector<long long>& want, long long room, long long seed) {
    // 0 は「取る」、それ以外は「その数を積む」
    std::vector<long long> live = range((long long)want.size());
    long long s = seed;
    long long direct = 0;
    std::vector<long long> stack = {9};
    while ((long long)live.size() > 0) {
        std::vector<long long> next;
        std::vector<std::vector<long long>> slot(room);
        long long first = live[0];
        if (want[first] > 0) {
            stack.push_back(want[first]);
        } else if ((long long)stack.size() > 0) {
            long long v = stack.back();
            stack.pop_back();
        }
        for (long long k = 1; k < (long long)live.size(); k++) {
            s = s * 16807 % 2147483647;
            slot[s / 16 % room].push_back(live[k]);
        }
        for (const std::vector<long long>& q : slot) {
            long long give = -1;
            long long take = -1;
            for (long long i : q) {
                if (want[i] > 0 && give < 0) {
                    give = i;
                }
                if (want[i] == 0 && take < 0) {
                    take = i;
                }
            }
            bool met = give >= 0 && take >= 0;
            if (met) {
                direct++;
            }
            for (long long i : q) {
                if (!met || i != give && i != take) {
                    next.push_back(i);
                }
            }
        }
        std::sort(next.begin(), next.end());
        live = next;
    }
    return direct;
}
```

```rust
fn elimination(want: &[i64], room: i64, seed: i64) -> i64 {
    // 0 は「取る」、それ以外は「その数を積む」
    let mut live = (0..want.len() as i64).collect::<Vec<i64>>();
    let mut s = seed;
    let mut direct: i64 = 0;
    let mut stack = vec![9];
    while live.len() as i64 > 0 {
        let mut next: Vec<i64> = vec![];
        let mut slot: Vec<Vec<i64>> = vec![Vec::new(); room as usize];
        let first = live[0];
        if want[first as usize] > 0 {
            stack.push(want[first as usize]);
        } else if stack.len() as i64 > 0 {
            let v = stack.pop().unwrap();
        }
        for k in 1..live.len() as i64 {
            s = s * 16807 % 2147483647;
            slot[(s / 16 % room) as usize].push(live[k as usize]);
        }
        for q in &slot {
            let mut give: i64 = -1;
            let mut take: i64 = -1;
            for &i in q {
                if want[i as usize] > 0 && give < 0 {
                    give = i;
                }
                if want[i as usize] == 0 && take < 0 {
                    take = i;
                }
            }
            let met = give >= 0 && take >= 0;
            if met {
                direct += 1;
            }
            for &i in q {
                if !met || i != give && i != take {
                    next.push(i);
                }
            }
        }
        next.sort();
        live = next.clone();
    }
    direct
}
```

```csharp
static long Elimination(List<long> want, long room, long seed)
{
    // 0 は「取る」、それ以外は「その数を積む」
    List<long> live = Enumerable.Range(0, (int)want.Count).Select(i => (long)i).ToList();
    long s = seed;
    long direct = 0;
    var stack = new List<long> { 9 };
    while (live.Count > 0)
    {
        var next = new List<long>();
        List<List<long>> slot = Enumerable.Range(0, (int)room).Select(_ => new List<long>()).ToList();
        long first = live[0];
        if (want[(int)first] > 0)
        {
            stack.Add(want[(int)first]);
        }
        else if (stack.Count > 0)
        {
            long v = stack[^1];
            stack.RemoveAt(stack.Count - 1);
        }
        for (long k = 1; k < live.Count; k++)
        {
            s = s * 16807 % 2147483647;
            slot[(int)(s / 16 % room)].Add(live[(int)k]);
        }
        foreach (List<long> q in slot)
        {
            long give = -1;
            long take = -1;
            foreach (long i in q)
            {
                if (want[(int)i] > 0 && give < 0)
                {
                    give = i;
                }
                if (want[(int)i] == 0 && take < 0)
                {
                    take = i;
                }
            }
            bool met = give >= 0 && take >= 0;
            if (met)
            {
                direct++;
            }
            foreach (long i in q)
            {
                if (!met || i != give && i != take)
                {
                    next.Add(i);
                }
            }
        }
        next.Sort();
        live = next;
    }
    return direct;
}
```
