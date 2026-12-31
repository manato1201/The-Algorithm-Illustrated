---
name: 入れ子の抽選表
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: "1 回が O(表の行数 × 段の数)"
summary: 「まず珍しさ、次に品物」と表を 2 段に分けて引き、品物を足しても珍しさの割合が変わらないようにする。
---

## 概要

1 つの大きな表にすべての品物の重みを書くと、品物を 1 つ足しただけで、ほかの全部の確率が変わってしまう。珍しさを先に決め、その中で品物を選ぶ形にすれば、割合の約束を守ったまま中身を増やせる。紙のゲームの宝の表から、長く使われてきた形。

## 仕組み

1. 1 段目の表で、珍しさを重みに合わせて引く
2. その珍しさの表から、品物を重みに合わせて引く
3. 重みの合計までの乱数を作り、上から引いていって負になった行が当たり

## 特性・トレードオフ

- **長所**: 品物を足しても、珍しさの割合が変わらない
- **検査**: 何万回も引いて、割合が設計どおりか確かめる

## 実装例

`lootTable([70,25,5],[[3,2,1],[2,1],[1,1]],12,44)` の結果は `[1,3,4,2,2,0,0]`(図と同じ入力)。

```python
def loot_table(rare: list[int], item: list[list[int]], n: int, seed: int) -> list[int]:
    got = [0] * 7
    s = seed
    for t in range(n):
        s = s * 16807 % 2147483647
        v = s // 64 % sum(rare)
        k = 0
        while v >= rare[k]:
            v -= rare[k]
            k += 1
        s = s * 16807 % 2147483647
        w = s // 64 % sum(item[k])
        j = 0
        while w >= item[k][j]:
            w -= item[k][j]
            j += 1
        at = j
        for q in range(k):
            at += len(item[q])
        got[at] += 1
    return got
```

```typescript
function lootTable(rare: number[], item: number[][], n: number, seed: number): number[] {
  const got = Array<number>(7).fill(0);
  let s = seed;
  for (let t = 0; t < n; t++) {
    s = (s * 16807) % 2147483647;
    let v = Math.floor(s / 64) % rare.reduce((s, x) => s + x, 0);
    let k = 0;
    while (v >= rare[k]) {
      v -= rare[k];
      k++;
    }
    s = (s * 16807) % 2147483647;
    let w = Math.floor(s / 64) % item[k].reduce((s, x) => s + x, 0);
    let j = 0;
    while (w >= item[k][j]) {
      w -= item[k][j];
      j++;
    }
    let at = j;
    for (let q = 0; q < k; q++) {
      at += item[q].length;
    }
    got[at]++;
  }
  return got;
}
```

```cpp
#include <numeric>
#include <vector>

std::vector<long long> lootTable(const std::vector<long long>& rare, const std::vector<std::vector<long long>>& item, long long n, long long seed) {
    std::vector<long long> got(7, 0);
    long long s = seed;
    for (long long t = 0; t < n; t++) {
        s = s * 16807 % 2147483647;
        long long v = s / 64 % std::accumulate(rare.begin(), rare.end(), 0LL);
        long long k = 0;
        while (v >= rare[k]) {
            v -= rare[k];
            k++;
        }
        s = s * 16807 % 2147483647;
        long long w = s / 64 % std::accumulate(item[k].begin(), item[k].end(), 0LL);
        long long j = 0;
        while (w >= item[k][j]) {
            w -= item[k][j];
            j++;
        }
        long long at = j;
        for (long long q = 0; q < k; q++) {
            at += (long long)item[q].size();
        }
        got[at]++;
    }
    return got;
}
```

```rust
fn loot_table(rare: &[i64], item: &[Vec<i64>], n: i64, seed: i64) -> Vec<i64> {
    let mut got = vec![0; 7];
    let mut s = seed;
    for t in 0..n {
        s = s * 16807 % 2147483647;
        let mut v = s / 64 % rare.iter().sum::<i64>();
        let mut k: i64 = 0;
        while v >= rare[k as usize] {
            v -= rare[k as usize];
            k += 1;
        }
        s = s * 16807 % 2147483647;
        let mut w = s / 64 % item[k as usize].iter().sum::<i64>();
        let mut j: i64 = 0;
        while w >= item[k as usize][j as usize] {
            w -= item[k as usize][j as usize];
            j += 1;
        }
        let mut at = j;
        for q in 0..k {
            at += item[q as usize].len() as i64;
        }
        got[at as usize] += 1;
    }
    got
}
```

```csharp
static List<long> LootTable(List<long> rare, List<List<long>> item, long n, long seed)
{
    List<long> got = Enumerable.Repeat((long)0, 7).ToList();
    long s = seed;
    for (long t = 0; t < n; t++)
    {
        s = s * 16807 % 2147483647;
        long v = s / 64 % rare.Sum();
        long k = 0;
        while (v >= rare[(int)k])
        {
            v -= rare[(int)k];
            k++;
        }
        s = s * 16807 % 2147483647;
        long w = s / 64 % item[(int)k].Sum();
        long j = 0;
        while (w >= item[(int)k][(int)j])
        {
            w -= item[(int)k][(int)j];
            j++;
        }
        long at = j;
        for (long q = 0; q < k; q++)
        {
            at += item[(int)q].Count;
        }
        got[(int)at]++;
    }
    return got;
}
```
