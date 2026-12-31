---
name: BWT の逆変換
category: 文字列
subcategory: 接尾辞構造
complexity: O(n)
summary: BWT で並べ替えた文字列だけから、もとの文字列を戻す。
---

## 概要

並べ替えた後の文字しか残っていないのに、もとに戻せるのが BWT の不思議なところ。並べ替えると「先頭の列」になり、同じ文字どうしの順番は先頭の列と最後の列で変わらない。この対応をたどるだけで、後ろから 1 文字ずつ出てくる。

## 仕組み

1. 文字を並べ替えて、先頭の列を作る
2. 「最後の列の k 番目の a」=「先頭の列の k 番目の a」と対応させる
3. 終わりの印から始めて対応をたどり、文字を後ろから拾う

## 特性・トレードオフ

- **計算量**: 数えるだけなので O(n)
- **なぜ順番が変わらないか**: どちらも、後ろに続く文字列の順に並ぶから
- **使いどころ**: bzip2 の復元、FM インデックス

## 実装例

`inverseBwt("annb$aa")` の結果は `"banana$"`(図と同じ入力)。

```python
def inverse_bwt(last: str) -> str:
    n = len(last)
    order = list(range(n))
    order.sort(key=lambda i: ord(last[i]) * n + i)
    to = [0] * n
    for r in range(n):
        to[order[r]] = r
    out: list[str] = []
    row = last.index("$")
    for i in range(n):
        out.append(last[row])
        row = to[row]
    out.reverse()
    return "".join(out)
```

```typescript
function inverseBwt(last: string): string {
  const n = last.length;
  const order = Array.from({ length: n }, (_, i) => i);
  order.sort((x, y) => last[x].charCodeAt(0) * n + x - (last[y].charCodeAt(0) * n + y));
  const to = Array<number>(n).fill(0);
  for (let r = 0; r < n; r++) {
    to[order[r]] = r;
  }
  const out: string[] = [];
  let row = last.indexOf("$");
  for (let i = 0; i < n; i++) {
    out.push(last[row]);
    row = to[row];
  }
  out.reverse();
  return out.join("");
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

std::string inverseBwt(const std::string& last) {
    int n = (int)last.size();
    std::vector<int> order = range(n);
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return (int)last[x] * n + x < (int)last[y] * n + y; });
    std::vector<int> to(n, 0);
    for (int r = 0; r < n; r++) {
        to[order[r]] = r;
    }
    std::vector<char> out;
    int row = (int)(std::find(last.begin(), last.end(), '$') - last.begin());
    for (int i = 0; i < n; i++) {
        out.push_back(last[row]);
        row = to[row];
    }
    std::reverse(out.begin(), out.end());
    return std::string(out.begin(), out.end());
}
```

```rust
fn inverse_bwt(last: &str) -> String {
    let n = last.len() as i32;
    let mut order = (0..n).collect::<Vec<i32>>();
    order.sort_by_key(|&i| (last.as_bytes()[i as usize] as char) as i32 * n + i);
    let mut to = vec![0; n as usize];
    for r in 0..n {
        to[order[r as usize] as usize] = r;
    }
    let mut out: Vec<char> = vec![];
    let mut row = last.find('$').unwrap() as i32;
    for i in 0..n {
        out.push(last.as_bytes()[row as usize] as char);
        row = to[row as usize];
    }
    out.reverse();
    out.iter().collect::<String>()
}
```

```csharp
static string InverseBwt(string last)
{
    int n = last.Length;
    List<int> order = Enumerable.Range(0, n).ToList();
    order = order.OrderBy(i => (int)last[i] * n + i).ToList();
    List<int> to = Enumerable.Repeat(0, n).ToList();
    for (int r = 0; r < n; r++)
    {
        to[order[r]] = r;
    }
    var @out = new List<char>();
    int row = last.IndexOf('$');
    for (int i = 0; i < n; i++)
    {
        @out.Add(last[row]);
        row = to[row];
    }
    @out.Reverse();
    return string.Concat(@out);
}
```
