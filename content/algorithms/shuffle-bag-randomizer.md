---
name: シャッフルバッグ(袋から引く乱数)
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: "1 回が O(1)"
summary: 札を全部入れた袋から 1 枚ずつ引き、空になったら入れ直すことで、かたよりの少ない乱数にする。
---

## 概要

本当の乱数は、人には「かたよっている」と感じられる。同じ物が 5 回続いたり、ほしい物が 20 回出なかったりするからだ。落ち物パズルの公式ルールでは、7 種類を袋に入れて引く「7 種 1 巡」を使い、どの形も必ず 12 個以内に 1 度は来るようにしている。

## 仕組み

1. 全種類の札を袋に入れる
2. くじで 1 枚引き、袋から出す
3. 空になったら、全種類を入れ直す

## 特性・トレードオフ

- **保証**: 7 種類なら、同じ物の間は最大 12 個
- **調整**: 札の数を増やすと、本当の乱数に近づく

## 実装例

`shuffleBag(5,15,31)` の結果は `[0,1,2,3,4,2,0,1,3,4,3,1,2,4,0]`(図と同じ入力)。

```python
def shuffle_bag(kinds: int, n: int, seed: int) -> list[int]:
    bag: list[int] = []
    s = seed
    out: list[int] = []
    for i in range(n):
        if len(bag) == 0:
            bag = list(range(kinds))
        s = s * 16807 % 2147483647
        k = s // 64 % len(bag)
        v = bag[k]
        bag.pop(k)
        out.append(v)
    return out
```

```typescript
function shuffleBag(kinds: number, n: number, seed: number): number[] {
  let bag: number[] = [];
  let s = seed;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    if (bag.length === 0) {
      bag = Array.from({ length: kinds }, (_, i) => i);
    }
    s = (s * 16807) % 2147483647;
    const k = Math.floor(s / 64) % bag.length;
    const v = bag[k];
    bag.splice(k, 1);
    out.push(v);
  }
  return out;
}
```

```cpp
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<long long> range(long long n) {
    std::vector<long long> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<long long> shuffleBag(long long kinds, long long n, long long seed) {
    std::vector<long long> bag;
    long long s = seed;
    std::vector<long long> out;
    for (long long i = 0; i < n; i++) {
        if ((long long)bag.size() == 0) {
            bag = range(kinds);
        }
        s = s * 16807 % 2147483647;
        long long k = s / 64 % (long long)bag.size();
        long long v = bag[k];
        bag.erase(bag.begin() + k);
        out.push_back(v);
    }
    return out;
}
```

```rust
fn shuffle_bag(kinds: i64, n: i64, seed: i64) -> Vec<i64> {
    let mut bag: Vec<i64> = vec![];
    let mut s = seed;
    let mut out: Vec<i64> = vec![];
    for i in 0..n {
        if bag.len() as i64 == 0 {
            bag = (0..kinds).collect::<Vec<i64>>();
        }
        s = s * 16807 % 2147483647;
        let k = s / 64 % bag.len() as i64;
        let v = bag[k as usize];
        bag.remove(k as usize);
        out.push(v);
    }
    out
}
```

```csharp
static List<long> ShuffleBag(long kinds, long n, long seed)
{
    var bag = new List<long>();
    long s = seed;
    var @out = new List<long>();
    for (long i = 0; i < n; i++)
    {
        if (bag.Count == 0)
        {
            bag = Enumerable.Range(0, (int)kinds).Select(i => (long)i).ToList();
        }
        s = s * 16807 % 2147483647;
        long k = s / 64 % bag.Count;
        long v = bag[(int)k];
        bag.RemoveAt((int)(k));
        @out.Add(v);
    }
    return @out;
}
```
