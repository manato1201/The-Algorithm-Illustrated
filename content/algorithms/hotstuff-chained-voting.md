---
name: ホットスタッフ(つなげて決める合意)
category: 分散システム
subcategory: 合意形成
complexity: "1 段の知らせは O(台数)"
summary: まとめ役が集めた賛成の束を次の提案に付け、3 段続けてつながったら、いちばん古い提案を確定する。
---

## 概要

ビザンチンに強い昔の合意は、全員が全員へ知らせるので、台数が増えると急に重くなる。2019 年、インらは、賛成をまとめ役に集めて 1 つの証明にし、全部の段を同じ形にそろえた。前の段の証明を次の提案に乗せるので、流れ作業のように毎段 1 つずつ決まっていく。

## 仕組み

1. まとめ役が、前の証明を付けて新しい提案を出す
2. 全体の 2/3 を超える賛成が集まると、証明になる
3. 証明付きが 3 つ続いたら、その先頭を確定する
4. まとめ役は、段ごとに交代する

## 特性・トレードオフ

- **長所**: 知らせの数が台数に比例するだけ
- **賛成が足りない段**: つながりが切れ、確定が先に延びる

## 実装例

`hotstuff(4,[4,3,4,2,3,4,3,4])` の結果は `[0,1,2,4,5]`(図と同じ入力)。

```python
def hotstuff(n: int, votes: list[int]) -> list[int]:
    need = 2 * n // 3 + 1
    good: list[int] = []
    out: list[int] = []
    run = 0
    for v in range(len(votes)):
        ok = votes[v] >= need
        if ok:
            good.append(v)
            run += 1
        else:
            run = 0
        if run >= 3:
            # 3 つ続いた先頭より前の、証明付きの提案をまとめて確定する
            for g in good:
                if g <= v - 2 and not g in out:
                    out.append(g)
    return out
```

```typescript
function hotstuff(n: number, votes: number[]): number[] {
  const need = Math.floor(2 * n / 3) + 1;
  const good: number[] = [];
  const out: number[] = [];
  let run = 0;
  for (let v = 0; v < votes.length; v++) {
    const ok = votes[v] >= need;
    if (ok) {
      good.push(v);
      run++;
    } else {
      run = 0;
    }
    if (run >= 3) {
      // 3 つ続いた先頭より前の、証明付きの提案をまとめて確定する
      for (const g of good) {
        if (g <= v - 2 && !out.includes(g)) {
          out.push(g);
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> hotstuff(int n, const std::vector<int>& votes) {
    int need = 2 * n / 3 + 1;
    std::vector<int> good;
    std::vector<int> out;
    int run = 0;
    for (int v = 0; v < (int)votes.size(); v++) {
        bool ok = votes[v] >= need;
        if (ok) {
            good.push_back(v);
            run++;
        } else {
            run = 0;
        }
        if (run >= 3) {
            // 3 つ続いた先頭より前の、証明付きの提案をまとめて確定する
            for (int g : good) {
                if (g <= v - 2 && !(std::find(out.begin(), out.end(), g) != out.end())) {
                    out.push_back(g);
                }
            }
        }
    }
    return out;
}
```

```rust
fn hotstuff(n: i32, votes: &[i32]) -> Vec<i32> {
    let need = 2 * n / 3 + 1;
    let mut good: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    let mut run: i32 = 0;
    for v in 0..votes.len() as i32 {
        let ok = votes[v as usize] >= need;
        if ok {
            good.push(v);
            run += 1;
        } else {
            run = 0;
        }
        if run >= 3 {
            // 3 つ続いた先頭より前の、証明付きの提案をまとめて確定する
            for &g in &good {
                if g <= v - 2 && !out.contains(&g) {
                    out.push(g);
                }
            }
        }
    }
    out
}
```

```csharp
static List<int> Hotstuff(int n, List<int> votes)
{
    int need = 2 * n / 3 + 1;
    var good = new List<int>();
    var @out = new List<int>();
    int run = 0;
    for (int v = 0; v < votes.Count; v++)
    {
        bool ok = votes[v] >= need;
        if (ok)
        {
            good.Add(v);
            run++;
        }
        else
        {
            run = 0;
        }
        if (run >= 3)
        {
            // 3 つ続いた先頭より前の、証明付きの提案をまとめて確定する
            foreach (int g in good)
            {
                if (g <= v - 2 && !@out.Contains(g))
                {
                    @out.Add(g);
                }
            }
        }
    }
    return @out;
}
```
