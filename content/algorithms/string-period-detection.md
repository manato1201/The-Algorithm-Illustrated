---
name: 文字列の周期
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)
summary: 文字列が同じかたまりの繰り返しでできているか、最も短いかたまりを求める。
---

## 概要

KMP 法の失敗関数は「先頭と末尾が何文字同じか」を表す。先頭と末尾が重なるほど長く同じなら、その差の長さで繰り返している。探索のための表が、そのまま繰り返しの検査に使える、うれしい副産物。

## 仕組み

1. 失敗関数(先頭と末尾の一致の長さ)を作る
2. 周期の候補 p = 長さ − 最後の一致の長さ
3. 長さが p で割り切れれば、p 文字の繰り返し

## 特性・トレードオフ

- **計算量**: 失敗関数を作る O(n)
- **割り切れないとき**: 全体の繰り返しではないが、p ごとに同じ文字が並ぶ

## 実装例

`period("abcabcabcabc")` の結果は `3`(図と同じ入力)。

```python
def period(s: str) -> int:
    n = len(s)
    same = [0] * n
    k = 0
    for i in range(1, n):
        while k > 0 and s[i] != s[k]:
            k = same[k - 1]
        if s[i] == s[k]:
            k += 1
        same[i] = k
    p = n - same[n - 1]
    return p if n % p == 0 else n
```

```typescript
function period(s: string): number {
  const n = s.length;
  const same = Array<number>(n).fill(0);
  let k = 0;
  for (let i = 1; i < n; i++) {
    while (k > 0 && s[i] !== s[k]) {
      k = same[k - 1];
    }
    if (s[i] === s[k]) {
      k++;
    }
    same[i] = k;
  }
  const p = n - same[n - 1];
  return n % p === 0 ? p : n;
}
```

```cpp
#include <string>
#include <vector>

int period(const std::string& s) {
    int n = (int)s.size();
    std::vector<int> same(n, 0);
    int k = 0;
    for (int i = 1; i < n; i++) {
        while (k > 0 && s[i] != s[k]) {
            k = same[k - 1];
        }
        if (s[i] == s[k]) {
            k++;
        }
        same[i] = k;
    }
    int p = n - same[n - 1];
    return n % p == 0 ? p : n;
}
```

```rust
fn period(s: &str) -> i32 {
    let n = s.len() as i32;
    let mut same = vec![0; n as usize];
    let mut k: i32 = 0;
    for i in 1..n {
        while k > 0 && s.as_bytes()[i as usize] as char != s.as_bytes()[k as usize] as char {
            k = same[(k - 1) as usize];
        }
        if s.as_bytes()[i as usize] as char == s.as_bytes()[k as usize] as char {
            k += 1;
        }
        same[i as usize] = k;
    }
    let p = n - same[(n - 1) as usize];
    if n % p == 0 { p } else { n }
}
```

```csharp
static int Period(string s)
{
    int n = s.Length;
    List<int> same = Enumerable.Repeat(0, n).ToList();
    int k = 0;
    for (int i = 1; i < n; i++)
    {
        while (k > 0 && s[i] != s[k])
        {
            k = same[k - 1];
        }
        if (s[i] == s[k])
        {
            k++;
        }
        same[i] = k;
    }
    int p = n - same[n - 1];
    return n % p == 0 ? p : n;
}
```
