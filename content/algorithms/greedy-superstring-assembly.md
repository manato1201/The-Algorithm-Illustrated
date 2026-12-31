---
name: 貪欲な最短共通超文字列
category: バイオインフォマティクス
subcategory: ゲノムアセンブリ
complexity: O(n² × 長さ)
summary: いちばん長く重なる 2 つの断片をつなぐことをくり返し、もとの長い配列を組み立てる。
---

## 概要

DNA は一度に短い断片しか読めない。もとの長い並びに戻すには、端の重なりを手がかりにつなぐ。最短の答えを正確に求めるのは難しいが、いちばん長く重なる組から順につなぐだけで、多くの場合うまくいく。1990 年代のゲノム解読の道具も、この考えを土台にしていた。

## 仕組み

1. すべての断片の組で、端の重なりの長さを求める
2. いちばん長く重なる組を 1 つにつなぐ
3. 1 本になるまでくり返す

## 特性・トレードオフ

- **保証**: 最短の 4 倍以内(2 倍以内と予想されている)
- **弱点**: 同じ並びのくり返しがあると、つなぎ間違える

## 実装例

`assemble(["ATTAGACC","GACCTGCC","TGCCGGAA","CCGGAATA"])` の結果は `"ATTAGACCTGCCGGAATA"`(図と同じ入力)。

```python
def assemble(read: list[str]) -> str:
    part = read[:]
    while len(part) > 1:
        n = len(part)
        bi = 0
        bj = 1
        best = -1
        for i in range(n):
            for j in range(n):
                if i == j:
                    continue
                a = list(part[i])
                b = list(part[j])
                k = min(len(a), len(b))
                while k > 0 and "".join(a[len(a) - k:len(a)]) != "".join(b[0:k]):
                    k -= 1
                if k > best:
                    best = k
                    bi = i
                    bj = j
        tail = list(part[bj])
        made = part[bi] + "".join(tail[best:len(tail)])
        next_: list[str] = []
        for i in range(n):
            if i != bi and i != bj:
                next_.append(part[i])
        next_.append(made)
        part = next_
    return part[0]
```

```typescript
function assemble(read: string[]): string {
  let part = [...read];
  while (part.length > 1) {
    const n = part.length;
    let bi = 0;
    let bj = 1;
    let best = -1;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) {
          continue;
        }
        const a = [...part[i]];
        const b = [...part[j]];
        let k = Math.min(a.length, b.length);
        while (k > 0 && a.slice(a.length - k, a.length).join("") !== b.slice(0, k).join("")) {
          k--;
        }
        if (k > best) {
          best = k;
          bi = i;
          bj = j;
        }
      }
    }
    const tail = [...part[bj]];
    const made = part[bi] + tail.slice(best, tail.length).join("");
    const next: string[] = [];
    for (let i = 0; i < n; i++) {
      if (i !== bi && i !== bj) {
        next.push(part[i]);
      }
    }
    next.push(made);
    part = next;
  }
  return part[0];
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::string assemble(const std::vector<std::string>& read) {
    std::vector<std::string> part = read;
    while ((int)part.size() > 1) {
        int n = (int)part.size();
        int bi = 0;
        int bj = 1;
        int best = -1;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (i == j) {
                    continue;
                }
                std::vector<char> a = std::vector<char>(part[i].begin(), part[i].end());
                std::vector<char> b = std::vector<char>(part[j].begin(), part[j].end());
                int k = std::min((int)a.size(), (int)b.size());
                while (k > 0 && std::string(a.begin() + ((int)a.size() - k), a.begin() + (int)a.size()) != std::string(b.begin() + 0, b.begin() + k)) {
                    k--;
                }
                if (k > best) {
                    best = k;
                    bi = i;
                    bj = j;
                }
            }
        }
        std::vector<char> tail = std::vector<char>(part[bj].begin(), part[bj].end());
        std::string made = part[bi] + std::string(tail.begin() + best, tail.begin() + (int)tail.size());
        std::vector<std::string> next;
        for (int i = 0; i < n; i++) {
            if (i != bi && i != bj) {
                next.push_back(part[i]);
            }
        }
        next.push_back(made);
        part = next;
    }
    return part[0];
}
```

```rust
fn assemble(read: &[String]) -> String {
    let mut part = read.to_vec();
    while part.len() as i32 > 1 {
        let n = part.len() as i32;
        let mut bi: i32 = 0;
        let mut bj: i32 = 1;
        let mut best: i32 = -1;
        for i in 0..n {
            for j in 0..n {
                if i == j {
                    continue;
                }
                let a = part[i as usize].chars().collect::<Vec<char>>();
                let b = part[j as usize].chars().collect::<Vec<char>>();
                let mut k = (a.len() as i32).min(b.len() as i32);
                while k > 0 && a[(a.len() as i32 - k) as usize..(a.len() as i32) as usize].to_vec().iter().collect::<String>()[..] != b[0..k as usize].to_vec().iter().collect::<String>()[..] {
                    k -= 1;
                }
                if k > best {
                    best = k;
                    bi = i;
                    bj = j;
                }
            }
        }
        let tail = part[bj as usize].chars().collect::<Vec<char>>();
        let made = format!("{}{}", part[bi as usize], tail[best as usize..(tail.len() as i32) as usize].to_vec().iter().collect::<String>());
        let mut next: Vec<String> = vec![];
        for i in 0..n {
            if i != bi && i != bj {
                next.push(part[i as usize].clone());
            }
        }
        next.push(made.clone());
        part = next.clone();
    }
    part[0].clone()
}
```

```csharp
static string Assemble(List<string> read)
{
    var part = new List<string>(read);
    while (part.Count > 1)
    {
        int n = part.Count;
        int bi = 0;
        int bj = 1;
        int best = -1;
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                if (i == j)
                {
                    continue;
                }
                List<char> a = part[i].ToList();
                List<char> b = part[j].ToList();
                int k = Math.Min(a.Count, b.Count);
                while (k > 0 && string.Concat(a.GetRange(a.Count - k, a.Count - (a.Count - k))) != string.Concat(b.GetRange(0, k - 0)))
                {
                    k--;
                }
                if (k > best)
                {
                    best = k;
                    bi = i;
                    bj = j;
                }
            }
        }
        List<char> tail = part[bj].ToList();
        string made = part[bi] + string.Concat(tail.GetRange(best, tail.Count - best));
        var next = new List<string>();
        for (int i = 0; i < n; i++)
        {
            if (i != bi && i != bj)
            {
                next.Add(part[i]);
            }
        }
        next.Add(made);
        part = next;
    }
    return part[0];
}
```
