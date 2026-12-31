---
name: ブライスのパラドックス
category: ゲーム
subcategory: 数理ゲーム理論
complexity: "1 回が O(人数 × 道の数)"
summary: 全員が自分に最も早い道を選ぶと、近道を 1 本増やしたせいで、全員が遅くなることがある。
---

## 概要

1968 年、ブライスは、道を増やすと渋滞がひどくなる例を示した。実際に、ソウルやニューヨークで道を閉じたら流れがよくなったことがある。だれも悪いことをしていないのに全体が損をする、という身近な例で、電気の回路やばねでも同じことが起こる。

## 仕組み

1. 全員が、いまの混み具合で最も早い道へ 1 人ずつ移る
2. だれも移りたくなくなるまでくり返す
3. 近道を足して、同じことをする

## 特性・トレードオフ

- **結果**: 近道がなければ 65 分で済むのに、あると全員が近道へ集まって 80 分になる
- **考え方**: みんなの得と、自分の得は一致しない

## 実装例

`braess(40)` の結果は `[65,80]`(図と同じ入力)。

```python
def settle(people: int, shortcut: bool) -> int:
    # 道 0: 上(混む → 45 分)、道 1: 下(45 分 → 混む)、道 2: 混む → 近道 → 混む
    on = [people, 0, 0]
    moved = True
    cost = 0
    while moved:
        moved = False
        for k in range(3):
            if on[k] == 0:
                continue
            best = k
            low = 10**9
            now = 0
            for j in range(3 if shortcut else 2):
                # j へ移ったあとの混み具合で、かかる時間を考える
                to = on[:]
                to[k] -= 1
                to[j] += 1
                a = to[0] + to[2]
                b = to[1] + to[2]
                t = a + 45 if j == 0 else 45 + b if j == 1 else a + b
                if j == k:
                    now = t
                if t < low:
                    low = t
                    best = j
            cost = now
            if low < now:
                on[k] -= 1
                on[best] += 1
                moved = True
    return cost


def braess(people: int) -> list[int]:
    a = settle(people, False)
    b = settle(people, True)
    return [a, b]
```

```typescript
function settle(people: number, shortcut: boolean): number {
  // 道 0: 上(混む → 45 分)、道 1: 下(45 分 → 混む)、道 2: 混む → 近道 → 混む
  const on = [people, 0, 0];
  let moved = true;
  let cost = 0;
  while (moved) {
    moved = false;
    for (let k = 0; k < 3; k++) {
      if (on[k] === 0) {
        continue;
      }
      let best = k;
      let low = 1e9;
      let now = 0;
      for (let j = 0; j < (shortcut ? 3 : 2); j++) {
        // j へ移ったあとの混み具合で、かかる時間を考える
        const to = [...on];
        to[k]--;
        to[j]++;
        const a = to[0] + to[2];
        const b = to[1] + to[2];
        const t = j === 0 ? a + 45 : j === 1 ? 45 + b : a + b;
        if (j === k) {
          now = t;
        }
        if (t < low) {
          low = t;
          best = j;
        }
      }
      cost = now;
      if (low < now) {
        on[k]--;
        on[best]++;
        moved = true;
      }
    }
  }
  return cost;
}

function braess(people: number): number[] {
  const a = settle(people, false);
  const b = settle(people, true);
  return [a, b];
}
```

```cpp
#include <vector>

int settle(int people, bool shortcut) {
    // 道 0: 上(混む → 45 分)、道 1: 下(45 分 → 混む)、道 2: 混む → 近道 → 混む
    std::vector<int> on = {people, 0, 0};
    bool moved = true;
    int cost = 0;
    while (moved) {
        moved = false;
        for (int k = 0; k < 3; k++) {
            if (on[k] == 0) {
                continue;
            }
            int best = k;
            int low = 1000000000;
            int now = 0;
            for (int j = 0; j < (shortcut ? 3 : 2); j++) {
                // j へ移ったあとの混み具合で、かかる時間を考える
                std::vector<int> to = on;
                to[k]--;
                to[j]++;
                int a = to[0] + to[2];
                int b = to[1] + to[2];
                int t = j == 0 ? a + 45 : j == 1 ? 45 + b : a + b;
                if (j == k) {
                    now = t;
                }
                if (t < low) {
                    low = t;
                    best = j;
                }
            }
            cost = now;
            if (low < now) {
                on[k]--;
                on[best]++;
                moved = true;
            }
        }
    }
    return cost;
}

std::vector<int> braess(int people) {
    int a = settle(people, false);
    int b = settle(people, true);
    return std::vector<int>{a, b};
}
```

```rust
fn settle(people: i32, shortcut: bool) -> i32 {
    // 道 0: 上(混む → 45 分)、道 1: 下(45 分 → 混む)、道 2: 混む → 近道 → 混む
    let mut on = vec![people, 0, 0];
    let mut moved = true;
    let mut cost: i32 = 0;
    while moved {
        moved = false;
        for k in 0..3 {
            if on[k as usize] == 0 {
                continue;
            }
            let mut best = k;
            let mut low = 1_000_000_000;
            let mut now: i32 = 0;
            for j in 0..(if shortcut { 3 } else { 2 }) {
                // j へ移ったあとの混み具合で、かかる時間を考える
                let mut to = on.clone();
                to[k as usize] -= 1;
                to[j as usize] += 1;
                let a = to[0] + to[2];
                let b = to[1] + to[2];
                let t = if j == 0 { a + 45 } else { if j == 1 { 45 + b } else { a + b } };
                if j == k {
                    now = t;
                }
                if t < low {
                    low = t;
                    best = j;
                }
            }
            cost = now;
            if low < now {
                on[k as usize] -= 1;
                on[best as usize] += 1;
                moved = true;
            }
        }
    }
    cost
}

fn braess(people: i32) -> Vec<i32> {
    let a = settle(people, false);
    let b = settle(people, true);
    vec![a, b]
}
```

```csharp
static int Settle(int people, bool shortcut)
{
    // 道 0: 上(混む → 45 分)、道 1: 下(45 分 → 混む)、道 2: 混む → 近道 → 混む
    var on = new List<int> { people, 0, 0 };
    bool moved = true;
    int cost = 0;
    while (moved)
    {
        moved = false;
        for (int k = 0; k < 3; k++)
        {
            if (on[k] == 0)
            {
                continue;
            }
            int best = k;
            int low = 1_000_000_000;
            int now = 0;
            for (int j = 0; j < (shortcut ? 3 : 2); j++)
            {
                // j へ移ったあとの混み具合で、かかる時間を考える
                var to = new List<int>(on);
                to[k]--;
                to[j]++;
                int a = to[0] + to[2];
                int b = to[1] + to[2];
                int t = j == 0 ? a + 45 : j == 1 ? 45 + b : a + b;
                if (j == k)
                {
                    now = t;
                }
                if (t < low)
                {
                    low = t;
                    best = j;
                }
            }
            cost = now;
            if (low < now)
            {
                on[k]--;
                on[best]++;
                moved = true;
            }
        }
    }
    return cost;
}

static List<int> Braess(int people)
{
    int a = Settle(people, false);
    int b = Settle(people, true);
    return new List<int> { a, b };
}
```
