---
name: ギャップバッファ
category: データ構造
subcategory: 木構造
complexity: カーソル位置の挿入 ならし O(1)
summary: カーソルの場所に空きを置いておき、文字の入力を速くする文章の持ち方。
---

## 概要

文を書くとき、入力はほとんどカーソルの近くで起きる。空きを文の最後ではなくカーソルの場所に置いておけば、1 文字入れるたびに後ろをずらさずに済む。カーソルが動いたときだけ、またいだ文字を空きの反対側へ移す。Emacs がこの方法を使っている。

## 仕組み

1. 配列の中に、カーソルの場所から始まる空きを作る
2. 入力は空きの左端に書き、消すときは空きを広げる
3. カーソルを動かしたら、間の文字を空きの反対側へ移す

## 特性・トレードオフ

- **計算量**: 続けての入力は O(1)、遠くへ動くと O(距離)
- **空きがなくなったら**: 大きな配列に移す

## 実装例

`gapBuffer("helo wrld",[3,7],"lo",14)` の結果は `"hello world"`(図と同じ入力)。

```python
def gap_buffer(first: str, moves: list[int], typed: str, size: int) -> str:
    buf = list(first)
    from_ = len(buf)
    to = size
    while len(buf) < size:
        buf.append(" ")
    for k in range(len(moves)):
        while from_ > moves[k]:
            from_ -= 1
            to -= 1
            buf[to] = buf[from_]
        while from_ < moves[k]:
            buf[from_] = buf[to]
            from_ += 1
            to += 1
        buf[from_] = typed[k]
        from_ += 1
    out: list[str] = []
    for i in range(size):
        if i < from_ or i >= to:
            out.append(buf[i])
    return "".join(out)
```

```typescript
function gapBuffer(first: string, moves: number[], typed: string, size: number): string {
  const buf: string[] = [...first];
  let from = buf.length;
  let to = size;
  while (buf.length < size) {
    buf.push(" ");
  }
  for (let k = 0; k < moves.length; k++) {
    while (from > moves[k]) {
      from--;
      to--;
      buf[to] = buf[from];
    }
    while (from < moves[k]) {
      buf[from] = buf[to];
      from++;
      to++;
    }
    buf[from] = typed[k];
    from++;
  }
  const out: string[] = [];
  for (let i = 0; i < size; i++) {
    if (i < from || i >= to) {
      out.push(buf[i]);
    }
  }
  return out.join("");
}
```

```cpp
#include <string>
#include <vector>

std::string gapBuffer(const std::string& first, const std::vector<int>& moves, const std::string& typed, int size) {
    std::vector<char> buf = std::vector<char>(first.begin(), first.end());
    int from = (int)buf.size();
    int to = size;
    while ((int)buf.size() < size) {
        buf.push_back(' ');
    }
    for (int k = 0; k < (int)moves.size(); k++) {
        while (from > moves[k]) {
            from--;
            to--;
            buf[to] = buf[from];
        }
        while (from < moves[k]) {
            buf[from] = buf[to];
            from++;
            to++;
        }
        buf[from] = typed[k];
        from++;
    }
    std::vector<char> out;
    for (int i = 0; i < size; i++) {
        if (i < from || i >= to) {
            out.push_back(buf[i]);
        }
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn gap_buffer(first: &str, moves: &[i32], typed: &str, size: i32) -> String {
    let mut buf = first.chars().collect::<Vec<char>>();
    let mut from = buf.len() as i32;
    let mut to = size;
    while (buf.len() as i32) < size {
        buf.push(' ');
    }
    for k in 0..moves.len() as i32 {
        while from > moves[k as usize] {
            from -= 1;
            to -= 1;
            buf[to as usize] = buf[from as usize];
        }
        while from < moves[k as usize] {
            buf[from as usize] = buf[to as usize];
            from += 1;
            to += 1;
        }
        buf[from as usize] = typed.as_bytes()[k as usize] as char;
        from += 1;
    }
    let mut out: Vec<char> = vec![];
    for i in 0..size {
        if i < from || i >= to {
            out.push(buf[i as usize]);
        }
    }
    out.iter().collect::<String>()
}
```

```csharp
static string GapBuffer(string first, List<int> moves, string typed, int size)
{
    List<char> buf = first.ToList();
    int from = buf.Count;
    int to = size;
    while (buf.Count < size)
    {
        buf.Add(' ');
    }
    for (int k = 0; k < moves.Count; k++)
    {
        while (from > moves[k])
        {
            from--;
            to--;
            buf[to] = buf[from];
        }
        while (from < moves[k])
        {
            buf[from] = buf[to];
            from++;
            to++;
        }
        buf[from] = typed[k];
        from++;
    }
    var @out = new List<char>();
    for (int i = 0; i < size; i++)
    {
        if (i < from || i >= to)
        {
            @out.Add(buf[i]);
        }
    }
    return string.Concat(@out);
}
```
