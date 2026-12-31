---
name: 倍々法による接尾辞配列
category: 文字列
subcategory: 接尾辞構造
complexity: O(n log² n)
summary: 先頭 1, 2, 4, 8 文字…と倍にしながら、接尾辞を並べ替える。
---

## 概要

接尾辞をそのまま並べ替えると、長い文字列の比較が重い。先頭 k 文字の順位が分かっていれば、2k 文字の比較は「前半の順位」と「後半の順位」の 2 つの数を比べるだけでよい。1990 年の接尾辞配列の論文で使われた考え方。

## 仕組み

1. 1 文字目の文字で順位を付ける
2. (自分の順位, k 文字先の順位)の組で並べ替える
3. k を倍にし、順位が全部違うものになったら終わり

## 特性・トレードオフ

- **計算量**: 並べ替えを log n 回。基数ソートなら全体で O(n log n)
- **覚えること**: 接尾辞そのものではなく、番号と順位だけ
- **もっと速い方法**: SA-IS 法なら O(n)

## 実装例

`suffixArray("abracadabra")` の結果は `[10,7,0,3,5,8,1,4,6,9,2]`(図と同じ入力)。

```python
def suffix_array(s: str) -> list[int]:
    n = len(s)
    sa = list(range(n))
    rank: list[int] = []
    for c in s:
        rank.append(ord(c))
    k = 1
    while k < 2 * n:
        # 前半と後半の順位を 1 つの数にまとめて比べる
        key: list[int] = []
        for i in range(n):
            key.append(rank[i] * 1000 + (rank[i + k] + 1 if i + k < n else 0))
        sa.sort(key=lambda i: key[i])
        next_ = [0] * n
        for i in range(1, n):
            next_[sa[i]] = next_[sa[i - 1]] + (0 if key[sa[i]] == key[sa[i - 1]] else 1)
        rank = next_
        if rank[sa[n - 1]] == n - 1:
            break
        k *= 2
    return sa
```

```typescript
function suffixArray(s: string): number[] {
  const n = s.length;
  const sa = Array.from({ length: n }, (_, i) => i);
  let rank: number[] = [];
  for (const c of s) {
    rank.push(c.charCodeAt(0));
  }
  for (let k = 1; k < 2 * n; k *= 2) {
    // 前半と後半の順位を 1 つの数にまとめて比べる
    const key: number[] = [];
    for (let i = 0; i < n; i++) {
      key.push(rank[i] * 1000 + (i + k < n ? rank[i + k] + 1 : 0));
    }
    sa.sort((x, y) => key[x] - key[y]);
    const next = Array<number>(n).fill(0);
    for (let i = 1; i < n; i++) {
      next[sa[i]] = next[sa[i - 1]] + (key[sa[i]] === key[sa[i - 1]] ? 0 : 1);
    }
    rank = next;
    if (rank[sa[n - 1]] === n - 1) {
      break;
    }
  }
  return sa;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <string>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> suffixArray(const std::string& s) {
    int n = (int)s.size();
    std::vector<int> sa = range(n);
    std::vector<int> rank;
    for (char c : s) {
        rank.push_back((int)c);
    }
    for (int k = 1; k < 2 * n; k *= 2) {
        // 前半と後半の順位を 1 つの数にまとめて比べる
        std::vector<int> key;
        for (int i = 0; i < n; i++) {
            key.push_back(rank[i] * 1000 + (i + k < n ? rank[i + k] + 1 : 0));
        }
        std::stable_sort(sa.begin(), sa.end(), [&](const auto& x, const auto& y) { return key[x] < key[y]; });
        std::vector<int> next(n, 0);
        for (int i = 1; i < n; i++) {
            next[sa[i]] = next[sa[i - 1]] + (key[sa[i]] == key[sa[i - 1]] ? 0 : 1);
        }
        rank = next;
        if (rank[sa[n - 1]] == n - 1) {
            break;
        }
    }
    return sa;
}
```

```rust
fn suffix_array(s: &str) -> Vec<i32> {
    let n = s.len() as i32;
    let mut sa = (0..n).collect::<Vec<i32>>();
    let mut rank: Vec<i32> = vec![];
    for c in s.chars() {
        rank.push(c as i32);
    }
    let mut k: i32 = 1;
    while k < 2 * n {
        // 前半と後半の順位を 1 つの数にまとめて比べる
        let mut key: Vec<i32> = vec![];
        for i in 0..n {
            key.push(rank[i as usize] * 1000 + (if i + k < n { rank[(i + k) as usize] + 1 } else { 0 }));
        }
        sa.sort_by_key(|&i| key[i as usize]);
        let mut next = vec![0; n as usize];
        for i in 1..n {
            next[sa[i as usize] as usize] = next[sa[(i - 1) as usize] as usize] + (if key[sa[i as usize] as usize] == key[sa[(i - 1) as usize] as usize] { 0 } else { 1 });
        }
        rank = next.clone();
        if rank[sa[(n - 1) as usize] as usize] == n - 1 {
            break;
        }
        k *= 2;
    }
    sa
}
```

```csharp
static List<int> SuffixArray(string s)
{
    int n = s.Length;
    List<int> sa = Enumerable.Range(0, n).ToList();
    var rank = new List<int>();
    foreach (char c in s)
    {
        rank.Add((int)c);
    }
    for (int k = 1; k < 2 * n; k *= 2)
    {
        // 前半と後半の順位を 1 つの数にまとめて比べる
        var key = new List<int>();
        for (int i = 0; i < n; i++)
        {
            key.Add(rank[i] * 1000 + (i + k < n ? rank[i + k] + 1 : 0));
        }
        sa = sa.OrderBy(i => key[i]).ToList();
        List<int> next = Enumerable.Repeat(0, n).ToList();
        for (int i = 1; i < n; i++)
        {
            next[sa[i]] = next[sa[i - 1]] + (key[sa[i]] == key[sa[i - 1]] ? 0 : 1);
        }
        rank = next;
        if (rank[sa[n - 1]] == n - 1)
        {
            break;
        }
    }
    return sa;
}
```
