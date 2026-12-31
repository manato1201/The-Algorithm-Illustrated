---
name: 少数派ゲーム(すいている方を選ぶ)
category: シミュレーション・群知能
subcategory: 群れ行動シミュレーション
complexity: "1 回が O(人数 × 作戦)"
summary: みんなが「少ない方」に入ろうとするとき、過去の結果だけを手がかりに作戦を替える人々の動きを調べる。
---

## 概要

1994 年、経済学者のアーサーは「60 人より少なければ楽しい酒場に、行くかどうか」という問題を出した。みんなが同じ予想をすれば、その予想は必ず外れる。1997 年、チャレとチャンは、これを簡単な少数派ゲームにまとめ、市場の値動きのような揺れが、単純な人々の集まりから生まれることを示した。

## 仕組み

1. 最近の結果の並びを見る
2. 手持ちの作戦のうち、いちばん当たってきた物で A か B を選ぶ
3. 人数の少ない方が勝ち
4. 当たった作戦に点を付け、結果を覚える

## 特性・トレードオフ

- **おもしろい所**: 覚えておく長さがちょうどよいと、くじよりもうまく分かれる

## 実装例

`minority(21,3,60,8)` の結果は `[13,8,12,7,10,9,9,11,9,15,11,13,8,13,8,9,9,8,10,10,14,11,11,13,11,8,12,9,15,12,7,9,12,7,11,9,8,10,10,12,11,11,12,10,13,12,7,9,12,7,11,9,8,10,10,12,11,11,12,10]`(図と同じ入力)。

```python
def minority(people: int, memory: int, rounds: int, seed: int) -> list[int]:
    s = seed
    past = 0
    size = 1 << memory
    plan: list[list[int]] = []
    point = [[0] * 2 for _ in range(people)]
    out: list[int] = []
    for k in range(people * 2):
        row: list[int] = []
        for h in range(size):
            s = s * 16807 % 2147483647 * 16807 % 2147483647
            row.append(s // 16 % 2)
        plan.append(row)
    for t in range(1, rounds + 1):
        a = 0
        for k in range(people):
            use = 0 if point[k][0] >= point[k][1] else 1
            if plan[k * 2 + use][past] == 1:
                a += 1
        win = 1 if a * 2 < people else 0
        for k in range(people):
            for j in range(2):
                if plan[k * 2 + j][past] == win:
                    point[k][j] += 1
        past = (past << 1 | win) & size - 1
        out.append(a)
    return out
```

```typescript
function minority(people: number, memory: number, rounds: number, seed: number): number[] {
  let s = seed;
  let past = 0;
  const size = 1 << memory;
  const plan: number[][] = [];
  const point = Array.from({ length: people }, () => Array<number>(2).fill(0));
  const out: number[] = [];
  for (let k = 0; k < people * 2; k++) {
    const row: number[] = [];
    for (let h = 0; h < size; h++) {
      s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
      row.push(Math.floor(s / 16) % 2);
    }
    plan.push(row);
  }
  for (let t = 1; t <= rounds; t++) {
    let a = 0;
    for (let k = 0; k < people; k++) {
      const use = point[k][0] >= point[k][1] ? 0 : 1;
      if (plan[k * 2 + use][past] === 1) {
        a++;
      }
    }
    const win = a * 2 < people ? 1 : 0;
    for (let k = 0; k < people; k++) {
      for (let j = 0; j < 2; j++) {
        if (plan[k * 2 + j][past] === win) {
          point[k][j]++;
        }
      }
    }
    past = (past << 1 | win) & size - 1;
    out.push(a);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<long long> minority(long long people, long long memory, long long rounds, long long seed) {
    long long s = seed;
    long long past = 0;
    long long size = 1 << memory;
    std::vector<std::vector<long long>> plan;
    std::vector<std::vector<long long>> point(people, std::vector<long long>(2, 0));
    std::vector<long long> out;
    for (long long k = 0; k < people * 2; k++) {
        std::vector<long long> row;
        for (long long h = 0; h < size; h++) {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            row.push_back(s / 16 % 2);
        }
        plan.push_back(row);
    }
    for (long long t = 1; t <= rounds; t++) {
        long long a = 0;
        for (long long k = 0; k < people; k++) {
            long long use = point[k][0] >= point[k][1] ? 0 : 1;
            if (plan[k * 2 + use][past] == 1) {
                a++;
            }
        }
        long long win = a * 2 < people ? 1 : 0;
        for (long long k = 0; k < people; k++) {
            for (long long j = 0; j < 2; j++) {
                if (plan[k * 2 + j][past] == win) {
                    point[k][j]++;
                }
            }
        }
        past = (past << 1 | win) & size - 1;
        out.push_back(a);
    }
    return out;
}
```

```rust
fn minority(people: i64, memory: i64, rounds: i64, seed: i64) -> Vec<i64> {
    let mut s = seed;
    let mut past: i64 = 0;
    let size = 1 << memory;
    let mut plan: Vec<Vec<i64>> = vec![];
    let mut point = vec![vec![0; 2]; people as usize];
    let mut out: Vec<i64> = vec![];
    for k in 0..people * 2 {
        let mut row: Vec<i64> = vec![];
        for h in 0..size {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            row.push(s / 16 % 2);
        }
        plan.push(row.clone());
    }
    for t in 1..=rounds {
        let mut a: i64 = 0;
        for k in 0..people {
            let use_ = if point[k as usize][0] >= point[k as usize][1] { 0 } else { 1 };
            if plan[(k * 2 + use_) as usize][past as usize] == 1 {
                a += 1;
            }
        }
        let win = if a * 2 < people { 1 } else { 0 };
        for k in 0..people {
            for j in 0..2 {
                if plan[(k * 2 + j) as usize][past as usize] == win {
                    point[k as usize][j as usize] += 1;
                }
            }
        }
        past = (past << 1 | win) & size - 1;
        out.push(a);
    }
    out
}
```

```csharp
static List<long> Minority(long people, long memory, long rounds, long seed)
{
    long s = seed;
    long past = 0;
    long size = 1 << (int)memory;
    var plan = new List<List<long>>();
    List<List<long>> point = Enumerable.Range(0, (int)people).Select(_ => Enumerable.Repeat((long)0, 2).ToList()).ToList();
    var @out = new List<long>();
    for (long k = 0; k < people * 2; k++)
    {
        var row = new List<long>();
        for (long h = 0; h < size; h++)
        {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            row.Add(s / 16 % 2);
        }
        plan.Add(row);
    }
    for (long t = 1; t <= rounds; t++)
    {
        long a = 0;
        for (long k = 0; k < people; k++)
        {
            long use = point[(int)k][0] >= point[(int)k][1] ? 0 : 1;
            if (plan[(int)(k * 2 + use)][(int)past] == 1)
            {
                a++;
            }
        }
        long win = a * 2 < people ? 1 : 0;
        for (long k = 0; k < people; k++)
        {
            for (long j = 0; j < 2; j++)
            {
                if (plan[(int)(k * 2 + j)][(int)past] == win)
                {
                    point[(int)k][(int)j]++;
                }
            }
        }
        past = (past << 1 | win) & size - 1;
        @out.Add(a);
    }
    return @out;
}
```
