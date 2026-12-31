---
name: 左再帰の除去
category: コンパイラ・構文解析
subcategory: 構文解析
complexity: O(規則の数)
summary: 「E → E + T」のように自分から始まる規則を、同じ言葉を表す別の形に直す。
---

## 概要

再帰下降の構文解析では、E を調べるために E を呼ぶと、1 文字も進まずに永久に呼び続けてしまう。「T の後に + T が何度でも続く」と読みかえれば、必ず先に文字を読む形になり、同じ式を正しく読める。

## 仕組み

1. 自分から始まる規則 A → A α と、そうでない規則 A → β に分ける
2. A → β A' と、A' → α A'、A' → (何もなし)に書きかえる
3. すべての左辺で行う

## 特性・トレードオフ

- **注意**: 左から順に計算する意味は、木を作るときに補う
- **必要ない方法**: LR 構文解析は、左再帰のままで読める

## 実装例

`removeLeftRecursion([["E","E + T","E - T","T"],["T","T * F","F"],["F","( E )","i"]])` の結果は `[["E","T E'"],["E'"," + T E'"," - T E'","(なし)"],["T","F T'"],["T'"," * F T'","(なし)"],["F","( E )","i"]]`(図と同じ入力)。

```python
def remove_left_recursion(rule: list[list[str]]) -> list[list[str]]:
    out: list[list[str]] = []
    for r in rule:
        loop: list[str] = []
        rest: list[str] = []
        name = r[0]
        for i in range(1, len(r)):
            c = list(r[i])
            if c[0] == list(name)[0] and len(c) > 1:
                loop.append("".join(c[1:]))
            else:
                rest.append(r[i])
        if len(loop) == 0:
            out.append(r)
        else:
            a = [name]
            b = [name + "'"]
            for x in rest:
                a.append(x + " " + name + "'")
            for x in loop:
                b.append(x + " " + name + "'")
            b.append("(なし)")
            out.append(a)
            out.append(b)
    return out
```

```typescript
function removeLeftRecursion(rule: string[][]): string[][] {
  const out: string[][] = [];
  for (const r of rule) {
    const loop: string[] = [];
    const rest: string[] = [];
    const name = r[0];
    for (let i = 1; i < r.length; i++) {
      const c = [...r[i]];
      if (c[0] === [...name][0] && c.length > 1) {
        loop.push(c.slice(1).join(""));
      } else {
        rest.push(r[i]);
      }
    }
    if (loop.length === 0) {
      out.push(r);
    } else {
      const a: string[] = [name];
      const b: string[] = [name + "'"];
      for (const x of rest) {
        a.push(x + " " + name + "'");
      }
      for (const x of loop) {
        b.push(x + " " + name + "'");
      }
      b.push("(なし)");
      out.push(a);
      out.push(b);
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::vector<std::string>> removeLeftRecursion(const std::vector<std::vector<std::string>>& rule) {
    std::vector<std::vector<std::string>> out;
    for (const std::vector<std::string>& r : rule) {
        std::vector<std::string> loop;
        std::vector<std::string> rest;
        std::string name = r[0];
        for (int i = 1; i < (int)r.size(); i++) {
            std::vector<char> c = std::vector<char>(r[i].begin(), r[i].end());
            if (c[0] == std::vector<char>(name.begin(), name.end())[0] && (int)c.size() > 1) {
                loop.push_back(std::string(c.begin() + 1, c.end()));
            } else {
                rest.push_back(r[i]);
            }
        }
        if ((int)loop.size() == 0) {
            out.push_back(r);
        } else {
            std::vector<std::string> a = {name};
            std::vector<std::string> b = {name + "'"};
            for (const std::string& x : rest) {
                a.push_back(x + " " + name + "'");
            }
            for (const std::string& x : loop) {
                b.push_back(x + " " + name + "'");
            }
            b.push_back("(なし)");
            out.push_back(a);
            out.push_back(b);
        }
    }
    return out;
}
```

```rust
fn remove_left_recursion(rule: &[Vec<String>]) -> Vec<Vec<String>> {
    let mut out: Vec<Vec<String>> = vec![];
    for r in rule {
        let mut loop_: Vec<String> = vec![];
        let mut rest: Vec<String> = vec![];
        let name = r[0].clone();
        for i in 1..r.len() as i32 {
            let c = r[i as usize].chars().collect::<Vec<char>>();
            if c[0] == name.chars().collect::<Vec<char>>()[0] && c.len() as i32 > 1 {
                loop_.push(c[1..].to_vec().iter().collect::<String>());
            } else {
                rest.push(r[i as usize].clone());
            }
        }
        if loop_.len() as i32 == 0 {
            out.push(r.clone());
        } else {
            let mut a = vec![name.clone()];
            let mut b = vec![format!("{}'", name)];
            for x in &rest {
                a.push(format!("{} {}'", x, name));
            }
            for x in &loop_ {
                b.push(format!("{} {}'", x, name));
            }
            b.push("(なし)".to_string());
            out.push(a.clone());
            out.push(b.clone());
        }
    }
    out
}
```

```csharp
static List<List<string>> RemoveLeftRecursion(List<List<string>> rule)
{
    var @out = new List<List<string>>();
    foreach (List<string> r in rule)
    {
        var loop = new List<string>();
        var rest = new List<string>();
        string name = r[0];
        for (int i = 1; i < r.Count; i++)
        {
            List<char> c = r[i].ToList();
            if (c[0] == name.ToList()[0] && c.Count > 1)
            {
                loop.Add(string.Concat(c.GetRange(1, c.Count - 1)));
            }
            else
            {
                rest.Add(r[i]);
            }
        }
        if (loop.Count == 0)
        {
            @out.Add(r);
        }
        else
        {
            var a = new List<string> { name };
            var b = new List<string> { name + "'" };
            foreach (string x in rest)
            {
                a.Add(x + " " + name + "'");
            }
            foreach (string x in loop)
            {
                b.Add(x + " " + name + "'");
            }
            b.Add("(なし)");
            @out.Add(a);
            @out.Add(b);
        }
    }
    return @out;
}
```
