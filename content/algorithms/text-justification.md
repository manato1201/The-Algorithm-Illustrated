---
name: 文章の両端そろえ
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(文字数)
summary: "1 行の幅に入るだけ語を詰め、空白を配って右端までそろえる。"
---

## 概要

活字の時代、職人は語の間に薄い板をはさんで行の端をそろえていた。余った空白を語の間に同じだけ配り、割り切れない分は左から 1 つずつ足す。画面の文章の組み方の基本で、行全体の見ばえを考えるなら動的計画法になる。

## 仕組み

1. 幅を超えないあいだ、語を行に入れる
2. 余った空白を、語の間の数で割って配る
3. 割り切れない分は、左の間から 1 つずつ足す
4. 最後の行は左にそろえる

## 特性・トレードオフ

- **計算量**: 文字数に比例
- **よりきれいに**: クヌースとプラスの方法は、段落全体で行の切れ目を選ぶ

## 実装例

`justify(["The","quick","brown","fox","jumps","over","a","lazy","dog"],14)` の結果は `["The      quick","brown      fox","jumps  over  a","lazy dog      "]`(図と同じ入力)。

```python
def justify(words: list[str], width: int) -> list[str]:
    lines: list[str] = []
    i = 0
    while i < len(words):
        j = i
        used = 0
        while j < len(words) and used + len(words[j]) + (j - i) <= width:
            used += len(words[j])
            j += 1
        gaps = j - i - 1
        room = width - used
        last = j == len(words)
        line = ""
        for k in range(i, j):
            line += words[k]
            space = 0
            if k - i < gaps:
                space = 1 if last else room // gaps + (1 if k - i < room % gaps else 0)
            for t in range(space):
                line += " "
        while len(line) < width:
            line += " "
        lines.append(line)
        i = j
    return lines
```

```typescript
function justify(words: string[], width: number): string[] {
  const lines: string[] = [];
  let i = 0;
  while (i < words.length) {
    let j = i;
    let used = 0;
    while (j < words.length && used + words[j].length + (j - i) <= width) {
      used += words[j].length;
      j++;
    }
    const gaps = j - i - 1;
    const room = width - used;
    const last = j === words.length;
    let line = "";
    for (let k = i; k < j; k++) {
      line += words[k];
      let space = 0;
      if (k - i < gaps) {
        space = last ? 1 : Math.floor(room / gaps) + (k - i < room % gaps ? 1 : 0);
      }
      for (let t = 0; t < space; t++) {
        line += " ";
      }
    }
    while (line.length < width) {
      line += " ";
    }
    lines.push(line);
    i = j;
  }
  return lines;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::string> justify(const std::vector<std::string>& words, int width) {
    std::vector<std::string> lines;
    int i = 0;
    while (i < (int)words.size()) {
        int j = i;
        int used = 0;
        while (j < (int)words.size() && used + (int)words[j].size() + (j - i) <= width) {
            used += (int)words[j].size();
            j++;
        }
        int gaps = j - i - 1;
        int room = width - used;
        bool last = j == (int)words.size();
        std::string line = "";
        for (int k = i; k < j; k++) {
            line += words[k];
            int space = 0;
            if (k - i < gaps) {
                space = last ? 1 : room / gaps + (k - i < room % gaps ? 1 : 0);
            }
            for (int t = 0; t < space; t++) {
                line += " ";
            }
        }
        while ((int)line.size() < width) {
            line += " ";
        }
        lines.push_back(line);
        i = j;
    }
    return lines;
}
```

```rust
fn justify(words: &[String], width: i32) -> Vec<String> {
    let mut lines: Vec<String> = vec![];
    let mut i: i32 = 0;
    while i < words.len() as i32 {
        let mut j = i;
        let mut used: i32 = 0;
        while j < words.len() as i32 && used + words[j as usize].len() as i32 + (j - i) <= width {
            used += words[j as usize].len() as i32;
            j += 1;
        }
        let gaps = j - i - 1;
        let room = width - used;
        let last = j == words.len() as i32;
        let mut line = "".to_string();
        for k in i..j {
            line.push_str(&words[k as usize]);
            let mut space: i32 = 0;
            if k - i < gaps {
                space = if last { 1 } else { room / gaps + (if k - i < room % gaps { 1 } else { 0 }) };
            }
            for t in 0..space {
                line.push_str(" ");
            }
        }
        while (line.len() as i32) < width {
            line.push_str(" ");
        }
        lines.push(line.clone());
        i = j;
    }
    lines
}
```

```csharp
static List<string> Justify(List<string> words, int width)
{
    var lines = new List<string>();
    int i = 0;
    while (i < words.Count)
    {
        int j = i;
        int used = 0;
        while (j < words.Count && used + words[j].Length + (j - i) <= width)
        {
            used += words[j].Length;
            j++;
        }
        int gaps = j - i - 1;
        int room = width - used;
        bool last = j == words.Count;
        string line = "";
        for (int k = i; k < j; k++)
        {
            line += words[k];
            int space = 0;
            if (k - i < gaps)
            {
                space = last ? 1 : room / gaps + (k - i < room % gaps ? 1 : 0);
            }
            for (int t = 0; t < space; t++)
            {
                line += " ";
            }
        }
        while (line.Length < width)
        {
            line += " ";
        }
        lines.Add(line);
        i = j;
    }
    return lines;
}
```
