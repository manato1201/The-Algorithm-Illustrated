---
name: TinyLFU の入場審査
category: スケジューリング
subcategory: キャッシュ置換ポリシー
complexity: "1 回が O(1)"
summary: 新しく来た物と追い出される物の「最近の人気」を比べ、勝った方だけをキャッシュに置く。
---

## 概要

キャッシュの多くは「何を追い出すか」だけを考え、新しく来た物は無条件に入れてしまう。2017 年ごろのアインジガーたちは「入れる価値があるか」を先に調べることにした。人気は小さな表でおおまかに数え、ときどき半分にして、昔の人気を忘れさせる。

## 仕組み

1. すべての要求を、小さな数え表に足す
2. 満員のとき、新しい物と、追い出す候補の回数を比べる
3. 新しい物が多いときだけ入れ替える。一定の回数ごとに、全部の数を半分にする

## 特性・トレードオフ

- **長所**: 少ないメモリで、当たる割合がとても高い
- **注意**: 急に人気の出た物が入りにくいので、小さな LRU を前に置く

## 実装例

`tinyLfu([1,1,2,2,1,3,4,2,5,3,3,3],2,10)` の結果は `4`(図と同じ入力)。

```python
def tiny_lfu(request: list[int], size: int, reset: int) -> int:
    count = [0] * 8
    box: list[int] = []
    hit = 0
    for t in range(len(request)):
        p = request[t]
        count[p] += 1
        if t > 0 and t % reset == 0:
            for i in range(8):
                count[i] = count[i] // 2
        if p in box:
            hit += 1
            i = box.index(p)
            box.pop(i)
            box.append(p)
        elif len(box) < size:
            box.append(p)
        else:
            old = box[0]
            win = count[p] > count[old]
            if win:
                box.pop(0)
                box.append(p)
    return hit
```

```typescript
function tinyLfu(request: number[], size: number, reset: number): number {
  const count = Array<number>(8).fill(0);
  const box: number[] = [];
  let hit = 0;
  for (let t = 0; t < request.length; t++) {
    const p = request[t];
    count[p]++;
    if (t > 0 && t % reset === 0) {
      for (let i = 0; i < 8; i++) {
        count[i] = Math.floor(count[i] / 2);
      }
    }
    if (box.includes(p)) {
      hit++;
      const i = box.indexOf(p);
      box.splice(i, 1);
      box.push(p);
    } else if (box.length < size) {
      box.push(p);
    } else {
      const old = box[0];
      const win = count[p] > count[old];
      if (win) {
        box.shift()!;
        box.push(p);
      }
    }
  }
  return hit;
}
```

```cpp
#include <algorithm>
#include <vector>

int tinyLfu(const std::vector<int>& request, int size, int reset) {
    std::vector<int> count(8, 0);
    std::vector<int> box;
    int hit = 0;
    for (int t = 0; t < (int)request.size(); t++) {
        int p = request[t];
        count[p]++;
        if (t > 0 && t % reset == 0) {
            for (int i = 0; i < 8; i++) {
                count[i] = count[i] / 2;
            }
        }
        if (std::find(box.begin(), box.end(), p) != box.end()) {
            hit++;
            int i = (int)(std::find(box.begin(), box.end(), p) - box.begin());
            box.erase(box.begin() + i);
            box.push_back(p);
        } else if ((int)box.size() < size) {
            box.push_back(p);
        } else {
            int old = box[0];
            bool win = count[p] > count[old];
            if (win) {
                box.erase(box.begin());
                box.push_back(p);
            }
        }
    }
    return hit;
}
```

```rust
fn tiny_lfu(request: &[i32], size: i32, reset: i32) -> i32 {
    let mut count = vec![0; 8];
    let mut box_: Vec<i32> = vec![];
    let mut hit: i32 = 0;
    for t in 0..request.len() as i32 {
        let p = request[t as usize];
        count[p as usize] += 1;
        if t > 0 && t % reset == 0 {
            for i in 0..8 {
                count[i as usize] = count[i as usize] / 2;
            }
        }
        if box_.contains(&p) {
            hit += 1;
            let mut i = box_.iter().position(|v| *v == p).unwrap() as i32;
            box_.remove(i as usize);
            box_.push(p);
        } else if (box_.len() as i32) < size {
            box_.push(p);
        } else {
            let old = box_[0];
            let win = count[p as usize] > count[old as usize];
            if win {
                box_.remove(0);
                box_.push(p);
            }
        }
    }
    hit
}
```

```csharp
static int TinyLfu(List<int> request, int size, int reset)
{
    List<int> count = Enumerable.Repeat(0, 8).ToList();
    var box = new List<int>();
    int hit = 0;
    for (int t = 0; t < request.Count; t++)
    {
        int p = request[t];
        count[p]++;
        if (t > 0 && t % reset == 0)
        {
            for (int i = 0; i < 8; i++)
            {
                count[i] = count[i] / 2;
            }
        }
        if (box.Contains(p))
        {
            hit++;
            int i = box.IndexOf(p);
            box.RemoveAt((int)(i));
            box.Add(p);
        }
        else if (box.Count < size)
        {
            box.Add(p);
        }
        else
        {
            int old = box[0];
            bool win = count[p] > count[old];
            if (win)
            {
                box.RemoveAt(0);
                box.Add(p);
            }
        }
    }
    return hit;
}
```
