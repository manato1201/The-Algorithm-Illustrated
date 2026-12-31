---
name: 操作変換(OT)
category: 分散システム
subcategory: データ分散・整合性
complexity: 変換 1 回が O(1)
summary: 同時に行われた編集の「場所の番号」を、相手の編集の分だけずらしてから当てはめ、2 人の文章を同じにする。
---

## 概要

1989 年、エリスとギブスは、離れた人が同じ文章を同時に直す仕組みを作り、相手の操作をそのまま当てると場所がずれることに気付いた。そこで、操作の番号を直してから当てる方法を考えた。のちに、ブラウザで使う共同編集の文書にも採り入れられた。

## 仕組み

1. 自分の操作は、待たずにすぐ当てる
2. 相手の操作が届いたら、自分の操作の分だけ場所をずらす
3. ずらした操作を当てる

## 特性・トレードオフ

- **守る式**: A の後に「ずらした B」 = B の後に「ずらした A」
- **弱点**: 操作の種類や人数が増えると、ずらし方がとても難しくなる

## 実装例

`transform("PLAN",[[1,2,73],[0,3,0],[1,0,65],[1,4,90]],[[1,0,88],[1,1,89],[0,1,0],[0,2,0]])` の結果は `[["XPLIAN","XPLIAN"],["PYLA","PYLA"],["APAN","APAN"],["PLNZ","PLNZ"]]`(図と同じ入力)。

```python
def shift(a: list[int], b: list[int], first: bool) -> list[int]:
    # 操作 a を、先に当てた b の分だけずらす。[1 = 入れる / 0 = 消す, 場所, 文字]
    if b[0] == 1 and (b[1] < a[1] or b[1] == a[1] and (a[0] == 0 or not first)):
        return [a[0], a[1] + 1, a[2]]
    if b[0] == 0 and b[1] < a[1]:
        return [a[0], a[1] - 1, a[2]]
    return [a[0], a[1], a[2]]


def edit(text: str, op: list[int]) -> str:
    if op[0] == 1:
        return text[0:op[1]] + chr(op[2]) + text[op[1]:]
    return text[0:op[1]] + text[op[1] + 1:]


def transform(text: str, left: list[list[int]], right: list[list[int]]) -> list[list[str]]:
    out: list[list[str]] = []
    for i in range(len(left)):
        a = left[i]
        b = right[i]
        mine = edit(text, a)
        yours = edit(text, b)
        b2 = shift(b, a, False)
        a2 = shift(a, b, True)
        mine = edit(mine, b2)
        yours = edit(yours, a2)
        out.append([mine, yours])
    return out
```

```typescript
function shift(a: number[], b: number[], first: boolean): number[] {
  // 操作 a を、先に当てた b の分だけずらす。[1 = 入れる / 0 = 消す, 場所, 文字]
  if (b[0] === 1 && (b[1] < a[1] || b[1] === a[1] && (a[0] === 0 || !first))) {
    return [a[0], a[1] + 1, a[2]];
  }
  if (b[0] === 0 && b[1] < a[1]) {
    return [a[0], a[1] - 1, a[2]];
  }
  return [a[0], a[1], a[2]];
}

function edit(text: string, op: number[]): string {
  if (op[0] === 1) {
    return text.slice(0, op[1]) + String.fromCharCode(op[2]) + text.slice(op[1]);
  }
  return text.slice(0, op[1]) + text.slice(op[1] + 1);
}

function transform(text: string, left: number[][], right: number[][]): string[][] {
  const out: string[][] = [];
  for (let i = 0; i < left.length; i++) {
    const a = left[i];
    const b = right[i];
    let mine = edit(text, a);
    let yours = edit(text, b);
    const b2 = shift(b, a, false);
    const a2 = shift(a, b, true);
    mine = edit(mine, b2);
    yours = edit(yours, a2);
    out.push([mine, yours]);
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> shift(const std::vector<int>& a, const std::vector<int>& b, bool first) {
    // 操作 a を、先に当てた b の分だけずらす。[1 = 入れる / 0 = 消す, 場所, 文字]
    if (b[0] == 1 && (b[1] < a[1] || b[1] == a[1] && (a[0] == 0 || !first))) {
        return std::vector<int>{a[0], a[1] + 1, a[2]};
    }
    if (b[0] == 0 && b[1] < a[1]) {
        return std::vector<int>{a[0], a[1] - 1, a[2]};
    }
    return std::vector<int>{a[0], a[1], a[2]};
}

std::string edit(const std::string& text, const std::vector<int>& op) {
    if (op[0] == 1) {
        return text.substr(0, op[1] - 0) + (char)op[2] + text.substr(op[1]);
    }
    return text.substr(0, op[1] - 0) + text.substr(op[1] + 1);
}

std::vector<std::vector<std::string>> transform(const std::string& text, const std::vector<std::vector<int>>& left, const std::vector<std::vector<int>>& right) {
    std::vector<std::vector<std::string>> out;
    for (int i = 0; i < (int)left.size(); i++) {
        std::vector<int> a = left[i];
        std::vector<int> b = right[i];
        std::string mine = edit(text, a);
        std::string yours = edit(text, b);
        std::vector<int> b2 = shift(b, a, false);
        std::vector<int> a2 = shift(a, b, true);
        mine = edit(mine, b2);
        yours = edit(yours, a2);
        out.push_back(std::vector<std::string>{mine, yours});
    }
    return out;
}
```

```rust
fn shift(a: &[i32], b: &[i32], first: bool) -> Vec<i32> {
    // 操作 a を、先に当てた b の分だけずらす。[1 = 入れる / 0 = 消す, 場所, 文字]
    if b[0] == 1 && (b[1] < a[1] || b[1] == a[1] && (a[0] == 0 || !first)) {
        return vec![a[0], a[1] + 1, a[2]];
    }
    if b[0] == 0 && b[1] < a[1] {
        return vec![a[0], a[1] - 1, a[2]];
    }
    vec![a[0], a[1], a[2]]
}

fn edit(text: &str, op: &[i32]) -> String {
    if op[0] == 1 {
        return format!("{}{}{}", text[0..op[1] as usize].to_string(), op[2] as u8 as char, text[op[1] as usize..].to_string());
    }
    format!("{}{}", text[0..op[1] as usize].to_string(), text[(op[1] + 1) as usize..].to_string())
}

fn transform(text: &str, left: &[Vec<i32>], right: &[Vec<i32>]) -> Vec<Vec<String>> {
    let mut out: Vec<Vec<String>> = vec![];
    for i in 0..left.len() as i32 {
        let a = left[i as usize].clone();
        let b = right[i as usize].clone();
        let mut mine = edit(text, &a);
        let mut yours = edit(text, &b);
        let b2 = shift(&b, &a, false);
        let a2 = shift(&a, &b, true);
        mine = edit(&mine, &b2);
        yours = edit(&yours, &a2);
        out.push(vec![mine.clone(), yours.clone()]);
    }
    out
}
```

```csharp
static List<int> Shift(List<int> a, List<int> b, bool first)
{
    // 操作 a を、先に当てた b の分だけずらす。[1 = 入れる / 0 = 消す, 場所, 文字]
    if (b[0] == 1 && (b[1] < a[1] || b[1] == a[1] && (a[0] == 0 || !first)))
    {
        return new List<int> { a[0], a[1] + 1, a[2] };
    }
    if (b[0] == 0 && b[1] < a[1])
    {
        return new List<int> { a[0], a[1] - 1, a[2] };
    }
    return new List<int> { a[0], a[1], a[2] };
}

static string Edit(string text, List<int> op)
{
    if (op[0] == 1)
    {
        return text.Substring(0, op[1] - 0) + (char)op[2] + text.Substring(op[1]);
    }
    return text.Substring(0, op[1] - 0) + text.Substring(op[1] + 1);
}

static List<List<string>> Transform(string text, List<List<int>> left, List<List<int>> right)
{
    var @out = new List<List<string>>();
    for (int i = 0; i < left.Count; i++)
    {
        List<int> a = left[i];
        List<int> b = right[i];
        string mine = Edit(text, a);
        string yours = Edit(text, b);
        List<int> b2 = Shift(b, a, false);
        List<int> a2 = Shift(a, b, true);
        mine = Edit(mine, b2);
        yours = Edit(yours, a2);
        @out.Add(new List<string> { mine, yours });
    }
    return @out;
}
```
