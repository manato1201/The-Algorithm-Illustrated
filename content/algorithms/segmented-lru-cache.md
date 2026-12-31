---
name: 分割 LRU
category: スケジューリング
subcategory: キャッシュ置換ポリシー
complexity: "1 回が O(枠の数)"
summary: 初めて来たものは「お試し」、2 度目に使われたら「お気に入り」に移し、1 回きりの物に大事な物を追い出させない。
---

## 概要

ふつうの LRU は、大きなファイルを 1 回読んだだけで、よく使う物が全部追い出される。1994 年ごろ、ディスクの記録を調べた研究者たちは「2 回使われたか」で部屋を分けることを考えた。1 回きりの物は、お試しの部屋の中だけで入れ替わる。

## 仕組み

1. ない物は、お試しの部屋の先頭に入れる
2. お試しの部屋でまた使われたら、お気に入りの部屋へ移す
3. お気に入りがあふれたら、いちばん古い物をお試しへ戻す

## 特性・トレードオフ

- **長所**: 一度きりの大量の読みこみに強い
- **子孫**: 2Q、ARC、W-TinyLFU の中の部品

## 実装例

`slru([1,2,1,2,3,4,5,6,1,2],2,2)` の結果は `[0,0,1,1,0,0,0,0,1,1]`(図と同じ入力)。

```python
def slru(request: list[int], trial: int, keep: int) -> list[int]:
    a: list[int] = []
    b: list[int] = []
    out: list[int] = []
    for p in request:
        if p in b:
            i = b.index(p)
            b.pop(i)
            b.append(p)
            out.append(1)
        elif p in a:
            i = a.index(p)
            a.pop(i)
            b.append(p)
            out.append(1)
            if len(b) > keep:
                old = b.pop(0)
                a.append(old)
        else:
            out.append(0)
            a.append(p)
        if len(a) > trial:
            old = a.pop(0)
    return out
```

```typescript
function slru(request: number[], trial: number, keep: number): number[] {
  const a: number[] = [];
  const b: number[] = [];
  const out: number[] = [];
  for (const p of request) {
    if (b.includes(p)) {
      const i = b.indexOf(p);
      b.splice(i, 1);
      b.push(p);
      out.push(1);
    } else if (a.includes(p)) {
      const i = a.indexOf(p);
      a.splice(i, 1);
      b.push(p);
      out.push(1);
      if (b.length > keep) {
        const old = b.shift()!;
        a.push(old);
      }
    } else {
      out.push(0);
      a.push(p);
    }
    if (a.length > trial) {
      const old = a.shift()!;
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> slru(const std::vector<int>& request, int trial, int keep) {
    std::vector<int> a;
    std::vector<int> b;
    std::vector<int> out;
    for (int p : request) {
        if (std::find(b.begin(), b.end(), p) != b.end()) {
            int i = (int)(std::find(b.begin(), b.end(), p) - b.begin());
            b.erase(b.begin() + i);
            b.push_back(p);
            out.push_back(1);
        } else if (std::find(a.begin(), a.end(), p) != a.end()) {
            int i = (int)(std::find(a.begin(), a.end(), p) - a.begin());
            a.erase(a.begin() + i);
            b.push_back(p);
            out.push_back(1);
            if ((int)b.size() > keep) {
                int old = b.front();
                b.erase(b.begin());
                a.push_back(old);
            }
        } else {
            out.push_back(0);
            a.push_back(p);
        }
        if ((int)a.size() > trial) {
            int old = a.front();
            a.erase(a.begin());
        }
    }
    return out;
}
```

```rust
fn slru(request: &[i32], trial: i32, keep: i32) -> Vec<i32> {
    let mut a: Vec<i32> = vec![];
    let mut b: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    for &p in request {
        if b.contains(&p) {
            let i = b.iter().position(|v| *v == p).unwrap() as i32;
            b.remove(i as usize);
            b.push(p);
            out.push(1);
        } else if a.contains(&p) {
            let i = a.iter().position(|v| *v == p).unwrap() as i32;
            a.remove(i as usize);
            b.push(p);
            out.push(1);
            if b.len() as i32 > keep {
                let old = b.remove(0);
                a.push(old);
            }
        } else {
            out.push(0);
            a.push(p);
        }
        if a.len() as i32 > trial {
            let old = a.remove(0);
        }
    }
    out
}
```

```csharp
static List<int> Slru(List<int> request, int trial, int keep)
{
    var a = new List<int>();
    var b = new List<int>();
    var @out = new List<int>();
    foreach (int p in request)
    {
        if (b.Contains(p))
        {
            int i = b.IndexOf(p);
            b.RemoveAt((int)(i));
            b.Add(p);
            @out.Add(1);
        }
        else if (a.Contains(p))
        {
            int i = a.IndexOf(p);
            a.RemoveAt((int)(i));
            b.Add(p);
            @out.Add(1);
            if (b.Count > keep)
            {
                int old = b[0];
                b.RemoveAt(0);
                a.Add(old);
            }
        }
        else
        {
            @out.Add(0);
            a.Add(p);
        }
        if (a.Count > trial)
        {
            int old = a[0];
            a.RemoveAt(0);
        }
    }
    return @out;
}
```
