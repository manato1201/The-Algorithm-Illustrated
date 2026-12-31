---
name: SIEVE
category: スケジューリング
subcategory: キャッシュ置換ポリシー
complexity: "1 回がならして O(1)"
summary: 当たっても並べ替えず印だけを付け、古い方から動く針が、印のない物を追い出す。
---

## 概要

LRU は当たるたびに並びを直すので、何十もの CPU が同時に使うと順番待ちになる。2024 年に発表された SIEVE は、当たったら印を付けるだけ。追い出しの針が印を消しながら進むことで、新しくて人気のない物を素早く捨て、LRU より良い成績を出した。

## 仕組み

1. 当たったら、その物に印を付ける(場所は変えない)
2. 新しい物は、並びの先頭に入れる
3. 追い出すときは、針を古い方から新しい方へ進め、印があれば消し、なければ追い出す

## 特性・トレードオフ

- **クロック法との違い**: 新しい物を針の場所でなく、必ず先頭に入れる
- **長所**: 短いプログラムで書け、並列にも強い

## 実装例

`sieve([1,2,3,1,4,5,1,3,6,1],3)` の結果は `3`(図と同じ入力)。

```python
def sieve(request: list[int], size: int) -> int:
    q: list[int] = []
    mark: list[int] = []
    hand = 0
    hit = 0
    for t in range(len(request)):
        p = request[t]
        if p in q:
            hit += 1
            i = q.index(p)
            mark[i] = 1
            continue
        if len(q) == size:
            if hand >= len(q):
                hand = 0
            while mark[hand] == 1:
                mark[hand] = 0
                hand = (hand + 1) % size
            q.pop(hand)
            mark.pop(hand)
        q.append(p)
        mark.append(0)
    return hit
```

```typescript
function sieve(request: number[], size: number): number {
  const q: number[] = [];
  const mark: number[] = [];
  let hand = 0;
  let hit = 0;
  for (let t = 0; t < request.length; t++) {
    const p = request[t];
    if (q.includes(p)) {
      hit++;
      const i = q.indexOf(p);
      mark[i] = 1;
      continue;
    }
    if (q.length === size) {
      if (hand >= q.length) {
        hand = 0;
      }
      while (mark[hand] === 1) {
        mark[hand] = 0;
        hand = (hand + 1) % size;
      }
      q.splice(hand, 1);
      mark.splice(hand, 1);
    }
    q.push(p);
    mark.push(0);
  }
  return hit;
}
```

```cpp
#include <algorithm>
#include <vector>

int sieve(const std::vector<int>& request, int size) {
    std::vector<int> q;
    std::vector<int> mark;
    int hand = 0;
    int hit = 0;
    for (int t = 0; t < (int)request.size(); t++) {
        int p = request[t];
        if (std::find(q.begin(), q.end(), p) != q.end()) {
            hit++;
            int i = (int)(std::find(q.begin(), q.end(), p) - q.begin());
            mark[i] = 1;
            continue;
        }
        if ((int)q.size() == size) {
            if (hand >= (int)q.size()) {
                hand = 0;
            }
            while (mark[hand] == 1) {
                mark[hand] = 0;
                hand = (hand + 1) % size;
            }
            q.erase(q.begin() + hand);
            mark.erase(mark.begin() + hand);
        }
        q.push_back(p);
        mark.push_back(0);
    }
    return hit;
}
```

```rust
fn sieve(request: &[i32], size: i32) -> i32 {
    let mut q: Vec<i32> = vec![];
    let mut mark: Vec<i32> = vec![];
    let mut hand: i32 = 0;
    let mut hit: i32 = 0;
    for t in 0..request.len() as i32 {
        let p = request[t as usize];
        if q.contains(&p) {
            hit += 1;
            let i = q.iter().position(|v| *v == p).unwrap() as i32;
            mark[i as usize] = 1;
            continue;
        }
        if q.len() as i32 == size {
            if hand >= q.len() as i32 {
                hand = 0;
            }
            while mark[hand as usize] == 1 {
                mark[hand as usize] = 0;
                hand = (hand + 1) % size;
            }
            q.remove(hand as usize);
            mark.remove(hand as usize);
        }
        q.push(p);
        mark.push(0);
    }
    hit
}
```

```csharp
static int Sieve(List<int> request, int size)
{
    var q = new List<int>();
    var mark = new List<int>();
    int hand = 0;
    int hit = 0;
    for (int t = 0; t < request.Count; t++)
    {
        int p = request[t];
        if (q.Contains(p))
        {
            hit++;
            int i = q.IndexOf(p);
            mark[i] = 1;
            continue;
        }
        if (q.Count == size)
        {
            if (hand >= q.Count)
            {
                hand = 0;
            }
            while (mark[hand] == 1)
            {
                mark[hand] = 0;
                hand = (hand + 1) % size;
            }
            q.RemoveAt((int)(hand));
            mark.RemoveAt((int)(hand));
        }
        q.Add(p);
        mark.Add(0);
    }
    return hit;
}
```
