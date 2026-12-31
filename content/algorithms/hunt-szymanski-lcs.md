---
name: ハント・シマンスキー法(速い差分)
category: 文字列
subcategory: パターンマッチング
complexity: O((一致の数 + n) log n)
summary: "2 つの文で同じ物がある場所だけを見て、最長増加部分列に直すことで、共通の並びを素早く求める。"
---

## 概要

ファイルの違いを見せる道具 diff の、最初の中身。1970 年代、ベル研究所のマキルロイたちは、行がほとんど重ならない文書では、同じ行の組だけを調べれば十分に速いことに気づいた。1977 年にハントとシマンスキーが発表し、しきい値を並べた列への二分探索だけで進む形にまとめた。

## 仕組み

1. 2 つ目の文での、それぞれの文字の場所を、後ろから並べて持つ
2. 1 つ目の文字を順に見て、同じ文字の場所を取り出す
3. 「長さ k の共通の並びが、いちばん早く終わる場所」の列を、二分探索で直す
4. 列の長さが答え

## 特性・トレードオフ

- **得意**: 一致がまれな文(プログラムの行など)
- **苦手**: 同じ文字ばかりの文

## 実装例

`lcsLength("abcbdab","bdcaba")` の結果は `4`(図と同じ入力)。

```python
def lcs_length(a: str, b: str) -> int:
    spot = [[] for _ in range(26)]
    end: list[int] = []
    for j in range(len(b) - 1, -1, -1):
        spot[ord(b[j]) - 97].append(j)
    for i in range(len(a)):
        hit = spot[ord(a[i]) - 97]
        for j in hit:
            lo = 0
            hi = len(end)
            while lo < hi:
                mid = (lo + hi) // 2
                if end[mid] < j:
                    lo = mid + 1
                else:
                    hi = mid
            if lo == len(end):
                end.append(j)
            else:
                end[lo] = j
    return len(end)
```

```typescript
function lcsLength(a: string, b: string): number {
  const spot = Array.from({ length: 26 }, (): number[] => []);
  const end: number[] = [];
  for (let j = b.length - 1; j >= 0; j--) {
    spot[b[j].charCodeAt(0) - 97].push(j);
  }
  for (let i = 0; i < a.length; i++) {
    const hit = spot[a[i].charCodeAt(0) - 97];
    for (const j of hit) {
      let lo = 0;
      let hi = end.length;
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (end[mid] < j) {
          lo = mid + 1;
        } else {
          hi = mid;
        }
      }
      if (lo === end.length) {
        end.push(j);
      } else {
        end[lo] = j;
      }
    }
  }
  return end.length;
}
```

```cpp
#include <string>
#include <vector>

int lcsLength(const std::string& a, const std::string& b) {
    std::vector<std::vector<int>> spot(26);
    std::vector<int> end;
    for (int j = (int)b.size() - 1; j >= 0; j--) {
        spot[(int)b[j] - 97].push_back(j);
    }
    for (int i = 0; i < (int)a.size(); i++) {
        std::vector<int> hit = spot[(int)a[i] - 97];
        for (int j : hit) {
            int lo = 0;
            int hi = (int)end.size();
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (end[mid] < j) {
                    lo = mid + 1;
                } else {
                    hi = mid;
                }
            }
            if (lo == (int)end.size()) {
                end.push_back(j);
            } else {
                end[lo] = j;
            }
        }
    }
    return (int)end.size();
}
```

```rust
fn lcs_length(a: &str, b: &str) -> i32 {
    let mut spot: Vec<Vec<i32>> = vec![Vec::new(); 26];
    let mut end: Vec<i32> = vec![];
    for j in (0..=b.len() as i32 - 1).rev() {
        spot[((b.as_bytes()[j as usize] as char) as i32 - 97) as usize].push(j);
    }
    for i in 0..a.len() as i32 {
        let hit = spot[((a.as_bytes()[i as usize] as char) as i32 - 97) as usize].clone();
        for &j in &hit {
            let mut lo: i32 = 0;
            let mut hi = end.len() as i32;
            while lo < hi {
                let mid = (lo + hi) / 2;
                if end[mid as usize] < j {
                    lo = mid + 1;
                } else {
                    hi = mid;
                }
            }
            if lo == end.len() as i32 {
                end.push(j);
            } else {
                end[lo as usize] = j;
            }
        }
    }
    end.len() as i32
}
```

```csharp
static int LcsLength(string a, string b)
{
    List<List<int>> spot = Enumerable.Range(0, 26).Select(_ => new List<int>()).ToList();
    var end = new List<int>();
    for (int j = b.Length - 1; j >= 0; j--)
    {
        spot[(int)b[j] - 97].Add(j);
    }
    for (int i = 0; i < a.Length; i++)
    {
        List<int> hit = spot[(int)a[i] - 97];
        foreach (int j in hit)
        {
            int lo = 0;
            int hi = end.Count;
            while (lo < hi)
            {
                int mid = (lo + hi) / 2;
                if (end[mid] < j)
                {
                    lo = mid + 1;
                }
                else
                {
                    hi = mid;
                }
            }
            if (lo == end.Count)
            {
                end.Add(j);
            }
            else
            {
                end[lo] = j;
            }
        }
    }
    return end.Count;
}
```
