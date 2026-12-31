---
name: チェイン法
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: 平均 O(1)
summary: 同じ場所に当たった値を、その場所のリストにつないでおくハッシュ表。
---

## 概要

ハッシュ関数で場所を決めると、違う値が同じ場所に当たることがある。いちばん素直な解決が「そこに並べて置く」こと。1 か所に並ぶ数は、平均すると(値の数 ÷ 場所の数)なので、場所を十分に用意すれば一瞬で見つかる。

## 仕組み

1. 値をハッシュ関数に入れて、場所を決める
2. その場所のリストに同じ値がなければ、つなぐ
3. 詰まってきたら、場所を 2 倍にして全部入れ直す

## 特性・トレードオフ

- **計算量**: 平均 O(1)、全部同じ場所に当たると O(n)
- **長所**: 消すのが簡単で、詰まってもゆっくり遅くなる
- **短所**: リストをたどるので、メモリの読み方が飛び飛びになる

## 実装例

`chaining([15,11,27,8,12,4,19,23],4)` の結果は `[[8],[],[],[11,27,19],[12,4],[],[],[15,23]]`(図と同じ入力)。

```python
def chaining(a: list[int], size: int) -> list[list[int]]:
    table = [[] for _ in range(size)]
    count = 0
    for v in a:
        if count >= len(table):
            m = 2 * len(table)
            bigger = [[] for _ in range(m)]
            for b in table:
                for x in b:
                    bigger[x % m].append(x)
            table = bigger
        h = v % len(table)
        table[h].append(v)
        count += 1
    return table
```

```typescript
function chaining(a: number[], size: number): number[][] {
  let table: number[][] = Array.from({ length: size }, () => []);
  let count = 0;
  for (const v of a) {
    if (count >= table.length) {
      const m = 2 * table.length;
      const bigger: number[][] = Array.from({ length: m }, () => []);
      for (const b of table) {
        for (const x of b) {
          bigger[x % m].push(x);
        }
      }
      table = bigger;
    }
    const h = v % table.length;
    table[h].push(v);
    count++;
  }
  return table;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> chaining(const std::vector<int>& a, int size) {
    std::vector<std::vector<int>> table(size);
    int count = 0;
    for (int v : a) {
        if (count >= (int)table.size()) {
            int m = 2 * (int)table.size();
            std::vector<std::vector<int>> bigger(m);
            for (const std::vector<int>& b : table) {
                for (int x : b) {
                    bigger[x % m].push_back(x);
                }
            }
            table = bigger;
        }
        int h = v % (int)table.size();
        table[h].push_back(v);
        count++;
    }
    return table;
}
```

```rust
fn chaining(a: &[i32], size: i32) -> Vec<Vec<i32>> {
    let mut table: Vec<Vec<i32>> = vec![Vec::new(); size as usize];
    let mut count: i32 = 0;
    for &v in a {
        if count >= table.len() as i32 {
            let m = 2 * table.len() as i32;
            let mut bigger: Vec<Vec<i32>> = vec![Vec::new(); m as usize];
            for b in &table {
                for &x in b {
                    bigger[(x % m) as usize].push(x);
                }
            }
            table = bigger.clone();
        }
        let h = v % table.len() as i32;
        table[h as usize].push(v);
        count += 1;
    }
    table
}
```

```csharp
static List<List<int>> Chaining(List<int> a, int size)
{
    List<List<int>> table = Enumerable.Range(0, size).Select(_ => new List<int>()).ToList();
    int count = 0;
    foreach (int v in a)
    {
        if (count >= table.Count)
        {
            int m = 2 * table.Count;
            List<List<int>> bigger = Enumerable.Range(0, m).Select(_ => new List<int>()).ToList();
            foreach (List<int> b in table)
            {
                foreach (int x in b)
                {
                    bigger[x % m].Add(x);
                }
            }
            table = bigger;
        }
        int h = v % table.Count;
        table[h].Add(v);
        count++;
    }
    return table;
}
```
