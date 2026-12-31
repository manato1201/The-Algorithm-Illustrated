---
name: 置きかえで同じになる文字列
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(文字数)
summary: 文字を 1 対 1 に置きかえるだけで同じになるかを、「前に出た場所」が一致し続けるかどうかで調べる。
---

## 概要

「egg」と「add」は、e を a に、g を d に替えれば同じになる。置きかえの表を両方向に持てば調べられるが、もっと簡単な見方がある。それぞれの文字が「最後に出た場所」を比べれば、形が同じかどうかだけが残る。暗号の文で、同じ言葉らしい所を探すときにも使われた考え。

## 仕組み

1. それぞれの文字について、最後に出た場所を覚える
2. 同じ番号の 2 文字の「最後に出た場所」を比べる
3. 違えば、形が違う
4. 最後まで同じなら、1 対 1 で置きかえられる

## 特性・トレードオフ

- **片方向だけの表では**: 2 つの文字が同じ文字になるのを見落とす

## 実装例

`isomorphic([["paper","title"],["foobar","bazaar"],["egg","add"]])` の結果は `[1,0,1]`(図と同じ入力)。

```python
def isomorphic(pairs: list[list[str]]) -> list[int]:
    out: list[int] = []
    for a, b in pairs:
        x = [-1] * 26
        y = [-1] * 26
        same = 1
        for i in range(len(a)):
            p = x[ord(a[i]) - 97]
            q = y[ord(b[i]) - 97]
            if p != q:
                same = 0
            if same == 0:
                break
            x[ord(a[i]) - 97] = i
            y[ord(b[i]) - 97] = i
        out.append(same)
    return out
```

```typescript
function isomorphic(pairs: string[][]): number[] {
  const out: number[] = [];
  for (const [a, b] of pairs) {
    const x = Array<number>(26).fill(-1);
    const y = Array<number>(26).fill(-1);
    let same = 1;
    for (let i = 0; i < a.length; i++) {
      const p = x[a[i].charCodeAt(0) - 97];
      const q = y[b[i].charCodeAt(0) - 97];
      if (p !== q) {
        same = 0;
      }
      if (same === 0) {
        break;
      }
      x[a[i].charCodeAt(0) - 97] = i;
      y[b[i].charCodeAt(0) - 97] = i;
    }
    out.push(same);
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> isomorphic(const std::vector<std::vector<std::string>>& pairs) {
    std::vector<int> out;
    for (const auto& item : pairs) {
        std::string a = item[0], b = item[1];
        std::vector<int> x(26, -1);
        std::vector<int> y(26, -1);
        int same = 1;
        for (int i = 0; i < (int)a.size(); i++) {
            int p = x[(int)a[i] - 97];
            int q = y[(int)b[i] - 97];
            if (p != q) {
                same = 0;
            }
            if (same == 0) {
                break;
            }
            x[(int)a[i] - 97] = i;
            y[(int)b[i] - 97] = i;
        }
        out.push_back(same);
    }
    return out;
}
```

```rust
fn isomorphic(pairs: &[Vec<String>]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for item in pairs {
        let (a, b) = (item[0].clone(), item[1].clone());
        let mut x = vec![-1; 26];
        let mut y = vec![-1; 26];
        let mut same: i32 = 1;
        for i in 0..a.len() as i32 {
            let p = x[((a.as_bytes()[i as usize] as char) as i32 - 97) as usize];
            let q = y[((b.as_bytes()[i as usize] as char) as i32 - 97) as usize];
            if p != q {
                same = 0;
            }
            if same == 0 {
                break;
            }
            x[((a.as_bytes()[i as usize] as char) as i32 - 97) as usize] = i;
            y[((b.as_bytes()[i as usize] as char) as i32 - 97) as usize] = i;
        }
        out.push(same);
    }
    out
}
```

```csharp
static List<int> Isomorphic(List<List<string>> pairs)
{
    var @out = new List<int>();
    foreach (var item in pairs)
    {
        string a = item[0], b = item[1];
        List<int> x = Enumerable.Repeat(-1, 26).ToList();
        List<int> y = Enumerable.Repeat(-1, 26).ToList();
        int same = 1;
        for (int i = 0; i < a.Length; i++)
        {
            int p = x[(int)a[i] - 97];
            int q = y[(int)b[i] - 97];
            if (p != q)
            {
                same = 0;
            }
            if (same == 0)
            {
                break;
            }
            x[(int)a[i] - 97] = i;
            y[(int)b[i] - 97] = i;
        }
        @out.Add(same);
    }
    return @out;
}
```
