---
name: "2 次元の型さがし"
category: 文字列
subcategory: パターンマッチング
complexity: O(本文の広さ + 型の広さ)
summary: 文字の表の中から、小さい表と同じ場所を探す。
---

## 概要

画像の中から小さい絵を探すような問題。行ごとに「型の何行目か」という番号に置きかえてしまえば、縦方向は 1 次元の文字列照合になる。2 次元の問題を、1 次元を 2 回に分けて解くベイカーとバードの考え方(1978 年ごろ)。

## 仕組み

1. 型の行に番号を付ける(同じ行は同じ番号)
2. 本文の各場所で、右に向かって型のどの行と同じかを調べる
3. 番号の表を縦に見て、番号の並びが型どおりの場所を探す

## 特性・トレードオフ

- **計算量**: 横は Aho-Corasick 法、縦は KMP 法を使うと線形
- **ここでは**: 横と縦を、素朴に比べている

## 実装例

`match2d(["abcaba","bbabca","cabcab","aabbca"],["ab","bb"])` の結果は `[[0,0]]`(図と同じ入力)。

```python
def match2d(body: list[str], pat: list[str]) -> list[list[int]]:
    h = len(body)
    w = len(body[0])
    m = len(pat[0])
    id_ = [[-1] * w for _ in range(h)]
    for r in range(h):
        for c in range(w - m + 1):
            for k in range(len(pat)):
                if body[r][c:c + m] == pat[k]:
                    id_[r][c] = k
    out: list[list[int]] = []
    for c in range(w - m + 1):
        for r in range(h - len(pat) + 1):
            ok = True
            for k in range(len(pat)):
                ok = ok and id_[r + k][c] == k
            if ok:
                out.append([r, c])
    return out
```

```typescript
function match2d(body: string[], pat: string[]): number[][] {
  const h = body.length;
  const w = body[0].length;
  const m = pat[0].length;
  const id = Array.from({ length: h }, () => Array<number>(w).fill(-1));
  for (let r = 0; r < h; r++) {
    for (let c = 0; c <= w - m; c++) {
      for (let k = 0; k < pat.length; k++) {
        if (body[r].slice(c, c + m) === pat[k]) {
          id[r][c] = k;
        }
      }
    }
  }
  const out: number[][] = [];
  for (let c = 0; c <= w - m; c++) {
    for (let r = 0; r <= h - pat.length; r++) {
      let ok = true;
      for (let k = 0; k < pat.length; k++) {
        ok = ok && id[r + k][c] === k;
      }
      if (ok) {
        out.push([r, c]);
      }
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::vector<int>> match2d(const std::vector<std::string>& body, const std::vector<std::string>& pat) {
    int h = (int)body.size();
    int w = (int)body[0].size();
    int m = (int)pat[0].size();
    std::vector<std::vector<int>> id(h, std::vector<int>(w, -1));
    for (int r = 0; r < h; r++) {
        for (int c = 0; c <= w - m; c++) {
            for (int k = 0; k < (int)pat.size(); k++) {
                if (body[r].substr(c, c + m - c) == pat[k]) {
                    id[r][c] = k;
                }
            }
        }
    }
    std::vector<std::vector<int>> out;
    for (int c = 0; c <= w - m; c++) {
        for (int r = 0; r <= h - (int)pat.size(); r++) {
            bool ok = true;
            for (int k = 0; k < (int)pat.size(); k++) {
                ok = ok && id[r + k][c] == k;
            }
            if (ok) {
                out.push_back(std::vector<int>{r, c});
            }
        }
    }
    return out;
}
```

```rust
fn match2d(body: &[String], pat: &[String]) -> Vec<Vec<i32>> {
    let h = body.len() as i32;
    let w = body[0].len() as i32;
    let m = pat[0].len() as i32;
    let mut id = vec![vec![-1; w as usize]; h as usize];
    for r in 0..h {
        for c in 0..=w - m {
            for k in 0..pat.len() as i32 {
                if body[r as usize][c as usize..(c + m) as usize].to_string()[..] == pat[k as usize][..] {
                    id[r as usize][c as usize] = k;
                }
            }
        }
    }
    let mut out: Vec<Vec<i32>> = vec![];
    for c in 0..=w - m {
        for r in 0..=h - pat.len() as i32 {
            let mut ok = true;
            for k in 0..pat.len() as i32 {
                ok = ok && id[(r + k) as usize][c as usize] == k;
            }
            if ok {
                out.push(vec![r, c]);
            }
        }
    }
    out
}
```

```csharp
static List<List<int>> Match2d(List<string> body, List<string> pat)
{
    int h = body.Count;
    int w = body[0].Length;
    int m = pat[0].Length;
    List<List<int>> id = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(-1, w).ToList()).ToList();
    for (int r = 0; r < h; r++)
    {
        for (int c = 0; c <= w - m; c++)
        {
            for (int k = 0; k < pat.Count; k++)
            {
                if (body[r].Substring(c, c + m - c) == pat[k])
                {
                    id[r][c] = k;
                }
            }
        }
    }
    var @out = new List<List<int>>();
    for (int c = 0; c <= w - m; c++)
    {
        for (int r = 0; r <= h - pat.Count; r++)
        {
            bool ok = true;
            for (int k = 0; k < pat.Count; k++)
            {
                ok = ok && id[r + k][c] == k;
            }
            if (ok)
            {
                @out.Add(new List<int> { r, c });
            }
        }
    }
    return @out;
}
```
