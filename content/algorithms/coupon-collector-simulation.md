---
name: クーポン収集(全種類そろうまで)
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: 平均 n log n 回
summary: n 種類がそろうまでに引く回数を計算し、最後の 1 つほど出にくいことを確かめる。
---

## 概要

おまけのカードを全部集めるには、何個買えばよいか。k 種類そろった後に新しい物が出る確率は (n − k) ÷ n なので、平均の回数は n ×(1 + 1/2 + … + 1/n)になる。6 種類なら約 15 回。最後の 1 つだけで、平均 6 回もかかる。18 世紀から知られる計算。

## 仕組み

1. くじで 1 枚引く
2. 持っていない物なら、そろった数を 1 増やす
3. 全部そろうまでの回数を数える

## 特性・トレードオフ

- **平均**: n = 10 で約 29 回、n = 100 で約 519 回
- **ゲームでは**: 重なった物を交換できるようにして、最後の苦しさを減らす

## 実装例

`collectAll(6,12)` の結果は `13`(図と同じ入力)。

```python
def collect_all(kinds: int, seed: int) -> int:
    have = [0] * kinds
    left = kinds
    draws = 0
    s = seed
    while left > 0:
        s = s * 16807 % 2147483647
        k = s // 32 % kinds
        draws += 1
        have[k] += 1
        fresh = have[k] == 1
        if fresh:
            left -= 1
    return draws
```

```typescript
function collectAll(kinds: number, seed: number): number {
  const have = Array<number>(kinds).fill(0);
  let left = kinds;
  let draws = 0;
  let s = seed;
  while (left > 0) {
    s = (s * 16807) % 2147483647;
    const k = Math.floor(s / 32) % kinds;
    draws++;
    have[k]++;
    const fresh = have[k] === 1;
    if (fresh) {
      left--;
    }
  }
  return draws;
}
```

```cpp
#include <vector>

long long collectAll(long long kinds, long long seed) {
    std::vector<long long> have(kinds, 0);
    long long left = kinds;
    long long draws = 0;
    long long s = seed;
    while (left > 0) {
        s = s * 16807 % 2147483647;
        long long k = s / 32 % kinds;
        draws++;
        have[k]++;
        bool fresh = have[k] == 1;
        if (fresh) {
            left--;
        }
    }
    return draws;
}
```

```rust
fn collect_all(kinds: i64, seed: i64) -> i64 {
    let mut have = vec![0; kinds as usize];
    let mut left = kinds;
    let mut draws: i64 = 0;
    let mut s = seed;
    while left > 0 {
        s = s * 16807 % 2147483647;
        let k = s / 32 % kinds;
        draws += 1;
        have[k as usize] += 1;
        let fresh = have[k as usize] == 1;
        if fresh {
            left -= 1;
        }
    }
    draws
}
```

```csharp
static long CollectAll(long kinds, long seed)
{
    List<long> have = Enumerable.Repeat((long)0, (int)kinds).ToList();
    long left = kinds;
    long draws = 0;
    long s = seed;
    while (left > 0)
    {
        s = s * 16807 % 2147483647;
        long k = s / 32 % kinds;
        draws++;
        have[(int)k]++;
        bool fresh = have[(int)k] == 1;
        if (fresh)
        {
            left--;
        }
    }
    return draws;
}
```
