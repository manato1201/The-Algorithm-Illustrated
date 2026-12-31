---
name: 最短の共通超列
category: 動的計画法
subcategory: 数列・部分列
complexity: O(mn)
summary: "2 つの文字列を両方とも部分列として含む、最も短い文字列を作る。"
---

## 概要

最長共通部分列の裏返し。共通の文字は 1 回だけ書き、違う文字は両方書けばよいので、共通部分が長いほど短くまとまる。2 つの版の両方の変更を残す、という差分の考え方にも通じる。

## 仕組み

1. 最長共通部分列の表を作る
2. 右下から逆にたどり、同じ文字なら 1 回だけ書いて斜めへ
3. 違うなら、表の大きい方へ進みながら、その文字を書く
4. 最後に逆順にする

## 特性・トレードオフ

- **長さ**: m + n − 最長共通部分列の長さ
- **計算量**: 表を作る O(mn)
- **3 本以上**: 本数が増えると、とたんに難しくなる(NP 困難)

## 実装例

`supersequence("ABCBDAB","BDCABA")` の結果は `"ABDCABDAB"`(図と同じ入力)。

```python
def supersequence(a: str, b: str) -> str:
    m = len(a)
    n = len(b)
    len_ = [[0] * (n + 1) for _ in range(m + 1)]
    for r in range(1, m + 1):
        for c in range(1, n + 1):
            len_[r][c] = len_[r - 1][c - 1] + 1 if a[r - 1] == b[c - 1] else max(len_[r - 1][c], len_[r][c - 1])
    out: list[str] = []
    i = m
    j = n
    while i > 0 or j > 0:
        if i > 0 and j > 0 and a[i - 1] == b[j - 1]:
            out.append(a[i - 1])
            i -= 1
            j -= 1
        elif j == 0 or i > 0 and len_[i - 1][j] >= len_[i][j - 1]:
            out.append(a[i - 1])
            i -= 1
        else:
            out.append(b[j - 1])
            j -= 1
    out.reverse()
    return "".join(out)
```

```typescript
function supersequence(a: string, b: string): string {
  const m = a.length;
  const n = b.length;
  const len = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));
  for (let r = 1; r <= m; r++) {
    for (let c = 1; c <= n; c++) {
      len[r][c] = a[r - 1] === b[c - 1] ? len[r - 1][c - 1] + 1 : Math.max(len[r - 1][c], len[r][c - 1]);
    }
  }
  const out: string[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      out.push(a[i - 1]);
      i--;
      j--;
    } else if (j === 0 || i > 0 && len[i - 1][j] >= len[i][j - 1]) {
      out.push(a[i - 1]);
      i--;
    } else {
      out.push(b[j - 1]);
      j--;
    }
  }
  out.reverse();
  return out.join("");
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::string supersequence(const std::string& a, const std::string& b) {
    int m = (int)a.size();
    int n = (int)b.size();
    std::vector<std::vector<int>> len(m + 1, std::vector<int>(n + 1, 0));
    for (int r = 1; r <= m; r++) {
        for (int c = 1; c <= n; c++) {
            len[r][c] = a[r - 1] == b[c - 1] ? len[r - 1][c - 1] + 1 : std::max(len[r - 1][c], len[r][c - 1]);
        }
    }
    std::vector<char> out;
    int i = m;
    int j = n;
    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && a[i - 1] == b[j - 1]) {
            out.push_back(a[i - 1]);
            i--;
            j--;
        } else if (j == 0 || i > 0 && len[i - 1][j] >= len[i][j - 1]) {
            out.push_back(a[i - 1]);
            i--;
        } else {
            out.push_back(b[j - 1]);
            j--;
        }
    }
    std::reverse(out.begin(), out.end());
    return std::string(out.begin(), out.end());
}
```

```rust
fn supersequence(a: &str, b: &str) -> String {
    let m = a.len() as i32;
    let n = b.len() as i32;
    let mut len = vec![vec![0; (n + 1) as usize]; (m + 1) as usize];
    for r in 1..=m {
        for c in 1..=n {
            len[r as usize][c as usize] = if a.as_bytes()[(r - 1) as usize] as char == b.as_bytes()[(c - 1) as usize] as char { len[(r - 1) as usize][(c - 1) as usize] + 1 } else { len[(r - 1) as usize][c as usize].max(len[r as usize][(c - 1) as usize]) };
        }
    }
    let mut out: Vec<char> = vec![];
    let mut i = m;
    let mut j = n;
    while i > 0 || j > 0 {
        if i > 0 && j > 0 && a.as_bytes()[(i - 1) as usize] as char == b.as_bytes()[(j - 1) as usize] as char {
            out.push(a.as_bytes()[(i - 1) as usize] as char);
            i -= 1;
            j -= 1;
        } else if j == 0 || i > 0 && len[(i - 1) as usize][j as usize] >= len[i as usize][(j - 1) as usize] {
            out.push(a.as_bytes()[(i - 1) as usize] as char);
            i -= 1;
        } else {
            out.push(b.as_bytes()[(j - 1) as usize] as char);
            j -= 1;
        }
    }
    out.reverse();
    out.iter().collect::<String>()
}
```

```csharp
static string Supersequence(string a, string b)
{
    int m = a.Length;
    int n = b.Length;
    List<List<int>> len = Enumerable.Range(0, m + 1).Select(_ => Enumerable.Repeat(0, n + 1).ToList()).ToList();
    for (int r = 1; r <= m; r++)
    {
        for (int c = 1; c <= n; c++)
        {
            len[r][c] = a[r - 1] == b[c - 1] ? len[r - 1][c - 1] + 1 : Math.Max(len[r - 1][c], len[r][c - 1]);
        }
    }
    var @out = new List<char>();
    int i = m;
    int j = n;
    while (i > 0 || j > 0)
    {
        if (i > 0 && j > 0 && a[i - 1] == b[j - 1])
        {
            @out.Add(a[i - 1]);
            i--;
            j--;
        }
        else if (j == 0 || i > 0 && len[i - 1][j] >= len[i][j - 1])
        {
            @out.Add(a[i - 1]);
            i--;
        }
        else
        {
            @out.Add(b[j - 1]);
            j--;
        }
    }
    @out.Reverse();
    return string.Concat(@out);
}
```
