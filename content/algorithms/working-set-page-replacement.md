---
name: ワーキングセット法
category: スケジューリング
subcategory: キャッシュ置換ポリシー
complexity: "1 回が O(1)"
summary: 最近の決まった時間に使ったページだけを残し、必要な枠の数そのものを増やし減らしする。
---

## 概要

たくさんのプログラムを同時に動かしすぎると、どれも必要なページが足りず、入れ替えばかりで何も進まなくなる(スラッシング)。1968 年にデニングは「今まとまって使っているページの集まり」を測り、それが入りきる数だけ動かせばよいと示した。

## 仕組み

1. 直前の τ 回に使ったページの集まりを求める(ワーキングセット)
2. 集まりから外れたページは手放す
3. 全部のプログラムの合計がメモリを超えたら、1 つを休ませる

## 特性・トレードオフ

- **τ の決め方**: 短いと足りず、長いと要らないページまで残る
- **考えの元**: プログラムは、しばらく同じ場所ばかり使う(局所性)

## 実装例

`workingSet([1,2,1,3,2,1,5,6,5,6,6,5,6,2],4)` の結果は `[1,2,2,3,3,3,4,4,3,2,2,2,2,3]`(図と同じ入力)。

```python
def working_set(request: list[int], tau: int) -> list[int]:
    last = [-100] * 10
    out: list[int] = []
    have: list[int] = []
    for t in range(len(request)):
        last[request[t]] = t
        if not request[t] in have:
            have.append(request[t])
        keep: list[int] = []
        for p in have:
            if t - last[p] < tau:
                keep.append(p)
        have = keep
        out.append(len(have))
    return out
```

```typescript
function workingSet(request: number[], tau: number): number[] {
  const last = Array<number>(10).fill(-100);
  const out: number[] = [];
  let have: number[] = [];
  for (let t = 0; t < request.length; t++) {
    last[request[t]] = t;
    if (!have.includes(request[t])) {
      have.push(request[t]);
    }
    const keep: number[] = [];
    for (const p of have) {
      if (t - last[p] < tau) {
        keep.push(p);
      }
    }
    have = keep;
    out.push(have.length);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> workingSet(const std::vector<int>& request, int tau) {
    std::vector<int> last(10, -100);
    std::vector<int> out;
    std::vector<int> have;
    for (int t = 0; t < (int)request.size(); t++) {
        last[request[t]] = t;
        if (!(std::find(have.begin(), have.end(), request[t]) != have.end())) {
            have.push_back(request[t]);
        }
        std::vector<int> keep;
        for (int p : have) {
            if (t - last[p] < tau) {
                keep.push_back(p);
            }
        }
        have = keep;
        out.push_back((int)have.size());
    }
    return out;
}
```

```rust
fn working_set(request: &[i32], tau: i32) -> Vec<i32> {
    let mut last = vec![-100; 10];
    let mut out: Vec<i32> = vec![];
    let mut have: Vec<i32> = vec![];
    for t in 0..request.len() as i32 {
        last[request[t as usize] as usize] = t;
        if !have.contains(&request[t as usize]) {
            have.push(request[t as usize]);
        }
        let mut keep: Vec<i32> = vec![];
        for &p in &have {
            if t - last[p as usize] < tau {
                keep.push(p);
            }
        }
        have = keep.clone();
        out.push(have.len() as i32);
    }
    out
}
```

```csharp
static List<int> WorkingSet(List<int> request, int tau)
{
    List<int> last = Enumerable.Repeat(-100, 10).ToList();
    var @out = new List<int>();
    var have = new List<int>();
    for (int t = 0; t < request.Count; t++)
    {
        last[request[t]] = t;
        if (!have.Contains(request[t]))
        {
            have.Add(request[t]);
        }
        var keep = new List<int>();
        foreach (int p in have)
        {
            if (t - last[p] < tau)
            {
                keep.Add(p);
            }
        }
        have = keep;
        @out.Add(have.Count);
    }
    return @out;
}
```
