---
name: スイス式トーナメントの組み合わせ
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: "1 回戦が O(n²)"
summary: 勝ち数の近い人どうしを、まだ当たっていない相手から選んで組ませ、少ない回数で順位を決める。
---

## 概要

総当たりは公平だが、100 人いたら 99 試合もかかる。勝ち抜き戦は速いが、1 回負けたら帰るしかない。1895 年にスイスのチェス大会で使われたこの方式では、全員が最後まで戦い、勝っている人どうしが当たっていくので、数回で上位がはっきりする。

## 仕組み

1. 勝ち数の多い順に並べる
2. 上から順に、まだ当たっていない最も近い人と組ませる
3. 結果を加えて、次の回へ

## 特性・トレードオフ

- **回数の目安**: log₂ n 回で、全勝が 1 人になる
- **順位が並んだら**: 対戦した相手の勝ち数の合計で比べる

## 実装例

`swiss([70,55,90,40,85,60,30,75],3)` の結果は `[2,1,3,1,2,1,0,2]`(図と同じ入力)。

```python
def swiss(power: list[int], rounds: int) -> list[int]:
    n = len(power)
    win = [0] * n
    met = [[0] * n for _ in range(n)]
    for r in range(rounds):
        order = list(range(n))
        used = [False] * n
        order.sort(key=lambda i: -win[i])
        for a in order:
            if used[a]:
                continue
            for b in order:
                if used[b] or a == b or met[a][b] == 1:
                    continue
                used[a] = True
                used[b] = True
                met[a][b] = 1
                met[b][a] = 1
                w = a if power[a] > power[b] else b
                win[w] += 1
                break
    return win
```

```typescript
function swiss(power: number[], rounds: number): number[] {
  const n = power.length;
  const win = Array<number>(n).fill(0);
  const met = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let r = 0; r < rounds; r++) {
    const order = Array.from({ length: n }, (_, i) => i);
    const used = Array<boolean>(n).fill(false);
    order.sort((x, y) => -win[x] - -win[y]);
    for (const a of order) {
      if (used[a]) {
        continue;
      }
      for (const b of order) {
        if (used[b] || a === b || met[a][b] === 1) {
          continue;
        }
        used[a] = true;
        used[b] = true;
        met[a][b] = 1;
        met[b][a] = 1;
        const w = power[a] > power[b] ? a : b;
        win[w]++;
        break;
      }
    }
  }
  return win;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> swiss(const std::vector<int>& power, int rounds) {
    int n = (int)power.size();
    std::vector<int> win(n, 0);
    std::vector<std::vector<int>> met(n, std::vector<int>(n, 0));
    for (int r = 0; r < rounds; r++) {
        std::vector<int> order = range(n);
        std::vector<bool> used(n, false);
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -win[x] < -win[y]; });
        for (int a : order) {
            if (used[a]) {
                continue;
            }
            for (int b : order) {
                if (used[b] || a == b || met[a][b] == 1) {
                    continue;
                }
                used[a] = true;
                used[b] = true;
                met[a][b] = 1;
                met[b][a] = 1;
                int w = power[a] > power[b] ? a : b;
                win[w]++;
                break;
            }
        }
    }
    return win;
}
```

```rust
fn swiss(power: &[i32], rounds: i32) -> Vec<i32> {
    let n = power.len() as i32;
    let mut win = vec![0; n as usize];
    let mut met = vec![vec![0; n as usize]; n as usize];
    for r in 0..rounds {
        let mut order = (0..n).collect::<Vec<i32>>();
        let mut used = vec![false; n as usize];
        order.sort_by_key(|&i| -win[i as usize]);
        for &a in &order {
            if used[a as usize] {
                continue;
            }
            for &b in &order {
                if used[b as usize] || a == b || met[a as usize][b as usize] == 1 {
                    continue;
                }
                used[a as usize] = true;
                used[b as usize] = true;
                met[a as usize][b as usize] = 1;
                met[b as usize][a as usize] = 1;
                let w = if power[a as usize] > power[b as usize] { a } else { b };
                win[w as usize] += 1;
                break;
            }
        }
    }
    win
}
```

```csharp
static List<int> Swiss(List<int> power, int rounds)
{
    int n = power.Count;
    List<int> win = Enumerable.Repeat(0, n).ToList();
    List<List<int>> met = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    for (int r = 0; r < rounds; r++)
    {
        List<int> order = Enumerable.Range(0, n).ToList();
        List<bool> used = Enumerable.Repeat(false, n).ToList();
        order = order.OrderBy(i => -win[i]).ToList();
        foreach (int a in order)
        {
            if (used[a])
            {
                continue;
            }
            foreach (int b in order)
            {
                if (used[b] || a == b || met[a][b] == 1)
                {
                    continue;
                }
                used[a] = true;
                used[b] = true;
                met[a][b] = 1;
                met[b][a] = 1;
                int w = power[a] > power[b] ? a : b;
                win[w]++;
                break;
            }
        }
    }
    return win;
}
```
