---
name: ミームアルゴリズム
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(世代 × 個体 × 磨く手間)
summary: 子を作るたびに、その場で少しずつ良くなる所まで磨いてから、次の世代に入れる遺伝的アルゴリズム。
---

## 概要

遺伝的アルゴリズムは、広く探すのは得意だが、最後の仕上げが遅い。1989 年、モスカートは、生き物が生まれた後に学ぶように、子を磨いてから競わせることを考えた。名前は、考え方や習慣が人から人へ伝わる「ミーム」という言葉から来ている。

## 仕組み

1. でたらめな個体を作り、それぞれを磨く
2. 良い 2 つを選び、混ぜて子を作る
3. 子を、1 か所ずつ変えて良くなる限り磨く
4. いちばん悪い個体と入れ替える(同じ形の子は捨てる)

## 特性・トレードオフ

- **長所**: ふつうの遺伝的アルゴリズムより、少ない世代で済む
- **注意**: 磨きすぎると、みんな同じ形になってしまう

## 実装例

`memetic([[12,9],[7,5],[11,8],[8,6],[9,6],[6,4],[5,3],[14,11]],26,11)` の結果は `38`(図と同じ入力)。

```python
def polish(g: list[int], items: list[list[int]], room: int) -> int:
    # 入れすぎなら悪い順に出し、空きがあれば良い順に入れる
    w = 0
    v = 0
    for i in range(len(g)):
        w += g[i] * items[i][1]
    while w > room:
        bad = -1
        for i in range(len(g)):
            if g[i] == 1 and (bad < 0 or items[i][0] * items[bad][1] < items[bad][0] * items[i][1]):
                bad = i
        g[bad] = 0
        w -= items[bad][1]
    for i in range(len(g)):
        if g[i] == 0 and w + items[i][1] <= room:
            g[i] = 1
            w += items[i][1]
        # 入っている物と 1 つ取りかえて良くなるなら、そうする
        for j in range(len(g)):
            if g[j] == 1 and g[i] == 0 and items[i][0] > items[j][0] and w - items[j][1] + items[i][1] <= room:
                w += items[i][1] - items[j][1]
                g[i] = 1
                g[j] = 0
    for i in range(len(g)):
        v += g[i] * items[i][0]
    return v


def memetic(items: list[list[int]], room: int, seed: int) -> int:
    n = len(items)
    pop = [[0] * n for _ in range(5)]
    fit = [0] * 5
    s = seed
    for i in range(5):
        for k in range(n):
            s = s * 16807 % 2147483647
            pop[i][k] = 1 if s // 64 % 4 == 0 else 0
        fit[i] = polish(pop[i], items, room)
    for t in range(40):
        a = 0
        b = 0
        worst = 0
        for i in range(1, 5):
            if fit[i] > fit[a]:
                a = i
            if fit[i] < fit[worst]:
                worst = i
        s = s * 16807 % 2147483647
        b = s // 64 % 5
        kid = [0] * n
        for k in range(n):
            s = s * 16807 % 2147483647
            luck = s // 64 % 100
            kid[k] = pop[a][k] if luck < 45 else pop[b][k]
            if luck > 85:
                kid[k] = 1 - kid[k]
        v = polish(kid, items, room)
        same = False
        for i in range(5):
            diff = 0
            for k in range(n):
                diff += abs(pop[i][k] - kid[k])
            if diff == 0:
                same = True
        if not same and v >= fit[worst]:
            pop[worst] = kid
            fit[worst] = v
    return max(fit)
```

```typescript
function polish(g: number[], items: number[][], room: number): number {
  // 入れすぎなら悪い順に出し、空きがあれば良い順に入れる
  let w = 0;
  let v = 0;
  for (let i = 0; i < g.length; i++) {
    w += g[i] * items[i][1];
  }
  while (w > room) {
    let bad = -1;
    for (let i = 0; i < g.length; i++) {
      if (g[i] === 1 && (bad < 0 || items[i][0] * items[bad][1] < items[bad][0] * items[i][1])) {
        bad = i;
      }
    }
    g[bad] = 0;
    w -= items[bad][1];
  }
  for (let i = 0; i < g.length; i++) {
    if (g[i] === 0 && w + items[i][1] <= room) {
      g[i] = 1;
      w += items[i][1];
    }
    // 入っている物と 1 つ取りかえて良くなるなら、そうする
    for (let j = 0; j < g.length; j++) {
      if (g[j] === 1 && g[i] === 0 && items[i][0] > items[j][0] && w - items[j][1] + items[i][1] <= room) {
        w += items[i][1] - items[j][1];
        g[i] = 1;
        g[j] = 0;
      }
    }
  }
  for (let i = 0; i < g.length; i++) {
    v += g[i] * items[i][0];
  }
  return v;
}

function memetic(items: number[][], room: number, seed: number): number {
  const n = items.length;
  const pop = Array.from({ length: 5 }, () => Array<number>(n).fill(0));
  const fit = Array<number>(5).fill(0);
  let s = seed;
  for (let i = 0; i < 5; i++) {
    for (let k = 0; k < n; k++) {
      s = (s * 16807) % 2147483647;
      pop[i][k] = Math.floor(s / 64) % 4 === 0 ? 1 : 0;
    }
    fit[i] = polish(pop[i], items, room);
  }
  for (let t = 0; t < 40; t++) {
    let a = 0;
    let b = 0;
    let worst = 0;
    for (let i = 1; i < 5; i++) {
      if (fit[i] > fit[a]) {
        a = i;
      }
      if (fit[i] < fit[worst]) {
        worst = i;
      }
    }
    s = (s * 16807) % 2147483647;
    b = Math.floor(s / 64) % 5;
    const kid = Array<number>(n).fill(0);
    for (let k = 0; k < n; k++) {
      s = (s * 16807) % 2147483647;
      const luck = Math.floor(s / 64) % 100;
      kid[k] = luck < 45 ? pop[a][k] : pop[b][k];
      if (luck > 85) {
        kid[k] = 1 - kid[k];
      }
    }
    const v = polish(kid, items, room);
    let same = false;
    for (let i = 0; i < 5; i++) {
      let diff = 0;
      for (let k = 0; k < n; k++) {
        diff += Math.abs(pop[i][k] - kid[k]);
      }
      if (diff === 0) {
        same = true;
      }
    }
    if (!same && v >= fit[worst]) {
      pop[worst] = kid;
      fit[worst] = v;
    }
  }
  return Math.max(...fit);
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

long long polish(std::vector<long long>& g, const std::vector<std::vector<long long>>& items, long long room) {
    // 入れすぎなら悪い順に出し、空きがあれば良い順に入れる
    long long w = 0;
    long long v = 0;
    for (long long i = 0; i < (long long)g.size(); i++) {
        w += g[i] * items[i][1];
    }
    while (w > room) {
        long long bad = -1;
        for (long long i = 0; i < (long long)g.size(); i++) {
            if (g[i] == 1 && (bad < 0 || items[i][0] * items[bad][1] < items[bad][0] * items[i][1])) {
                bad = i;
            }
        }
        g[bad] = 0;
        w -= items[bad][1];
    }
    for (long long i = 0; i < (long long)g.size(); i++) {
        if (g[i] == 0 && w + items[i][1] <= room) {
            g[i] = 1;
            w += items[i][1];
        }
        // 入っている物と 1 つ取りかえて良くなるなら、そうする
        for (long long j = 0; j < (long long)g.size(); j++) {
            if (g[j] == 1 && g[i] == 0 && items[i][0] > items[j][0] && w - items[j][1] + items[i][1] <= room) {
                w += items[i][1] - items[j][1];
                g[i] = 1;
                g[j] = 0;
            }
        }
    }
    for (long long i = 0; i < (long long)g.size(); i++) {
        v += g[i] * items[i][0];
    }
    return v;
}

long long memetic(const std::vector<std::vector<long long>>& items, long long room, long long seed) {
    long long n = (long long)items.size();
    std::vector<std::vector<long long>> pop(5, std::vector<long long>(n, 0));
    std::vector<long long> fit(5, 0);
    long long s = seed;
    for (long long i = 0; i < 5; i++) {
        for (long long k = 0; k < n; k++) {
            s = s * 16807 % 2147483647;
            pop[i][k] = s / 64 % 4 == 0 ? 1 : 0;
        }
        fit[i] = polish(pop[i], items, room);
    }
    for (long long t = 0; t < 40; t++) {
        long long a = 0;
        long long b = 0;
        long long worst = 0;
        for (long long i = 1; i < 5; i++) {
            if (fit[i] > fit[a]) {
                a = i;
            }
            if (fit[i] < fit[worst]) {
                worst = i;
            }
        }
        s = s * 16807 % 2147483647;
        b = s / 64 % 5;
        std::vector<long long> kid(n, 0);
        for (long long k = 0; k < n; k++) {
            s = s * 16807 % 2147483647;
            long long luck = s / 64 % 100;
            kid[k] = luck < 45 ? pop[a][k] : pop[b][k];
            if (luck > 85) {
                kid[k] = 1 - kid[k];
            }
        }
        long long v = polish(kid, items, room);
        bool same = false;
        for (long long i = 0; i < 5; i++) {
            long long diff = 0;
            for (long long k = 0; k < n; k++) {
                diff += std::abs(pop[i][k] - kid[k]);
            }
            if (diff == 0) {
                same = true;
            }
        }
        if (!same && v >= fit[worst]) {
            pop[worst] = kid;
            fit[worst] = v;
        }
    }
    return *std::max_element(fit.begin(), fit.end());
}
```

```rust
fn polish(g: &mut Vec<i64>, items: &[Vec<i64>], room: i64) -> i64 {
    // 入れすぎなら悪い順に出し、空きがあれば良い順に入れる
    let mut w: i64 = 0;
    let mut v: i64 = 0;
    for i in 0..g.len() as i64 {
        w += g[i as usize] * items[i as usize][1];
    }
    while w > room {
        let mut bad: i64 = -1;
        for i in 0..g.len() as i64 {
            if g[i as usize] == 1 && (bad < 0 || items[i as usize][0] * items[bad as usize][1] < items[bad as usize][0] * items[i as usize][1]) {
                bad = i;
            }
        }
        g[bad as usize] = 0;
        w -= items[bad as usize][1];
    }
    for i in 0..g.len() as i64 {
        if g[i as usize] == 0 && w + items[i as usize][1] <= room {
            g[i as usize] = 1;
            w += items[i as usize][1];
        }
        // 入っている物と 1 つ取りかえて良くなるなら、そうする
        for j in 0..g.len() as i64 {
            if g[j as usize] == 1 && g[i as usize] == 0 && items[i as usize][0] > items[j as usize][0] && w - items[j as usize][1] + items[i as usize][1] <= room {
                w += items[i as usize][1] - items[j as usize][1];
                g[i as usize] = 1;
                g[j as usize] = 0;
            }
        }
    }
    for i in 0..g.len() as i64 {
        v += g[i as usize] * items[i as usize][0];
    }
    v
}

fn memetic(items: &[Vec<i64>], room: i64, seed: i64) -> i64 {
    let n = items.len() as i64;
    let mut pop = vec![vec![0; n as usize]; 5];
    let mut fit = vec![0; 5];
    let mut s = seed;
    for i in 0..5 {
        for k in 0..n {
            s = s * 16807 % 2147483647;
            pop[i as usize][k as usize] = if s / 64 % 4 == 0 { 1 } else { 0 };
        }
        fit[i as usize] = polish(&mut pop[i as usize], items, room);
    }
    for t in 0..40 {
        let mut a: i64 = 0;
        let mut b: i64 = 0;
        let mut worst: i64 = 0;
        for i in 1..5 {
            if fit[i as usize] > fit[a as usize] {
                a = i;
            }
            if fit[i as usize] < fit[worst as usize] {
                worst = i;
            }
        }
        s = s * 16807 % 2147483647;
        b = s / 64 % 5;
        let mut kid = vec![0; n as usize];
        for k in 0..n {
            s = s * 16807 % 2147483647;
            let luck = s / 64 % 100;
            kid[k as usize] = if luck < 45 { pop[a as usize][k as usize] } else { pop[b as usize][k as usize] };
            if luck > 85 {
                kid[k as usize] = 1 - kid[k as usize];
            }
        }
        let v = polish(&mut kid, items, room);
        let mut same = false;
        for i in 0..5 {
            let mut diff: i64 = 0;
            for k in 0..n {
                diff += (pop[i as usize][k as usize] - kid[k as usize]).abs();
            }
            if diff == 0 {
                same = true;
            }
        }
        if !same && v >= fit[worst as usize] {
            pop[worst as usize] = kid.clone();
            fit[worst as usize] = v;
        }
    }
    *fit.iter().max().unwrap()
}
```

```csharp
static long Polish(List<long> g, List<List<long>> items, long room)
{
    // 入れすぎなら悪い順に出し、空きがあれば良い順に入れる
    long w = 0;
    long v = 0;
    for (long i = 0; i < g.Count; i++)
    {
        w += g[(int)i] * items[(int)i][1];
    }
    while (w > room)
    {
        long bad = -1;
        for (long i = 0; i < g.Count; i++)
        {
            if (g[(int)i] == 1 && (bad < 0 || items[(int)i][0] * items[(int)bad][1] < items[(int)bad][0] * items[(int)i][1]))
            {
                bad = i;
            }
        }
        g[(int)bad] = 0;
        w -= items[(int)bad][1];
    }
    for (long i = 0; i < g.Count; i++)
    {
        if (g[(int)i] == 0 && w + items[(int)i][1] <= room)
        {
            g[(int)i] = 1;
            w += items[(int)i][1];
        }
        // 入っている物と 1 つ取りかえて良くなるなら、そうする
        for (long j = 0; j < g.Count; j++)
        {
            if (g[(int)j] == 1 && g[(int)i] == 0 && items[(int)i][0] > items[(int)j][0] && w - items[(int)j][1] + items[(int)i][1] <= room)
            {
                w += items[(int)i][1] - items[(int)j][1];
                g[(int)i] = 1;
                g[(int)j] = 0;
            }
        }
    }
    for (long i = 0; i < g.Count; i++)
    {
        v += g[(int)i] * items[(int)i][0];
    }
    return v;
}

static long Memetic(List<List<long>> items, long room, long seed)
{
    long n = items.Count;
    List<List<long>> pop = Enumerable.Range(0, 5).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
    List<long> fit = Enumerable.Repeat((long)0, 5).ToList();
    long s = seed;
    for (long i = 0; i < 5; i++)
    {
        for (long k = 0; k < n; k++)
        {
            s = s * 16807 % 2147483647;
            pop[(int)i][(int)k] = s / 64 % 4 == 0 ? 1 : 0;
        }
        fit[(int)i] = Polish(pop[(int)i], items, room);
    }
    for (long t = 0; t < 40; t++)
    {
        long a = 0;
        long b = 0;
        long worst = 0;
        for (long i = 1; i < 5; i++)
        {
            if (fit[(int)i] > fit[(int)a])
            {
                a = i;
            }
            if (fit[(int)i] < fit[(int)worst])
            {
                worst = i;
            }
        }
        s = s * 16807 % 2147483647;
        b = s / 64 % 5;
        List<long> kid = Enumerable.Repeat((long)0, (int)n).ToList();
        for (long k = 0; k < n; k++)
        {
            s = s * 16807 % 2147483647;
            long luck = s / 64 % 100;
            kid[(int)k] = luck < 45 ? pop[(int)a][(int)k] : pop[(int)b][(int)k];
            if (luck > 85)
            {
                kid[(int)k] = 1 - kid[(int)k];
            }
        }
        long v = Polish(kid, items, room);
        bool same = false;
        for (long i = 0; i < 5; i++)
        {
            long diff = 0;
            for (long k = 0; k < n; k++)
            {
                diff += Math.Abs(pop[(int)i][(int)k] - kid[(int)k]);
            }
            if (diff == 0)
            {
                same = true;
            }
        }
        if (!same && v >= fit[(int)worst])
        {
            pop[(int)worst] = kid;
            fit[(int)worst] = v;
        }
    }
    return fit.Max();
}
```
