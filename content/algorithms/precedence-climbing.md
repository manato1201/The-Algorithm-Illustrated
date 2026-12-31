---
name: 優先順位の駆け上がり法
category: コンパイラ・構文解析
subcategory: 構文解析
complexity: O(記号の数)
summary: 「この強さ以上の演算子だけを取り込む」という 1 つの関数を呼び合い、式を正しい順に計算する。
---

## 概要

足し算と掛け算の強さごとに規則を書くと、演算子が増えるたびに関数も増えてしまう。1979 年ごろ、クラークやリチャーズは、強さを数で渡せば 1 つの関数で済むことを示した。C 言語のような演算子の多い言語でも、短く書ける。

## 仕組み

1. まず数を 1 つ読む
2. 次の演算子が、渡された強さ以上なら取り込む
3. 右側は「それより 1 つ強い」条件で、同じ関数で読む

## 特性・トレードオフ

- **計算量**: 記号の数に比例
- **仲間**: プラット構文解析と、ほとんど同じ考え

## 実装例

`climb([2,3,4,10,3,2],["+","*","-","-","*"])` の結果は `-2`(図と同じ入力)。

```python
def climb(num: list[int], op: list[str]) -> int:
    # 再帰のかわりに、待っている左側の値と演算子を積む
    left: list[int] = []
    wait: list[str] = []
    now = num[0]
    for i in range(len(op)):
        level = 2 if op[i] == "*" else 1
        while len(wait) > 0 and (2 if wait[len(wait) - 1] == "*" else 1) >= level:
            o = wait.pop()
            a = left.pop()
            now = a * now if o == "*" else a + now if o == "+" else a - now
        left.append(now)
        wait.append(op[i])
        now = num[i + 1]
    while len(wait) > 0:
        o = wait.pop()
        a = left.pop()
        now = a * now if o == "*" else a + now if o == "+" else a - now
    return now
```

```typescript
function climb(num: number[], op: string[]): number {
  // 再帰のかわりに、待っている左側の値と演算子を積む
  const left: number[] = [];
  const wait: string[] = [];
  let now = num[0];
  for (let i = 0; i < op.length; i++) {
    const level = op[i] === "*" ? 2 : 1;
    while (wait.length > 0 && (wait[wait.length - 1] === "*" ? 2 : 1) >= level) {
      const o = wait.pop()!;
      const a = left.pop()!;
      now = o === "*" ? a * now : o === "+" ? a + now : a - now;
    }
    left.push(now);
    wait.push(op[i]);
    now = num[i + 1];
  }
  while (wait.length > 0) {
    const o = wait.pop()!;
    const a = left.pop()!;
    now = o === "*" ? a * now : o === "+" ? a + now : a - now;
  }
  return now;
}
```

```cpp
#include <vector>

int climb(const std::vector<int>& num, const std::vector<char>& op) {
    // 再帰のかわりに、待っている左側の値と演算子を積む
    std::vector<int> left;
    std::vector<char> wait;
    int now = num[0];
    for (int i = 0; i < (int)op.size(); i++) {
        int level = op[i] == '*' ? 2 : 1;
        while ((int)wait.size() > 0 && (wait[(int)wait.size() - 1] == '*' ? 2 : 1) >= level) {
            char o = wait.back();
            wait.pop_back();
            int a = left.back();
            left.pop_back();
            now = o == '*' ? a * now : o == '+' ? a + now : a - now;
        }
        left.push_back(now);
        wait.push_back(op[i]);
        now = num[i + 1];
    }
    while ((int)wait.size() > 0) {
        char o = wait.back();
        wait.pop_back();
        int a = left.back();
        left.pop_back();
        now = o == '*' ? a * now : o == '+' ? a + now : a - now;
    }
    return now;
}
```

```rust
fn climb(num: &[i32], op: &[char]) -> i32 {
    // 再帰のかわりに、待っている左側の値と演算子を積む
    let mut left: Vec<i32> = vec![];
    let mut wait: Vec<char> = vec![];
    let mut now = num[0];
    for i in 0..op.len() as i32 {
        let level = if op[i as usize] == '*' { 2 } else { 1 };
        while wait.len() as i32 > 0 && (if wait[(wait.len() as i32 - 1) as usize] == '*' { 2 } else { 1 }) >= level {
            let o = wait.pop().unwrap();
            let a = left.pop().unwrap();
            now = if o == '*' { a * now } else { if o == '+' { a + now } else { a - now } };
        }
        left.push(now);
        wait.push(op[i as usize]);
        now = num[(i + 1) as usize];
    }
    while wait.len() as i32 > 0 {
        let o = wait.pop().unwrap();
        let a = left.pop().unwrap();
        now = if o == '*' { a * now } else { if o == '+' { a + now } else { a - now } };
    }
    now
}
```

```csharp
static int Climb(List<int> num, List<char> op)
{
    // 再帰のかわりに、待っている左側の値と演算子を積む
    var left = new List<int>();
    var wait = new List<char>();
    int now = num[0];
    for (int i = 0; i < op.Count; i++)
    {
        int level = op[i] == '*' ? 2 : 1;
        while (wait.Count > 0 && (wait[wait.Count - 1] == '*' ? 2 : 1) >= level)
        {
            char o = wait[^1];
            wait.RemoveAt(wait.Count - 1);
            int a = left[^1];
            left.RemoveAt(left.Count - 1);
            now = o == '*' ? a * now : o == '+' ? a + now : a - now;
        }
        left.Add(now);
        wait.Add(op[i]);
        now = num[i + 1];
    }
    while (wait.Count > 0)
    {
        char o = wait[^1];
        wait.RemoveAt(wait.Count - 1);
        int a = left[^1];
        left.RemoveAt(left.Count - 1);
        now = o == '*' ? a * now : o == '+' ? a + now : a - now;
    }
    return now;
}
```
