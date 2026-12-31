---
name: オープンリーディングフレーム探索
category: バイオインフォマティクス
subcategory: 配列アラインメント
complexity: O(n)
summary: "3 文字ずつの読み方を 3 通り試し、開始から終止までの長い区間を、遺伝子の候補として取り出す。"
---

## 概要

DNA は 3 文字で 1 つのアミノ酸を表すが、区切りの印はない。どこから数えるかで 3 通りの読み方がある。でたらめな並びなら終わりの印がすぐに現れるので、「終わりなしで長く続く」区間は、本物の遺伝子の可能性が高い。

## 仕組み

1. 読み始めを 0・1・2 文字ずらした 3 通りで読む
2. ATG(開始)を見つけたら、そこから数え始める
3. TAA・TAG・TGA(終止)が来たら、そこまでを候補とする

## 特性・トレードオフ

- **計算量**: 配列の長さに比例
- **実際には**: 逆向きの鎖も調べるので、全部で 6 通り

## 実装例

`findOrf("CATGGCATAACTGATGTTTCCCTGA")` の結果は `[[1,10],[13,25]]`(図と同じ入力)。

```python
def find_orf(s: str) -> list[list[int]]:
    a = list(s)
    n = len(a)
    out: list[list[int]] = []
    for frame in range(3):
        start = -1
        i = frame
        while i + 3 <= n:
            c = "".join(a[i:i + 3])
            stop = c == "TAA" or c == "TAG" or c == "TGA"
            if c == "ATG" and start < 0:
                start = i
            if stop and start >= 0:
                out.append([start, i + 3])
                start = -1
            i += 3
    out.sort(key=lambda p: p[0])
    return out
```

```typescript
function findOrf(s: string): number[][] {
  const a = [...s];
  const n = a.length;
  const out: number[][] = [];
  for (let frame = 0; frame < 3; frame++) {
    let start = -1;
    for (let i = frame; i + 3 <= n; i += 3) {
      const c = a.slice(i, i + 3).join("");
      const stop = c === "TAA" || c === "TAG" || c === "TGA";
      if (c === "ATG" && start < 0) {
        start = i;
      }
      if (stop && start >= 0) {
        out.push([start, i + 3]);
        start = -1;
      }
    }
  }
  out.sort((x, y) => x[0] - y[0]);
  return out;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::vector<std::vector<int>> findOrf(const std::string& s) {
    std::vector<char> a = std::vector<char>(s.begin(), s.end());
    int n = (int)a.size();
    std::vector<std::vector<int>> out;
    for (int frame = 0; frame < 3; frame++) {
        int start = -1;
        for (int i = frame; i + 3 <= n; i += 3) {
            std::string c = std::string(a.begin() + i, a.begin() + (i + 3));
            bool stop = c == "TAA" || c == "TAG" || c == "TGA";
            if (c == "ATG" && start < 0) {
                start = i;
            }
            if (stop && start >= 0) {
                out.push_back(std::vector<int>{start, i + 3});
                start = -1;
            }
        }
    }
    std::stable_sort(out.begin(), out.end(), [&](const auto& x, const auto& y) { return x[0] < y[0]; });
    return out;
}
```

```rust
fn find_orf(s: &str) -> Vec<Vec<i32>> {
    let a = s.chars().collect::<Vec<char>>();
    let n = a.len() as i32;
    let mut out: Vec<Vec<i32>> = vec![];
    for frame in 0..3 {
        let mut start: i32 = -1;
        let mut i = frame;
        while i + 3 <= n {
            let c = a[i as usize..(i + 3) as usize].to_vec().iter().collect::<String>();
            let stop = c == "TAA" || c == "TAG" || c == "TGA";
            if c == "ATG" && start < 0 {
                start = i;
            }
            if stop && start >= 0 {
                out.push(vec![start, i + 3]);
                start = -1;
            }
            i += 3;
        }
    }
    out.sort_by_key(|p| p[0]);
    out
}
```

```csharp
static List<List<int>> FindOrf(string s)
{
    List<char> a = s.ToList();
    int n = a.Count;
    var @out = new List<List<int>>();
    for (int frame = 0; frame < 3; frame++)
    {
        int start = -1;
        for (int i = frame; i + 3 <= n; i += 3)
        {
            string c = string.Concat(a.GetRange(i, i + 3 - i));
            bool stop = c == "TAA" || c == "TAG" || c == "TGA";
            if (c == "ATG" && start < 0)
            {
                start = i;
            }
            if (stop && start >= 0)
            {
                @out.Add(new List<int> { start, i + 3 });
                start = -1;
            }
        }
    }
    @out = @out.OrderBy(p => p[0]).ToList();
    return @out;
}
```
