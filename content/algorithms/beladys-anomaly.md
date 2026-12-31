---
name: ベラディの異常
category: スケジューリング
subcategory: キャッシュ置換ポリシー
complexity: O(要求 × 枠)
summary: 先に入れた順に追い出す FIFO では、メモリを増やしたのに読みこみの回数が増えることがある。
---

## 概要

メモリを増やせば遅くなるはずがない、と誰もが思っていた。1969 年、ベラディたちは、FIFO では枠を 3 から 4 に増やすと読みこみが 9 回から 10 回に増える並びを見つけた。LRU や最適な方法では決して起こらず、「よい方法」の条件を考えるきっかけになった。

## 仕組み

1. 同じ要求の並びを、枠 3 つと枠 4 つで試す
2. どちらも、いちばん先に入った物を追い出す
3. 読みこんだ回数を比べる

## 特性・トレードオフ

- **起こらない方法**: 枠を増やしたとき、中身が必ず前の中身を含むもの
- **例**: LRU、最適な置き換え

## 実装例

`belady([1,2,3,4,1,2,5,1,2,3,4,5])` の結果は `[9,10]`(図と同じ入力)。

```python
def belady(request: list[int]) -> list[int]:
    out: list[int] = []
    for size in [3, 4]:
        q: list[int] = []
        miss = 0
        for t in range(len(request)):
            hit = request[t] in q
            if not hit:
                miss += 1
                q.append(request[t])
                if len(q) > size:
                    q.pop(0)
        out.append(miss)
    return out
```

```typescript
function belady(request: number[]): number[] {
  const out: number[] = [];
  for (const size of [3, 4]) {
    const q: number[] = [];
    let miss = 0;
    for (let t = 0; t < request.length; t++) {
      const hit = q.includes(request[t]);
      if (!hit) {
        miss++;
        q.push(request[t]);
        if (q.length > size) {
          q.shift()!;
        }
      }
    }
    out.push(miss);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> belady(const std::vector<int>& request) {
    std::vector<int> out;
    for (int size : std::vector<int>{3, 4}) {
        std::vector<int> q;
        int miss = 0;
        for (int t = 0; t < (int)request.size(); t++) {
            bool hit = std::find(q.begin(), q.end(), request[t]) != q.end();
            if (!hit) {
                miss++;
                q.push_back(request[t]);
                if ((int)q.size() > size) {
                    q.erase(q.begin());
                }
            }
        }
        out.push_back(miss);
    }
    return out;
}
```

```rust
fn belady(request: &[i32]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for size in vec![3, 4] {
        let mut q: Vec<i32> = vec![];
        let mut miss: i32 = 0;
        for t in 0..request.len() as i32 {
            let hit = q.contains(&request[t as usize]);
            if !hit {
                miss += 1;
                q.push(request[t as usize]);
                if q.len() as i32 > size {
                    q.remove(0);
                }
            }
        }
        out.push(miss);
    }
    out
}
```

```csharp
static List<int> Belady(List<int> request)
{
    var @out = new List<int>();
    foreach (int size in new List<int> { 3, 4 }) {
        var q = new List<int>();
        int miss = 0;
        for (int t = 0; t < request.Count; t++)
        {
            bool hit = q.Contains(request[t]);
            if (!hit)
            {
                miss++;
                q.Add(request[t]);
                if (q.Count > size)
                {
                    q.RemoveAt(0);
                }
            }
        }
        @out.Add(miss);
    }
    return @out;
}
```
