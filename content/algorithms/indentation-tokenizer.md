---
name: 字下げの字句解析
category: コンパイラ・構文解析
subcategory: 字句解析
complexity: O(行数)
summary: 行の頭の空白の数を積み、増えたら「始まり」、減ったら「終わり」の記号に変える。
---

## 概要

Python は、かっこを使わず字下げでまとまりを表す。でも構文解析は、かっこのような記号がある方がずっと簡単。そこで字句解析の段階で、空白の増え減りを見えないかっこに置きかえてしまう。1966 年のランディンの構想に始まる工夫。

## 仕組み

1. 行の頭の空白を数える
2. 積んである一番上より多ければ積み、「始まり」を出す
3. 少なければ、同じ深さに戻るまで降ろしながら「終わり」を出す

## 特性・トレードオフ

- **計算量**: 行の数に比例
- **間違いの検出**: 戻った深さが積んだ中になければ、字下げの誤り

## 実装例

`indentTokens([0,4,4,8,8,4,0,2,0])` の結果は `["LINE","INDENT","LINE","LINE","INDENT","LINE","LINE","DEDENT","LINE","DEDENT","LINE","INDENT","LINE","DEDENT","LINE"]`(図と同じ入力)。

```python
def indent_tokens(space: list[int]) -> list[str]:
    st = [0]
    out: list[str] = []
    for i in range(len(space)):
        n = 0
        if space[i] > st[len(st) - 1]:
            st.append(space[i])
            out.append("INDENT")
            n += 1
        while space[i] < st[len(st) - 1]:
            st.pop()
            out.append("DEDENT")
            n += 1
        out.append("LINE")
    while len(st) > 1:
        st.pop()
        out.append("DEDENT")
    return out
```

```typescript
function indentTokens(space: number[]): string[] {
  const st: number[] = [0];
  const out: string[] = [];
  for (let i = 0; i < space.length; i++) {
    let n = 0;
    if (space[i] > st[st.length - 1]) {
      st.push(space[i]);
      out.push("INDENT");
      n++;
    }
    while (space[i] < st[st.length - 1]) {
      st.pop()!;
      out.push("DEDENT");
      n++;
    }
    out.push("LINE");
  }
  while (st.length > 1) {
    st.pop()!;
    out.push("DEDENT");
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::string> indentTokens(const std::vector<int>& space) {
    std::vector<int> st = {0};
    std::vector<std::string> out;
    for (int i = 0; i < (int)space.size(); i++) {
        int n = 0;
        if (space[i] > st[(int)st.size() - 1]) {
            st.push_back(space[i]);
            out.push_back("INDENT");
            n++;
        }
        while (space[i] < st[(int)st.size() - 1]) {
            st.pop_back();
            out.push_back("DEDENT");
            n++;
        }
        out.push_back("LINE");
    }
    while ((int)st.size() > 1) {
        st.pop_back();
        out.push_back("DEDENT");
    }
    return out;
}
```

```rust
fn indent_tokens(space: &[i32]) -> Vec<String> {
    let mut st = vec![0];
    let mut out: Vec<String> = vec![];
    for i in 0..space.len() as i32 {
        let mut n: i32 = 0;
        if space[i as usize] > st[(st.len() as i32 - 1) as usize] {
            st.push(space[i as usize]);
            out.push("INDENT".to_string());
            n += 1;
        }
        while space[i as usize] < st[(st.len() as i32 - 1) as usize] {
            st.pop().unwrap();
            out.push("DEDENT".to_string());
            n += 1;
        }
        out.push("LINE".to_string());
    }
    while st.len() as i32 > 1 {
        st.pop().unwrap();
        out.push("DEDENT".to_string());
    }
    out
}
```

```csharp
static List<string> IndentTokens(List<int> space)
{
    var st = new List<int> { 0 };
    var @out = new List<string>();
    for (int i = 0; i < space.Count; i++)
    {
        int n = 0;
        if (space[i] > st[st.Count - 1])
        {
            st.Add(space[i]);
            @out.Add("INDENT");
            n++;
        }
        while (space[i] < st[st.Count - 1])
        {
            st.RemoveAt(st.Count - 1);
            @out.Add("DEDENT");
            n++;
        }
        @out.Add("LINE");
    }
    while (st.Count > 1)
    {
        st.RemoveAt(st.Count - 1);
        @out.Add("DEDENT");
    }
    return @out;
}
```
