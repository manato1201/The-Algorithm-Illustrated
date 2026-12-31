---
name: NRU(最近使われていないページ)
category: スケジューリング
subcategory: キャッシュ置換ポリシー
complexity: "1 回が O(枠の数)"
summary: 「使ったか」「書いたか」の 2 つの印だけでページを 4 組に分け、いちばん要らない組から追い出す。
---

## 概要

LRU は「最後に使った時刻」を毎回書くので、機械の助けなしでは重すぎる。CPU が自動で付けてくれる 2 つの印だけを使い、ときどき「使った」の印を消せば、だいたい最近使ったかどうかが分かる。UNIX の仲間などで広く使われた、割り切った方法。

## 仕組み

1. ページを使うと「使った」、書くと「書いた」の印が付く
2. 一定の時間ごとに「使った」の印を全部消す
3. 追い出すときは「使った×2 + 書いた」の数が最も小さいものを選ぶ

## 特性・トレードオフ

- **長所**: 印が 2 つだけで済む
- **弱点**: 同じ組の中では、どれが古いか分からない

## 実装例

`nru([1,2,-3,1,4,-2,5,1,3],3,4)` の結果は `7`(図と同じ入力)。

```python
def nru(request: list[int], size: int, tick: int) -> int:
    # 負の数は「そのページに書く」
    page: list[int] = []
    used: list[int] = []
    dirty: list[int] = []
    miss = 0
    for t in range(len(request)):
        p = abs(request[t])
        write = 1 if request[t] < 0 else 0
        if t > 0 and t % tick == 0:
            for i in range(len(page)):
                used[i] = 0
        at = page.index(p) if p in page else -1
        if at < 0:
            miss += 1
            if len(page) < size:
                page.append(p)
                used.append(0)
                dirty.append(0)
                at = len(page) - 1
            else:
                at = 0
                for i in range(1, size):
                    if used[i] * 2 + dirty[i] < used[at] * 2 + dirty[at]:
                        at = i
                page[at] = p
                dirty[at] = 0
        used[at] = 1
        if write == 1:
            dirty[at] = 1
    return miss
```

```typescript
function nru(request: number[], size: number, tick: number): number {
  // 負の数は「そのページに書く」
  const page: number[] = [];
  const used: number[] = [];
  const dirty: number[] = [];
  let miss = 0;
  for (let t = 0; t < request.length; t++) {
    const p = Math.abs(request[t]);
    const write = request[t] < 0 ? 1 : 0;
    if (t > 0 && t % tick === 0) {
      for (let i = 0; i < page.length; i++) {
        used[i] = 0;
      }
    }
    let at = page.includes(p) ? page.indexOf(p) : -1;
    if (at < 0) {
      miss++;
      if (page.length < size) {
        page.push(p);
        used.push(0);
        dirty.push(0);
        at = page.length - 1;
      } else {
        at = 0;
        for (let i = 1; i < size; i++) {
          if (used[i] * 2 + dirty[i] < used[at] * 2 + dirty[at]) {
            at = i;
          }
        }
        page[at] = p;
        dirty[at] = 0;
      }
    }
    used[at] = 1;
    if (write === 1) {
      dirty[at] = 1;
    }
  }
  return miss;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

int nru(const std::vector<int>& request, int size, int tick) {
    // 負の数は「そのページに書く」
    std::vector<int> page;
    std::vector<int> used;
    std::vector<int> dirty;
    int miss = 0;
    for (int t = 0; t < (int)request.size(); t++) {
        int p = std::abs(request[t]);
        int write = request[t] < 0 ? 1 : 0;
        if (t > 0 && t % tick == 0) {
            for (int i = 0; i < (int)page.size(); i++) {
                used[i] = 0;
            }
        }
        int at = std::find(page.begin(), page.end(), p) != page.end() ? (int)(std::find(page.begin(), page.end(), p) - page.begin()) : -1;
        if (at < 0) {
            miss++;
            if ((int)page.size() < size) {
                page.push_back(p);
                used.push_back(0);
                dirty.push_back(0);
                at = (int)page.size() - 1;
            } else {
                at = 0;
                for (int i = 1; i < size; i++) {
                    if (used[i] * 2 + dirty[i] < used[at] * 2 + dirty[at]) {
                        at = i;
                    }
                }
                page[at] = p;
                dirty[at] = 0;
            }
        }
        used[at] = 1;
        if (write == 1) {
            dirty[at] = 1;
        }
    }
    return miss;
}
```

```rust
fn nru(request: &[i32], size: i32, tick: i32) -> i32 {
    // 負の数は「そのページに書く」
    let mut page: Vec<i32> = vec![];
    let mut used: Vec<i32> = vec![];
    let mut dirty: Vec<i32> = vec![];
    let mut miss: i32 = 0;
    for t in 0..request.len() as i32 {
        let p = request[t as usize].abs();
        let write = if request[t as usize] < 0 { 1 } else { 0 };
        if t > 0 && t % tick == 0 {
            for i in 0..page.len() as i32 {
                used[i as usize] = 0;
            }
        }
        let mut at = if page.contains(&p) { page.iter().position(|v| *v == p).unwrap() as i32 } else { -1 };
        if at < 0 {
            miss += 1;
            if (page.len() as i32) < size {
                page.push(p);
                used.push(0);
                dirty.push(0);
                at = page.len() as i32 - 1;
            } else {
                at = 0;
                for i in 1..size {
                    if used[i as usize] * 2 + dirty[i as usize] < used[at as usize] * 2 + dirty[at as usize] {
                        at = i;
                    }
                }
                page[at as usize] = p;
                dirty[at as usize] = 0;
            }
        }
        used[at as usize] = 1;
        if write == 1 {
            dirty[at as usize] = 1;
        }
    }
    miss
}
```

```csharp
static int Nru(List<int> request, int size, int tick)
{
    // 負の数は「そのページに書く」
    var page = new List<int>();
    var used = new List<int>();
    var dirty = new List<int>();
    int miss = 0;
    for (int t = 0; t < request.Count; t++)
    {
        int p = Math.Abs(request[t]);
        int write = request[t] < 0 ? 1 : 0;
        if (t > 0 && t % tick == 0)
        {
            for (int i = 0; i < page.Count; i++)
            {
                used[i] = 0;
            }
        }
        int at = page.Contains(p) ? page.IndexOf(p) : -1;
        if (at < 0)
        {
            miss++;
            if (page.Count < size)
            {
                page.Add(p);
                used.Add(0);
                dirty.Add(0);
                at = page.Count - 1;
            }
            else
            {
                at = 0;
                for (int i = 1; i < size; i++)
                {
                    if (used[i] * 2 + dirty[i] < used[at] * 2 + dirty[at])
                    {
                        at = i;
                    }
                }
                page[at] = p;
                dirty[at] = 0;
            }
        }
        used[at] = 1;
        if (write == 1)
        {
            dirty[at] = 1;
        }
    }
    return miss;
}
```
