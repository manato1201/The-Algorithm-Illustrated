---
name: 笠井のアルゴリズム
category: 文字列
subcategory: 接尾辞構造
complexity: O(n)
summary: 接尾辞配列から、となりどうしの共通の長さ(LCP)を線形時間で求める。
---

## 概要

となりどうしを毎回頭から比べると O(n²) かかる。もとの文字列で 1 つ右の接尾辞に移ると、共通の長さは 1 しか減らない。前の結果から 1 引いたところから比べ始めれば、全体で文字数の 2 倍ほどで済む。

## 仕組み

1. 接尾辞ごとの順位を調べる
2. もとの文字列の左から順に、1 つ前の順位の接尾辞と比べる
3. 共通の長さ h を記録し、次へ移るときに h を 1 減らす

## 特性・トレードオフ

- **計算量**: h は増えても合計 n、減るのも 1 ずつなので O(n)
- **使いどころ**: 最も長い繰り返し、違う部分文字列の数

## 実装例

`kasai("banana",[5,3,1,0,4,2])` の結果は `[0,1,3,0,0,2]`(図と同じ入力)。

```python
def kasai(s: str, sa: list[int]) -> list[int]:
    n = len(s)
    rank = [0] * n
    lcp = [0] * n
    for i in range(n):
        rank[sa[i]] = i
    h = 0
    for i in range(n):
        if rank[i] == 0:
            h = 0
            continue
        j = sa[rank[i] - 1]
        while i + h < n and j + h < n and s[i + h] == s[j + h]:
            h += 1
        lcp[rank[i]] = h
        if h > 0:
            h -= 1
    return lcp
```

```typescript
function kasai(s: string, sa: number[]): number[] {
  const n = s.length;
  const rank = Array<number>(n).fill(0);
  const lcp = Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    rank[sa[i]] = i;
  }
  let h = 0;
  for (let i = 0; i < n; i++) {
    if (rank[i] === 0) {
      h = 0;
      continue;
    }
    const j = sa[rank[i] - 1];
    while (i + h < n && j + h < n && s[i + h] === s[j + h]) {
      h++;
    }
    lcp[rank[i]] = h;
    if (h > 0) {
      h--;
    }
  }
  return lcp;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> kasai(const std::string& s, const std::vector<int>& sa) {
    int n = (int)s.size();
    std::vector<int> rank(n, 0);
    std::vector<int> lcp(n, 0);
    for (int i = 0; i < n; i++) {
        rank[sa[i]] = i;
    }
    int h = 0;
    for (int i = 0; i < n; i++) {
        if (rank[i] == 0) {
            h = 0;
            continue;
        }
        int j = sa[rank[i] - 1];
        while (i + h < n && j + h < n && s[i + h] == s[j + h]) {
            h++;
        }
        lcp[rank[i]] = h;
        if (h > 0) {
            h--;
        }
    }
    return lcp;
}
```

```rust
fn kasai(s: &str, sa: &[i32]) -> Vec<i32> {
    let n = s.len() as i32;
    let mut rank = vec![0; n as usize];
    let mut lcp = vec![0; n as usize];
    for i in 0..n {
        rank[sa[i as usize] as usize] = i;
    }
    let mut h: i32 = 0;
    for i in 0..n {
        if rank[i as usize] == 0 {
            h = 0;
            continue;
        }
        let j = sa[(rank[i as usize] - 1) as usize];
        while i + h < n && j + h < n && s.as_bytes()[(i + h) as usize] as char == s.as_bytes()[(j + h) as usize] as char {
            h += 1;
        }
        lcp[rank[i as usize] as usize] = h;
        if h > 0 {
            h -= 1;
        }
    }
    lcp
}
```

```csharp
static List<int> Kasai(string s, List<int> sa)
{
    int n = s.Length;
    List<int> rank = Enumerable.Repeat(0, n).ToList();
    List<int> lcp = Enumerable.Repeat(0, n).ToList();
    for (int i = 0; i < n; i++)
    {
        rank[sa[i]] = i;
    }
    int h = 0;
    for (int i = 0; i < n; i++)
    {
        if (rank[i] == 0)
        {
            h = 0;
            continue;
        }
        int j = sa[rank[i] - 1];
        while (i + h < n && j + h < n && s[i + h] == s[j + h])
        {
            h++;
        }
        lcp[rank[i]] = h;
        if (h > 0)
        {
            h--;
        }
    }
    return lcp;
}
```
