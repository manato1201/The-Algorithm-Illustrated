---
name: 辞書順で最小の回転
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)
summary: 文字列をぐるぐる回したもののうち、辞書順で最も小さいものを見つける。
---

## 概要

輪になった並び(首飾りや環状の DNA)が同じかどうかを比べたいとき、「いちばん小さい回転」を代表にすればよい。2 つの候補を並べて比べ、負けた側は、比べた文字数の分だけ一気に飛ばせる。

## 仕組み

1. 2 つの始まり i と j を候補にする
2. k 文字目まで同じなら k を増やす
3. 違ったら、大きい方の候補を k + 1 個飛ばす
4. 残った候補が答え

## 特性・トレードオフ

- **計算量**: 飛ばした分は二度と見ないので O(n)
- **飛ばせる理由**: その間の始まりは、相手の側の同じ場所に必ず負ける

## 実装例

`leastRotation("cbacbaab")` の結果は `"aabcbacb"`(図と同じ入力)。

```python
def least_rotation(s: str) -> str:
    n = len(s)
    i = 0
    j = 1
    k = 0
    while i < n and j < n and k < n:
        a = s[(i + k) % n]
        b = s[(j + k) % n]
        if a == b:
            k += 1
        else:
            if a > b:
                i += k + 1
            else:
                j += k + 1
            if i == j:
                j += 1
            k = 0
    at = min(i, j)
    return s[at:] + s[0:at]
```

```typescript
function leastRotation(s: string): string {
  const n = s.length;
  let i = 0;
  let j = 1;
  let k = 0;
  while (i < n && j < n && k < n) {
    const a = s[(i + k) % n];
    const b = s[(j + k) % n];
    if (a === b) {
      k++;
    } else {
      if (a > b) {
        i += k + 1;
      } else {
        j += k + 1;
      }
      if (i === j) {
        j++;
      }
      k = 0;
    }
  }
  const at = Math.min(i, j);
  return s.slice(at) + s.slice(0, at);
}
```

```cpp
#include <algorithm>
#include <string>

std::string leastRotation(const std::string& s) {
    int n = (int)s.size();
    int i = 0;
    int j = 1;
    int k = 0;
    while (i < n && j < n && k < n) {
        char a = s[(i + k) % n];
        char b = s[(j + k) % n];
        if (a == b) {
            k++;
        } else {
            if (a > b) {
                i += k + 1;
            } else {
                j += k + 1;
            }
            if (i == j) {
                j++;
            }
            k = 0;
        }
    }
    int at = std::min(i, j);
    return s.substr(at) + s.substr(0, at - 0);
}
```

```rust
fn least_rotation(s: &str) -> String {
    let n = s.len() as i32;
    let mut i: i32 = 0;
    let mut j: i32 = 1;
    let mut k: i32 = 0;
    while i < n && j < n && k < n {
        let a = s.as_bytes()[((i + k) % n) as usize] as char;
        let b = s.as_bytes()[((j + k) % n) as usize] as char;
        if a == b {
            k += 1;
        } else {
            if a > b {
                i += k + 1;
            } else {
                j += k + 1;
            }
            if i == j {
                j += 1;
            }
            k = 0;
        }
    }
    let at = i.min(j);
    format!("{}{}", s[at as usize..].to_string(), s[0..at as usize].to_string())
}
```

```csharp
static string LeastRotation(string s)
{
    int n = s.Length;
    int i = 0;
    int j = 1;
    int k = 0;
    while (i < n && j < n && k < n)
    {
        char a = s[(i + k) % n];
        char b = s[(j + k) % n];
        if (a == b)
        {
            k++;
        }
        else
        {
            if (a > b)
            {
                i += k + 1;
            }
            else
            {
                j += k + 1;
            }
            if (i == j)
            {
                j++;
            }
            k = 0;
        }
    }
    int at = Math.Min(i, j);
    return s.Substring(at) + s.Substring(0, at - 0);
}
```
