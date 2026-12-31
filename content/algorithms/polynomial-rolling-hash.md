---
name: 部分文字列のハッシュ比較
category: 文字列
subcategory: パターンマッチング
complexity: 準備 O(n)、比較 O(1)
summary: 先頭からのハッシュ値を表にし、どの部分文字列どうしも一瞬で比べる。
---

## 概要

長い文字列の 2 か所が同じかを何度も聞かれるとき、毎回比べるのは重い。文字列を大きな位取りの数と見て、先頭からの値を累積しておけば、引き算だけで好きな部分の値が出る。累積和の文字列版と言える。

## 仕組み

1. h[i] = 先頭 i 文字を位取りの数と見た値の余り
2. 部分 [l, r) の値は h[r] − h[l] × 底^(r−l)
3. 値が違えば必ず違う文字列。同じなら、ほぼ確実に同じ

## 特性・トレードオフ

- **計算量**: 1 回の比較が O(1)
- **ぶつかり**: 違う文字列が同じ値になることがある。大きな素数を使って減らす
- **組み合わせ**: 二分探索と合わせると、共通の長さが O(log n)

## 実装例

`hashCompare("abracadabra",[[0,7,4],[1,8,3],[0,3,3],[2,9,2]])` の結果は `[true,true,false,true]`(図と同じ入力)。

```python
def hash_compare(s: str, asks: list[list[int]]) -> list[bool]:
    p = 1000003
    base = 131
    h = [0]
    pw = [1]
    for c in s:
        h.append((h[len(h) - 1] * base + ord(c)) % p)
        pw.append(pw[len(pw) - 1] * base % p)
    out: list[bool] = []
    for a, b, len_ in asks:
        x = (h[a + len_] - h[a] * pw[len_]) % p
        y = (h[b + len_] - h[b] * pw[len_]) % p
        out.append(x == y)
    return out
```

```typescript
function hashCompare(s: string, asks: number[][]): boolean[] {
  const p = 1000003;
  const base = 131;
  const h: number[] = [0];
  const pw: number[] = [1];
  for (const c of s) {
    h.push((h[h.length - 1] * base + c.charCodeAt(0)) % p);
    pw.push(pw[pw.length - 1] * base % p);
  }
  const out: boolean[] = [];
  for (const [a, b, len] of asks) {
    const x = (((h[a + len] - h[a] * pw[len]) % p) + p) % p;
    const y = (((h[b + len] - h[b] * pw[len]) % p) + p) % p;
    out.push(x === y);
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<bool> hashCompare(const std::string& s, const std::vector<std::vector<long long>>& asks) {
    long long p = 1000003;
    long long base = 131;
    std::vector<long long> h = {0};
    std::vector<long long> pw = {1};
    for (char c : s) {
        h.push_back((h[(long long)h.size() - 1] * base + (long long)c) % p);
        pw.push_back(pw[(long long)pw.size() - 1] * base % p);
    }
    std::vector<bool> out;
    for (const auto& item : asks) {
        long long a = item[0], b = item[1], len = item[2];
        long long x = ((h[a + len] - h[a] * pw[len]) % p + p) % p;
        long long y = ((h[b + len] - h[b] * pw[len]) % p + p) % p;
        out.push_back(x == y);
    }
    return out;
}
```

```rust
fn hash_compare(s: &str, asks: &[Vec<i64>]) -> Vec<bool> {
    let p = 1000003;
    let base = 131;
    let mut h = vec![0];
    let mut pw = vec![1];
    for c in s.chars() {
        h.push((h[(h.len() as i64 - 1) as usize] * base + c as i64) % p);
        pw.push(pw[(pw.len() as i64 - 1) as usize] * base % p);
    }
    let mut out: Vec<bool> = vec![];
    for item in asks {
        let (a, b, len) = (item[0], item[1], item[2]);
        let x = (h[(a + len) as usize] - h[a as usize] * pw[len as usize]).rem_euclid(p);
        let y = (h[(b + len) as usize] - h[b as usize] * pw[len as usize]).rem_euclid(p);
        out.push(x == y);
    }
    out
}
```

```csharp
static List<bool> HashCompare(string s, List<List<long>> asks)
{
    long p = 1000003;
    long @base = 131;
    var h = new List<long> { 0 };
    var pw = new List<long> { 1 };
    foreach (char c in s)
    {
        h.Add((h[(int)(h.Count - 1)] * @base + (long)c) % p);
        pw.Add(pw[(int)(pw.Count - 1)] * @base % p);
    }
    var @out = new List<bool>();
    foreach (var item in asks)
    {
        long a = item[0], b = item[1], len = item[2];
        long x = ((h[(int)(a + len)] - h[(int)a] * pw[(int)len]) % p + p) % p;
        long y = ((h[(int)(b + len)] - h[(int)b] * pw[(int)len]) % p + p) % p;
        @out.Add(x == y);
    }
    return @out;
}
```
