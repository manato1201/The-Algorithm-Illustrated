---
name: マスターマインドの候補の絞りこみ
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: "1 手が O(候補の数)"
summary: 返ってきた「当たりの数」と矛盾する候補を全部消し、残った中から次の問いを選ぶ。
---

## 概要

4 つの色の並びを当てる遊びで、1977 年、クヌースは「どの返事が来ても、残る候補の最大が最も小さい問い」を選べば、必ず 5 回以内に当てられることを示した。もっと単純に、いままでの返事と矛盾しない候補を順に聞くだけでも、平均 6 回ほどで当たる。

## 仕組み

1. 全部の並びを候補にする
2. 候補から 1 つ選んで聞き、当たりの数を教えてもらう
3. その候補が答えだったとしたら同じ返事になるか、を全候補で確かめ、違うものを消す

## 特性・トレードオフ

- **返事の形**: 場所も合う数と、数字だけ合う数
- **考え方**: 情報の多い問いほど、候補が大きく減る

## 実装例

`mastermind([2,0,3],4)` の結果は `[2,0,3]`(図と同じ入力)。

```python
def reply(a: list[int], b: list[int]) -> int:
    hit = 0
    near = 0
    for i in range(len(a)):
        if a[i] == b[i]:
            hit += 1
        elif a[i] in b:
            near += 1
    return hit * 10 + near


def mastermind(secret: list[int], digits: int) -> list[int]:
    cand: list[list[int]] = []
    for a in range(digits):
        for b in range(digits):
            for c in range(digits):
                if a != b and b != c and a != c:
                    cand.append([a, b, c])
    while True:
        ask = cand[0]
        r = reply(ask, secret)
        if r == len(secret) * 10:
            return ask
        next_: list[list[int]] = []
        for c in cand:
            if reply(ask, c) == r:
                next_.append(c)
        cand = next_
```

```typescript
function reply(a: number[], b: number[]): number {
  let hit = 0;
  let near = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) {
      hit++;
    } else if (b.includes(a[i])) {
      near++;
    }
  }
  return hit * 10 + near;
}

function mastermind(secret: number[], digits: number): number[] {
  let cand: number[][] = [];
  for (let a = 0; a < digits; a++) {
    for (let b = 0; b < digits; b++) {
      for (let c = 0; c < digits; c++) {
        if (a !== b && b !== c && a !== c) {
          cand.push([a, b, c]);
        }
      }
    }
  }
  while (true) {
    const ask = cand[0];
    const r = reply(ask, secret);
    if (r === secret.length * 10) {
      return ask;
    }
    const next: number[][] = [];
    for (const c of cand) {
      if (reply(ask, c) === r) {
        next.push(c);
      }
    }
    cand = next;
  }
}
```

```cpp
#include <algorithm>
#include <vector>

int reply(const std::vector<int>& a, const std::vector<int>& b) {
    int hit = 0;
    int near_ = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        if (a[i] == b[i]) {
            hit++;
        } else if (std::find(b.begin(), b.end(), a[i]) != b.end()) {
            near_++;
        }
    }
    return hit * 10 + near_;
}

std::vector<int> mastermind(const std::vector<int>& secret, int digits) {
    std::vector<std::vector<int>> cand;
    for (int a = 0; a < digits; a++) {
        for (int b = 0; b < digits; b++) {
            for (int c = 0; c < digits; c++) {
                if (a != b && b != c && a != c) {
                    cand.push_back(std::vector<int>{a, b, c});
                }
            }
        }
    }
    while (true) {
        std::vector<int> ask = cand[0];
        int r = reply(ask, secret);
        if (r == (int)secret.size() * 10) {
            return ask;
        }
        std::vector<std::vector<int>> next;
        for (const std::vector<int>& c : cand) {
            if (reply(ask, c) == r) {
                next.push_back(c);
            }
        }
        cand = next;
    }
}
```

```rust
fn reply(a: &[i32], b: &[i32]) -> i32 {
    let mut hit: i32 = 0;
    let mut near: i32 = 0;
    for i in 0..a.len() as i32 {
        if a[i as usize] == b[i as usize] {
            hit += 1;
        } else if b.contains(&a[i as usize]) {
            near += 1;
        }
    }
    hit * 10 + near
}

fn mastermind(secret: &[i32], digits: i32) -> Vec<i32> {
    let mut cand: Vec<Vec<i32>> = vec![];
    for a in 0..digits {
        for b in 0..digits {
            for c in 0..digits {
                if a != b && b != c && a != c {
                    cand.push(vec![a, b, c]);
                }
            }
        }
    }
    loop {
        let ask = cand[0].clone();
        let r = reply(&ask, secret);
        if r == secret.len() as i32 * 10 {
            return ask;
        }
        let mut next: Vec<Vec<i32>> = vec![];
        for c in &cand {
            if reply(&ask, c) == r {
                next.push(c.clone());
            }
        }
        cand = next.clone();
    }
}
```

```csharp
static int Reply(List<int> a, List<int> b)
{
    int hit = 0;
    int near = 0;
    for (int i = 0; i < a.Count; i++)
    {
        if (a[i] == b[i])
        {
            hit++;
        }
        else if (b.Contains(a[i]))
        {
            near++;
        }
    }
    return hit * 10 + near;
}

static List<int> Mastermind(List<int> secret, int digits)
{
    var cand = new List<List<int>>();
    for (int a = 0; a < digits; a++)
    {
        for (int b = 0; b < digits; b++)
        {
            for (int c = 0; c < digits; c++)
            {
                if (a != b && b != c && a != c)
                {
                    cand.Add(new List<int> { a, b, c });
                }
            }
        }
    }
    while (true)
    {
        List<int> ask = cand[0];
        int r = Reply(ask, secret);
        if (r == secret.Count * 10)
        {
            return ask;
        }
        var next = new List<List<int>>();
        foreach (List<int> c in cand)
        {
            if (Reply(ask, c) == r)
            {
                next.Add(c);
            }
        }
        cand = next;
    }
}
```
