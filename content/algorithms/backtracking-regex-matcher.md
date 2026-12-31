---
name: 後戻り型の正規表現マッチング
category: コンパイラ・構文解析
subcategory: 字句解析
complexity: 最悪は指数、ふつうは O(文字数)
summary: 「*」の後をまず試し、だめなら 1 文字飲み込んでやり直す、とても短い照合器。
---

## 概要

1968 年、トンプソンは同時に全部の道を進む方法を作ったが、多くの言語は、機能を足しやすい「試してだめなら戻る」方式を選んだ。30 行ほどで書けるほど簡単な一方、(a+)+ のような型では指数的に遅くなり、サイトが止まる事故の原因にもなった。

## 仕組み

1. 型の先頭と、文字の先頭を比べる
2. 次が「*」なら、0 回で済ませる道をまず試す
3. だめなら 1 文字飲み込んで、もう一度試す

## 特性・トレードオフ

- **弱点**: 型と文字列の組によっては、とても時間がかかる
- **対策**: 同じ場所を 2 度調べないように覚えておく

## 実装例

`regexMatch("xaabab","xa*b.b")` の結果は `true`(図と同じ入力)。

```python
def regex_match(s: str, p: str) -> bool:
    a = list(s)
    b = list(p)
    todo = [[0, 0]]
    while len(todo) > 0:
        i, j = todo.pop()
        if j == len(b):
            if i == len(a):
                return True
            continue
        same = i < len(a) and (b[j] == "." or a[i] == b[j])
        if j + 1 < len(b) and b[j + 1] == "*":
            if same:
                todo.append([i + 1, j])
            todo.append([i, j + 2])
        else:
            if same:
                todo.append([i + 1, j + 1])
    return False
```

```typescript
function regexMatch(s: string, p: string): boolean {
  const a = [...s];
  const b = [...p];
  const todo: number[][] = [[0, 0]];
  while (todo.length > 0) {
    const [i, j] = todo.pop()!;
    if (j === b.length) {
      if (i === a.length) {
        return true;
      }
      continue;
    }
    const same = i < a.length && (b[j] === "." || a[i] === b[j]);
    if (j + 1 < b.length && b[j + 1] === "*") {
      if (same) {
        todo.push([i + 1, j]);
      }
      todo.push([i, j + 2]);
    } else {
      if (same) {
        todo.push([i + 1, j + 1]);
      }
    }
  }
  return false;
}
```

```cpp
#include <string>
#include <vector>

bool regexMatch(const std::string& s, const std::string& p) {
    std::vector<char> a = std::vector<char>(s.begin(), s.end());
    std::vector<char> b = std::vector<char>(p.begin(), p.end());
    std::vector<std::vector<int>> todo = {std::vector<int>{0, 0}};
    while ((int)todo.size() > 0) {
        std::vector<int> item = todo.back();
        todo.pop_back();
        int i = item[0], j = item[1];
        if (j == (int)b.size()) {
            if (i == (int)a.size()) {
                return true;
            }
            continue;
        }
        bool same = i < (int)a.size() && (b[j] == '.' || a[i] == b[j]);
        if (j + 1 < (int)b.size() && b[j + 1] == '*') {
            if (same) {
                todo.push_back(std::vector<int>{i + 1, j});
            }
            todo.push_back(std::vector<int>{i, j + 2});
        } else {
            if (same) {
                todo.push_back(std::vector<int>{i + 1, j + 1});
            }
        }
    }
    return false;
}
```

```rust
fn regex_match(s: &str, p: &str) -> bool {
    let a = s.chars().collect::<Vec<char>>();
    let b = p.chars().collect::<Vec<char>>();
    let mut todo = vec![vec![0, 0]];
    while todo.len() as i32 > 0 {
        let item = todo.pop().unwrap();
        let (i, j) = (item[0], item[1]);
        if j == b.len() as i32 {
            if i == a.len() as i32 {
                return true;
            }
            continue;
        }
        let same = i < a.len() as i32 && (b[j as usize] == '.' || a[i as usize] == b[j as usize]);
        if j + 1 < b.len() as i32 && b[(j + 1) as usize] == '*' {
            if same {
                todo.push(vec![i + 1, j]);
            }
            todo.push(vec![i, j + 2]);
        } else {
            if same {
                todo.push(vec![i + 1, j + 1]);
            }
        }
    }
    false
}
```

```csharp
static bool RegexMatch(string s, string p)
{
    List<char> a = s.ToList();
    List<char> b = p.ToList();
    var todo = new List<List<int>> { new List<int> { 0, 0 } };
    while (todo.Count > 0)
    {
        var item = todo[^1];
        todo.RemoveAt(todo.Count - 1);
        int i = item[0], j = item[1];
        if (j == b.Count)
        {
            if (i == a.Count)
            {
                return true;
            }
            continue;
        }
        bool same = i < a.Count && (b[j] == '.' || a[i] == b[j]);
        if (j + 1 < b.Count && b[j + 1] == '*')
        {
            if (same)
            {
                todo.Add(new List<int> { i + 1, j });
            }
            todo.Add(new List<int> { i, j + 2 });
        }
        else
        {
            if (same)
            {
                todo.Add(new List<int> { i + 1, j + 1 });
            }
        }
    }
    return false;
}
```
