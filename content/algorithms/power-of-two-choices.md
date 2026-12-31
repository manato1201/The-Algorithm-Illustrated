---
name: "2 択の力(混み具合を 2 つだけ見る)"
category: 分散システム
subcategory: データ分散・整合性
complexity: "1 件が O(1)"
summary: くじで選んだ 2 台のうち空いている方へ送るだけで、全部を調べた場合に近いくらい、仕事が均等になる。
---

## 概要

何百台もの混み具合を毎回調べるのは大変だ。かといって、くじで 1 台だけ選ぶと、運の悪い台に集まる。1990 年代、アザーらやミッツェンマッハーは、2 台を選んで空いている方に入れるだけで、いちばん混む台の量が log n から log log n へ、急に小さくなることを示した。

## 仕組み

1. くじで 2 台を選ぶ
2. たまっている仕事の少ない方に送る

## 特性・トレードオフ

- **分かること**: 1 択 → 2 択の効果が大きく、3 択以上はわずかな差
- **使われ方**: 負荷分散、2 つのハッシュを使う表

## 実装例

`twoChoices(12,96,5)` の結果は `[12,9]`(図と同じ入力)。

```python
def two_choices(n: int, jobs: int, seed: int) -> list[int]:
    one = [0] * n
    two = [0] * n
    s = seed
    for t in range(1, jobs + 1):
        s = s * 16807 % 2147483647
        a = s // 64 % n
        s = s * 16807 % 2147483647
        b = s // 64 % n
        one[a] += 1
        k = b if two[b] < two[a] else a
        two[k] += 1
    return [max(one), max(two)]
```

```typescript
function twoChoices(n: number, jobs: number, seed: number): number[] {
  const one = Array<number>(n).fill(0);
  const two = Array<number>(n).fill(0);
  let s = seed;
  for (let t = 1; t <= jobs; t++) {
    s = (s * 16807) % 2147483647;
    const a = Math.floor(s / 64) % n;
    s = (s * 16807) % 2147483647;
    const b = Math.floor(s / 64) % n;
    one[a]++;
    const k = two[b] < two[a] ? b : a;
    two[k]++;
  }
  return [Math.max(...one), Math.max(...two)];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<long long> twoChoices(long long n, long long jobs, long long seed) {
    std::vector<long long> one(n, 0);
    std::vector<long long> two(n, 0);
    long long s = seed;
    for (long long t = 1; t <= jobs; t++) {
        s = s * 16807 % 2147483647;
        long long a = s / 64 % n;
        s = s * 16807 % 2147483647;
        long long b = s / 64 % n;
        one[a]++;
        long long k = two[b] < two[a] ? b : a;
        two[k]++;
    }
    return std::vector<long long>{*std::max_element(one.begin(), one.end()), *std::max_element(two.begin(), two.end())};
}
```

```rust
fn two_choices(n: i64, jobs: i64, seed: i64) -> Vec<i64> {
    let mut one = vec![0; n as usize];
    let mut two = vec![0; n as usize];
    let mut s = seed;
    for t in 1..=jobs {
        s = s * 16807 % 2147483647;
        let a = s / 64 % n;
        s = s * 16807 % 2147483647;
        let b = s / 64 % n;
        one[a as usize] += 1;
        let k = if two[b as usize] < two[a as usize] { b } else { a };
        two[k as usize] += 1;
    }
    vec![*one.iter().max().unwrap(), *two.iter().max().unwrap()]
}
```

```csharp
static List<long> TwoChoices(long n, long jobs, long seed)
{
    List<long> one = Enumerable.Repeat((long)0, (int)n).ToList();
    List<long> two = Enumerable.Repeat((long)0, (int)n).ToList();
    long s = seed;
    for (long t = 1; t <= jobs; t++)
    {
        s = s * 16807 % 2147483647;
        long a = s / 64 % n;
        s = s * 16807 % 2147483647;
        long b = s / 64 % n;
        one[(int)a]++;
        long k = two[(int)b] < two[(int)a] ? b : a;
        two[(int)k]++;
    }
    return new List<long> { one.Max(), two.Max() };
}
```
