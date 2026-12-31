---
name: マージ挿入ソート(フォード・ジョンソン)
category: ソート
subcategory: 比較ベース
complexity: 比較の回数がほぼ最少
summary: 比較の回数を限界近くまで減らす順番で、二分挿入していくソート。
---

## 概要

二分探索は、探す範囲が 2ᵏ−1 個のとき最も無駄がない。そこで、入れる順番を工夫して、いつもその大きさの範囲を探すようにする。1959 年の発表から長い間、比較の回数が最も少ない方法だった。

## 仕組み

1. 2 つずつ組にして比べ、大きい方の列を作る
2. 大きい方の列を整列する(本来は再帰。ここでは二分挿入で行う)
3. 小さい方を 3 番目、2 番目、5 番目、4 番目…の順に、相手より左の範囲へ二分挿入する

## 特性・トレードオフ

- **比較の回数**: 5 個を 7 回で整列できる(二分挿入だと 8 回かかることがある)
- **順番の意味**: 1, 3, 5, 11, 21…(ヤコブスタール数)で区切ると、探す範囲が 2ᵏ−1 個以下にそろう
- **実用**: ずらす手間が多いので、比較がとても高くつく場面向け

## 実装例

`mergeInsertionSort([7,2,9,4,6,1,8,3])` の結果は `[1,2,3,4,6,7,8,9]`(図と同じ入力)。

```python
def insert_before(chain: list[int], x: int, limit: int) -> int:
    lo = 0
    hi = limit
    count = 0
    while lo < hi:
        mid = (lo + hi) // 2
        count += 1
        if chain[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    chain.append(x)
    for k in range(len(chain) - 1, lo, -1):
        chain[k] = chain[k - 1]
    chain[lo] = x
    return count


def merge_insertion_sort(a: list[int]) -> list[int]:
    small: list[int] = []
    large: list[int] = []
    chain: list[int] = []
    i = 0
    while i + 1 < len(a):
        small.append(min(a[i], a[i + 1]))
        large.append(max(a[i], a[i + 1]))
        i += 2
    for x in large:
        insert_before(chain, x, len(chain))
    # 入れる順番: 組の番号 0 / 2, 1 / 4, 3 / 10, 9, …, 5
    from_ = 0
    to = 1
    width = 2
    partner = chain[:]
    while from_ < len(small):
        for k in range(min(to, len(small)) - 1, from_ - 1, -1):
            big = partner[k]
            x = small[large.index(big)]
            insert_before(chain, x, chain.index(big))
        from_ = to
        to += width
        width = 2 * from_ - width + 2
    if len(a) % 2 == 1:
        insert_before(chain, a[len(a) - 1], len(chain))
    return chain
```

```typescript
function insertBefore(chain: number[], x: number, limit: number): number {
  let lo = 0;
  let hi = limit;
  let count = 0;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    count++;
    if (chain[mid] < x) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  chain.push(x);
  for (let k = chain.length - 1; k > lo; k--) {
    chain[k] = chain[k - 1];
  }
  chain[lo] = x;
  return count;
}

function mergeInsertionSort(a: number[]): number[] {
  const small: number[] = [];
  const large: number[] = [];
  const chain: number[] = [];
  for (let i = 0; i + 1 < a.length; i += 2) {
    small.push(Math.min(a[i], a[i + 1]));
    large.push(Math.max(a[i], a[i + 1]));
  }
  for (const x of large) {
    insertBefore(chain, x, chain.length);
  }
  // 入れる順番: 組の番号 0 / 2, 1 / 4, 3 / 10, 9, …, 5
  let from = 0;
  let to = 1;
  let width = 2;
  const partner = [...chain];
  while (from < small.length) {
    for (let k = Math.min(to, small.length) - 1; k >= from; k--) {
      const big = partner[k];
      const x = small[large.indexOf(big)];
      insertBefore(chain, x, chain.indexOf(big));
    }
    from = to;
    to += width;
    width = 2 * from - width + 2;
  }
  if (a.length % 2 === 1) {
    insertBefore(chain, a[a.length - 1], chain.length);
  }
  return chain;
}
```

```cpp
#include <algorithm>
#include <vector>

int insertBefore(std::vector<int>& chain, int x, int limit) {
    int lo = 0;
    int hi = limit;
    int count = 0;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        count++;
        if (chain[mid] < x) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    chain.push_back(x);
    for (int k = (int)chain.size() - 1; k > lo; k--) {
        chain[k] = chain[k - 1];
    }
    chain[lo] = x;
    return count;
}

std::vector<int> mergeInsertionSort(const std::vector<int>& a) {
    std::vector<int> small_;
    std::vector<int> large;
    std::vector<int> chain;
    for (int i = 0; i + 1 < (int)a.size(); i += 2) {
        small_.push_back(std::min(a[i], a[i + 1]));
        large.push_back(std::max(a[i], a[i + 1]));
    }
    for (int x : large) {
        insertBefore(chain, x, (int)chain.size());
    }
    // 入れる順番: 組の番号 0 / 2, 1 / 4, 3 / 10, 9, …, 5
    int from = 0;
    int to = 1;
    int width = 2;
    std::vector<int> partner = chain;
    while (from < (int)small_.size()) {
        for (int k = std::min(to, (int)small_.size()) - 1; k >= from; k--) {
            int big = partner[k];
            int x = small_[(int)(std::find(large.begin(), large.end(), big) - large.begin())];
            insertBefore(chain, x, (int)(std::find(chain.begin(), chain.end(), big) - chain.begin()));
        }
        from = to;
        to += width;
        width = 2 * from - width + 2;
    }
    if ((int)a.size() % 2 == 1) {
        insertBefore(chain, a[(int)a.size() - 1], (int)chain.size());
    }
    return chain;
}
```

```rust
fn insert_before(chain: &mut Vec<i32>, x: i32, limit: i32) -> i32 {
    let mut lo: i32 = 0;
    let mut hi = limit;
    let mut count: i32 = 0;
    while lo < hi {
        let mid = (lo + hi) / 2;
        count += 1;
        if chain[mid as usize] < x {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    chain.push(x);
    for k in (lo + 1..=chain.len() as i32 - 1).rev() {
        chain[k as usize] = chain[(k - 1) as usize];
    }
    chain[lo as usize] = x;
    count
}

fn merge_insertion_sort(a: &[i32]) -> Vec<i32> {
    let mut small: Vec<i32> = vec![];
    let mut large: Vec<i32> = vec![];
    let mut chain: Vec<i32> = vec![];
    let mut i: i32 = 0;
    while i + 1 < a.len() as i32 {
        small.push(a[i as usize].min(a[(i + 1) as usize]));
        large.push(a[i as usize].max(a[(i + 1) as usize]));
        i += 2;
    }
    for &x in &large {
        let limit = chain.len() as i32;
        insert_before(&mut chain, x, limit);
    }
    // 入れる順番: 組の番号 0 / 2, 1 / 4, 3 / 10, 9, …, 5
    let mut from: i32 = 0;
    let mut to: i32 = 1;
    let mut width: i32 = 2;
    let partner = chain.clone();
    while from < small.len() as i32 {
        for k in (from..=to.min(small.len() as i32) - 1).rev() {
            let big = partner[k as usize];
            let x = small[(large.iter().position(|v| *v == big).unwrap() as i32) as usize];
            let limit = chain.iter().position(|v| *v == big).unwrap() as i32;
            insert_before(&mut chain, x, limit);
        }
        from = to;
        to += width;
        width = 2 * from - width + 2;
    }
    if a.len() as i32 % 2 == 1 {
        let limit = chain.len() as i32;
        insert_before(&mut chain, a[(a.len() as i32 - 1) as usize], limit);
    }
    chain
}
```

```csharp
static int InsertBefore(List<int> chain, int x, int limit)
{
    int lo = 0;
    int hi = limit;
    int count = 0;
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        count++;
        if (chain[mid] < x)
        {
            lo = mid + 1;
        }
        else
        {
            hi = mid;
        }
    }
    chain.Add(x);
    for (int k = chain.Count - 1; k > lo; k--)
    {
        chain[k] = chain[k - 1];
    }
    chain[lo] = x;
    return count;
}

static List<int> MergeInsertionSort(List<int> a)
{
    var small = new List<int>();
    var large = new List<int>();
    var chain = new List<int>();
    for (int i = 0; i + 1 < a.Count; i += 2)
    {
        small.Add(Math.Min(a[i], a[i + 1]));
        large.Add(Math.Max(a[i], a[i + 1]));
    }
    foreach (int x in large)
    {
        InsertBefore(chain, x, chain.Count);
    }
    // 入れる順番: 組の番号 0 / 2, 1 / 4, 3 / 10, 9, …, 5
    int from = 0;
    int to = 1;
    int width = 2;
    var partner = new List<int>(chain);
    while (from < small.Count)
    {
        for (int k = Math.Min(to, small.Count) - 1; k >= from; k--)
        {
            int big = partner[k];
            int x = small[large.IndexOf(big)];
            InsertBefore(chain, x, chain.IndexOf(big));
        }
        from = to;
        to += width;
        width = 2 * from - width + 2;
    }
    if (a.Count % 2 == 1)
    {
        InsertBefore(chain, a[a.Count - 1], chain.Count);
    }
    return chain;
}
```
