---
name: ブロック整列による索引作り(BSBI)
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(件数 log 件数)
summary: メモリーに入る分だけ読んで並べ、いったん書き出し、最後に全部を先頭から混ぜ合わせて、大きな索引を作る。
---

## 概要

何億もの文書の索引は、メモリーに入りきらない。1 件ずつディスクに書き足すと、針があちこちに動いて何年もかかる。そこで、入る分だけを並べて順に書き出し、最後に順番に読みながら合わせる。ディスクを「続けて読む・続けて書く」だけで済むのが肝心。

## 仕組み

1. (語, 文書) の組を、メモリーに入るだけ集める
2. 語の順に並べて、1 つのまとまりとして書き出す
3. 全部のまとまりの先頭を比べ、小さい順に取り出す
4. 同じ語が続いたら、文書の番号をつなげる

## 特性・トレードオフ

- **改良**: 語ごとに直接ためる方法(SPIMI)なら、並べ替えが減る
- **仲間**: 外部マージソートと同じ考え

## 実装例

`buildIndex([[3,0],[1,0],[2,1],[3,1],[1,2],[4,2],[2,3],[1,3],[4,3]],3)` の結果は `[[1,0,2,3],[2,1,3],[3,0,1],[4,2,3]]`(図と同じ入力)。

```python
def build_index(terms: list[list[int]], room: int) -> list[list[int]]:
    part: list[list[list[int]]] = []
    out: list[list[int]] = []
    for i in range(0, len(terms), room):
        b: list[list[int]] = []
        for k in range(i, min(i + room, len(terms))):
            b.append(terms[k])
        b.sort(key=lambda t: t[0] * 100 + t[1])
        part.append(b)
    at = [0] * len(part)
    for n in range(len(terms)):
        best = -1
        for p in range(len(part)):
            if at[p] == len(part[p]):
                continue
            if best < 0 or part[p][at[p]][0] * 100 + part[p][at[p]][1] < part[best][at[best]][0] * 100 + part[best][at[best]][1]:
                best = p
        t = part[best][at[best]][0]
        d = part[best][at[best]][1]
        k = len(out) - 1
        if k >= 0 and out[k][0] == t:
            out[k].append(d)
        else:
            out.append([t, d])
        at[best] += 1
    return out
```

```typescript
function buildIndex(terms: number[][], room: number): number[][] {
  const part: number[][][] = [];
  const out: number[][] = [];
  for (let i = 0; i < terms.length; i += room) {
    const b: number[][] = [];
    for (let k = i; k < Math.min(i + room, terms.length); k++) {
      b.push(terms[k]);
    }
    b.sort((x, y) => x[0] * 100 + x[1] - (y[0] * 100 + y[1]));
    part.push(b);
  }
  const at = Array<number>(part.length).fill(0);
  for (let n = 0; n < terms.length; n++) {
    let best = -1;
    for (let p = 0; p < part.length; p++) {
      if (at[p] === part[p].length) {
        continue;
      }
      if (best < 0 || part[p][at[p]][0] * 100 + part[p][at[p]][1] < part[best][at[best]][0] * 100 + part[best][at[best]][1]) {
        best = p;
      }
    }
    const t = part[best][at[best]][0];
    const d = part[best][at[best]][1];
    const k = out.length - 1;
    if (k >= 0 && out[k][0] === t) {
      out[k].push(d);
    } else {
      out.push([t, d]);
    }
    at[best]++;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> buildIndex(const std::vector<std::vector<int>>& terms, int room) {
    std::vector<std::vector<std::vector<int>>> part;
    std::vector<std::vector<int>> out;
    for (int i = 0; i < (int)terms.size(); i += room) {
        std::vector<std::vector<int>> b;
        for (int k = i; k < std::min(i + room, (int)terms.size()); k++) {
            b.push_back(terms[k]);
        }
        std::stable_sort(b.begin(), b.end(), [&](const auto& x, const auto& y) { return x[0] * 100 + x[1] < y[0] * 100 + y[1]; });
        part.push_back(b);
    }
    std::vector<int> at((int)part.size(), 0);
    for (int n = 0; n < (int)terms.size(); n++) {
        int best = -1;
        for (int p = 0; p < (int)part.size(); p++) {
            if (at[p] == (int)part[p].size()) {
                continue;
            }
            if (best < 0 || part[p][at[p]][0] * 100 + part[p][at[p]][1] < part[best][at[best]][0] * 100 + part[best][at[best]][1]) {
                best = p;
            }
        }
        int t = part[best][at[best]][0];
        int d = part[best][at[best]][1];
        int k = (int)out.size() - 1;
        if (k >= 0 && out[k][0] == t) {
            out[k].push_back(d);
        } else {
            out.push_back(std::vector<int>{t, d});
        }
        at[best]++;
    }
    return out;
}
```

```rust
fn build_index(terms: &[Vec<i32>], room: i32) -> Vec<Vec<i32>> {
    let mut part: Vec<Vec<Vec<i32>>> = vec![];
    let mut out: Vec<Vec<i32>> = vec![];
    for i in (0..terms.len() as i32).step_by(room as usize) {
        let mut b: Vec<Vec<i32>> = vec![];
        for k in i..(i + room).min(terms.len() as i32) {
            b.push(terms[k as usize].clone());
        }
        b.sort_by_key(|t| t[0] * 100 + t[1]);
        part.push(b.clone());
    }
    let mut at = vec![0; (part.len() as i32) as usize];
    for n in 0..terms.len() as i32 {
        let mut best: i32 = -1;
        for p in 0..part.len() as i32 {
            if at[p as usize] == part[p as usize].len() as i32 {
                continue;
            }
            if best < 0 || part[p as usize][at[p as usize] as usize][0] * 100 + part[p as usize][at[p as usize] as usize][1] < part[best as usize][at[best as usize] as usize][0] * 100 + part[best as usize][at[best as usize] as usize][1] {
                best = p;
            }
        }
        let t = part[best as usize][at[best as usize] as usize][0];
        let d = part[best as usize][at[best as usize] as usize][1];
        let mut k = out.len() as i32 - 1;
        if k >= 0 && out[k as usize][0] == t {
            out[k as usize].push(d);
        } else {
            out.push(vec![t, d]);
        }
        at[best as usize] += 1;
    }
    out
}
```

```csharp
static List<List<int>> BuildIndex(List<List<int>> terms, int room)
{
    var part = new List<List<List<int>>>();
    var @out = new List<List<int>>();
    for (int i = 0; i < terms.Count; i += room)
    {
        var b = new List<List<int>>();
        for (int k = i; k < Math.Min(i + room, terms.Count); k++)
        {
            b.Add(terms[k]);
        }
        b = b.OrderBy(t => t[0] * 100 + t[1]).ToList();
        part.Add(b);
    }
    List<int> at = Enumerable.Repeat(0, part.Count).ToList();
    for (int n = 0; n < terms.Count; n++)
    {
        int best = -1;
        for (int p = 0; p < part.Count; p++)
        {
            if (at[p] == part[p].Count)
            {
                continue;
            }
            if (best < 0 || part[p][at[p]][0] * 100 + part[p][at[p]][1] < part[best][at[best]][0] * 100 + part[best][at[best]][1])
            {
                best = p;
            }
        }
        int t = part[best][at[best]][0];
        int d = part[best][at[best]][1];
        int k = @out.Count - 1;
        if (k >= 0 && @out[k][0] == t)
        {
            @out[k].Add(d);
        }
        else
        {
            @out.Add(new List<int> { t, d });
        }
        at[best]++;
    }
    return @out;
}
```
