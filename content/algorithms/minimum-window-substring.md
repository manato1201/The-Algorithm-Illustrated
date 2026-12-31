---
name: 必要な文字を含む最短の窓
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)
summary: 決まった文字を全部含む、最も短い部分文字列を見つける。
---

## 概要

右端を進めて「全部そろう」まで広げ、そろったら左端を縮められるだけ縮める。広げる・縮めるを交互に行えば、どちらの端も右にしか動かない。足りない文字の数を 1 つ持つだけで、そろったかどうかがすぐ分かる。

## 仕組み

1. 必要な文字の数を数えておく
2. 右端を進め、必要な文字が入ったら不足を減らす
3. 不足が 0 なら、左端を縮めながら最短を記録する

## 特性・トレードオフ

- **計算量**: O(n)
- **コツ**: 文字ごとの数と、不足の合計の 2 つを持つ

## 実装例

`minWindow("adobecodebanc","abc")` の結果は `"banc"`(図と同じ入力)。

```python
def min_window(s: str, need: str) -> str:
    want = [0] * 128
    for c in need:
        want[ord(c)] += 1
    lack = len(need)
    left = 0
    from_ = 0
    best = 10**9
    for i in range(len(s)):
        if want[ord(s[i])] > 0:
            lack -= 1
        want[ord(s[i])] -= 1
        while lack == 0:
            if i - left + 1 < best:
                best = i - left + 1
                from_ = left
            want[ord(s[left])] += 1
            if want[ord(s[left])] > 0:
                lack += 1
            left += 1
    return s[from_:from_ + best] if best < 10**9 else ""
```

```typescript
function minWindow(s: string, need: string): string {
  const want = Array<number>(128).fill(0);
  for (const c of need) {
    want[c.charCodeAt(0)]++;
  }
  let lack = need.length;
  let left = 0;
  let from = 0;
  let best = 1e9;
  for (let i = 0; i < s.length; i++) {
    if (want[s[i].charCodeAt(0)] > 0) {
      lack--;
    }
    want[s[i].charCodeAt(0)]--;
    while (lack === 0) {
      if (i - left + 1 < best) {
        best = i - left + 1;
        from = left;
      }
      want[s[left].charCodeAt(0)]++;
      if (want[s[left].charCodeAt(0)] > 0) {
        lack++;
      }
      left++;
    }
  }
  return best < 1e9 ? s.slice(from, from + best) : "";
}
```

```cpp
#include <string>
#include <vector>

std::string minWindow(const std::string& s, const std::string& need) {
    std::vector<int> want(128, 0);
    for (char c : need) {
        want[(int)c]++;
    }
    int lack = (int)need.size();
    int left = 0;
    int from = 0;
    int best = 1000000000;
    for (int i = 0; i < (int)s.size(); i++) {
        if (want[(int)s[i]] > 0) {
            lack--;
        }
        want[(int)s[i]]--;
        while (lack == 0) {
            if (i - left + 1 < best) {
                best = i - left + 1;
                from = left;
            }
            want[(int)s[left]]++;
            if (want[(int)s[left]] > 0) {
                lack++;
            }
            left++;
        }
    }
    return best < 1000000000 ? s.substr(from, from + best - from) : "";
}
```

```rust
fn min_window(s: &str, need: &str) -> String {
    let mut want = vec![0; 128];
    for c in need.chars() {
        want[(c as i32) as usize] += 1;
    }
    let mut lack = need.len() as i32;
    let mut left: i32 = 0;
    let mut from: i32 = 0;
    let mut best = 1_000_000_000;
    for i in 0..s.len() as i32 {
        if want[((s.as_bytes()[i as usize] as char) as i32) as usize] > 0 {
            lack -= 1;
        }
        want[((s.as_bytes()[i as usize] as char) as i32) as usize] -= 1;
        while lack == 0 {
            if i - left + 1 < best {
                best = i - left + 1;
                from = left;
            }
            want[((s.as_bytes()[left as usize] as char) as i32) as usize] += 1;
            if want[((s.as_bytes()[left as usize] as char) as i32) as usize] > 0 {
                lack += 1;
            }
            left += 1;
        }
    }
    if best < 1_000_000_000 { s[from as usize..(from + best) as usize].to_string() } else { "".to_string() }
}
```

```csharp
static string MinWindow(string s, string need)
{
    List<int> want = Enumerable.Repeat(0, 128).ToList();
    foreach (char c in need)
    {
        want[(int)c]++;
    }
    int lack = need.Length;
    int left = 0;
    int from = 0;
    int best = 1_000_000_000;
    for (int i = 0; i < s.Length; i++)
    {
        if (want[(int)s[i]] > 0)
        {
            lack--;
        }
        want[(int)s[i]]--;
        while (lack == 0)
        {
            if (i - left + 1 < best)
            {
                best = i - left + 1;
                from = left;
            }
            want[(int)s[left]]++;
            if (want[(int)s[left]] > 0)
            {
                lack++;
            }
            left++;
        }
    }
    return best < 1_000_000_000 ? s.Substring(from, from + best - from) : "";
}
```
