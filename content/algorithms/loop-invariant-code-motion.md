---
name: ループ不変式の移動
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: O(命令の数 × 回数)
summary: ループの中で毎回同じ答えになる計算を見つけ、ループの前に 1 回だけ行うように動かす。
---

## 概要

くり返しの中の 1 つの無駄は、回数だけ積み重なる。人が読みやすいように書いた「長さ × 幅」も、ループの中で変わらないなら、外で 1 回計算すれば十分。1957 年の最初の FORTRAN のときから行われている、効き目の大きい工夫。

## 仕組み

1. ループの中で書きかえられる変数を調べる
2. 使う値がすべて「外で決まる」か「不変と分かった計算」なら、その計算も不変
3. 増えなくなるまでくり返し、見つけた計算を前に移す

## 特性・トレードオフ

- **計算量**: 命令の数 × 見つかる段数
- **注意**: 0 回しか回らないとき、エラーになりうる計算は動かせない

## 実装例

`invariant([["a","w","h"],["b","i","a"],["c","a","k"],["s","s","b"],["d","c","w"],["i","i","1"]])` の結果は `[0,2,4]`(図と同じ入力)。

```python
def invariant(code: list[list[str]]) -> list[int]:
    inside: set[str] = set()
    out: list[int] = []
    for c in code:
        inside.add(c[0])
    again = True
    while again:
        again = False
        for i in range(len(code)):
            if i in out:
                continue
            ok = not code[i][1] in inside and not code[i][2] in inside
            if ok:
                out.append(i)
                inside.discard(code[i][0])
                again = True
    out.sort()
    return out
```

```typescript
function invariant(code: string[][]): number[] {
  const inside = new Set<string>();
  const out: number[] = [];
  for (const c of code) {
    inside.add(c[0]);
  }
  let again = true;
  while (again) {
    again = false;
    for (let i = 0; i < code.length; i++) {
      if (out.includes(i)) {
        continue;
      }
      const ok = !inside.has(code[i][1]) && !inside.has(code[i][2]);
      if (ok) {
        out.push(i);
        inside.delete(code[i][0]);
        again = true;
      }
    }
  }
  out.sort((x, y) => x - y);
  return out;
}
```

```cpp
#include <algorithm>
#include <set>
#include <string>
#include <vector>

std::vector<int> invariant(const std::vector<std::vector<std::string>>& code) {
    std::set<std::string> inside;
    std::vector<int> out;
    for (const std::vector<std::string>& c : code) {
        inside.insert(c[0]);
    }
    bool again = true;
    while (again) {
        again = false;
        for (int i = 0; i < (int)code.size(); i++) {
            if (std::find(out.begin(), out.end(), i) != out.end()) {
                continue;
            }
            bool ok = !(inside.count(code[i][1]) > 0) && !(inside.count(code[i][2]) > 0);
            if (ok) {
                out.push_back(i);
                inside.erase(code[i][0]);
                again = true;
            }
        }
    }
    std::sort(out.begin(), out.end());
    return out;
}
```

```rust
use std::collections::BTreeSet;

fn invariant(code: &[Vec<String>]) -> Vec<i32> {
    let mut inside: BTreeSet<String> = BTreeSet::new();
    let mut out: Vec<i32> = vec![];
    for c in code {
        inside.insert(c[0].clone());
    }
    let mut again = true;
    while again {
        again = false;
        for i in 0..code.len() as i32 {
            if out.contains(&i) {
                continue;
            }
            let ok = !inside.contains(&code[i as usize][1]) && !inside.contains(&code[i as usize][2]);
            if ok {
                out.push(i);
                inside.remove(&code[i as usize][0]);
                again = true;
            }
        }
    }
    out.sort();
    out
}
```

```csharp
static List<int> Invariant(List<List<string>> code)
{
    var inside = new HashSet<string>();
    var @out = new List<int>();
    foreach (List<string> c in code)
    {
        inside.Add(c[0]);
    }
    bool again = true;
    while (again)
    {
        again = false;
        for (int i = 0; i < code.Count; i++)
        {
            if (@out.Contains(i))
            {
                continue;
            }
            bool ok = !inside.Contains(code[i][1]) && !inside.Contains(code[i][2]);
            if (ok)
            {
                @out.Add(i);
                inside.Remove(code[i][0]);
                again = true;
            }
        }
    }
    @out.Sort();
    return @out;
}
```
