---
name: 辞書順で最小の部分列
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n)
summary: 並びから k 個を順を変えずに選び、辞書順でいちばん前になるようにする。後で困らない分だけ、大きい物を捨てる。
---

## 概要

先頭をできるだけ小さくしたいが、後ろに十分な数が残っていないと k 個そろわない。「あと何個まで捨ててよいか」を数えながら、積んだ物より小さい物が来たら、余裕のある限り上から捨てる。単調な積み重ね(単調スタック)の使い方の 1 つ。

## 仕組み

1. 捨ててよい数 = 全体 − k
2. 来た物より大きい物が上にあり、余裕があれば捨てる
3. 積む
4. 最後に、下から k 個を取る

## 特性・トレードオフ

- **仲間**: 桁を消して最小の数にする問題、重なる文字を除く問題

## 実装例

`smallest("leetcodesign",5)` の結果は `"cdegn"`(図と同じ入力)。

```python
def smallest(s: str, k: int) -> str:
    stack: list[str] = []
    spare = len(s) - k
    for i in range(len(s)):
        while len(stack) > 0 and spare > 0 and stack[len(stack) - 1] > s[i]:
            top = stack.pop()
            spare -= 1
        stack.append(s[i])
    out = ""
    for i in range(k):
        out += stack[i]
    return out
```

```typescript
function smallest(s: string, k: number): string {
  const stack: string[] = [];
  let spare = s.length - k;
  for (let i = 0; i < s.length; i++) {
    while (stack.length > 0 && spare > 0 && stack[stack.length - 1] > s[i]) {
      const top = stack.pop()!;
      spare--;
    }
    stack.push(s[i]);
  }
  let out = "";
  for (let i = 0; i < k; i++) {
    out += stack[i];
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::string smallest(const std::string& s, int k) {
    std::vector<char> stack;
    int spare = (int)s.size() - k;
    for (int i = 0; i < (int)s.size(); i++) {
        while ((int)stack.size() > 0 && spare > 0 && stack[(int)stack.size() - 1] > s[i]) {
            char top = stack.back();
            stack.pop_back();
            spare--;
        }
        stack.push_back(s[i]);
    }
    std::string out = "";
    for (int i = 0; i < k; i++) {
        out += stack[i];
    }
    return out;
}
```

```rust
fn smallest(s: &str, k: i32) -> String {
    let mut stack: Vec<char> = vec![];
    let mut spare = s.len() as i32 - k;
    for i in 0..s.len() as i32 {
        while stack.len() as i32 > 0 && spare > 0 && stack[(stack.len() as i32 - 1) as usize] > s.as_bytes()[i as usize] as char {
            let top = stack.pop().unwrap();
            spare -= 1;
        }
        stack.push(s.as_bytes()[i as usize] as char);
    }
    let mut out = "".to_string();
    for i in 0..k {
        out.push(stack[i as usize]);
    }
    out
}
```

```csharp
static string Smallest(string s, int k)
{
    var stack = new List<char>();
    int spare = s.Length - k;
    for (int i = 0; i < s.Length; i++)
    {
        while (stack.Count > 0 && spare > 0 && stack[stack.Count - 1] > s[i])
        {
            char top = stack[^1];
            stack.RemoveAt(stack.Count - 1);
            spare--;
        }
        stack.Add(s[i]);
    }
    string @out = "";
    for (int i = 0; i < k; i++)
    {
        @out += stack[i];
    }
    return @out;
}
```
