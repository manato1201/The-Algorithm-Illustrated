---
name: ピーステーブル
category: データ構造
subcategory: 木構造
complexity: 挿入 O(断片の数)
summary: もとの文と、足した文を別々に持ち、「どこから何文字」の表だけを書きかえて編集する。
---

## 概要

もとの文書を 1 文字も書きかえない編集の方法。足した文字は別の場所にためるだけで、文の並びは断片の表が持つ。表を戻せば取り消しになるので、「元に戻す」がとても簡単。古くは Bravo、いまは VS Code の編集部分に使われる。

## 仕組み

1. もとの文は読むだけ、足す文字は追加用の場所の最後に書く
2. 文書は「どちらの文の・何番目から・何文字」の断片の並び
3. 途中に入れるときは、断片を 2 つに切って間にはさむ

## 特性・トレードオフ

- **計算量**: 断片を探す分だけ。木で持てば O(log n)
- **長所**: 取り消しが簡単、大きなファイルもすぐ開ける

## 実装例

`pieceTable("the fox runs",[4,9],["red ","x"])` の結果は `"the red fxox runs"`(図と同じ入力)。

```python
def piece_table(original: str, at: list[int], words: list[str]) -> str:
    added = ""
    piece = [[0, 0, len(original)]]
    for k in range(len(at)):
        next_: list[list[int]] = []
        pos = 0
        for p in piece:
            cut = at[k] - pos
            if cut >= 0 and cut < p[2]:
                if cut > 0:
                    next_.append([p[0], p[1], cut])
                next_.append([1, len(added), len(words[k])])
                next_.append([p[0], p[1] + cut, p[2] - cut])
            else:
                next_.append(p)
            pos += p[2]
        added += words[k]
        piece = next_
    out = ""
    for p in piece:
        out += added[p[1]:p[1] + p[2]] if p[0] == 1 else original[p[1]:p[1] + p[2]]
    return out
```

```typescript
function pieceTable(original: string, at: number[], words: string[]): string {
  let added = "";
  let piece: number[][] = [[0, 0, original.length]];
  for (let k = 0; k < at.length; k++) {
    const next: number[][] = [];
    let pos = 0;
    for (const p of piece) {
      const cut = at[k] - pos;
      if (cut >= 0 && cut < p[2]) {
        if (cut > 0) {
          next.push([p[0], p[1], cut]);
        }
        next.push([1, added.length, words[k].length]);
        next.push([p[0], p[1] + cut, p[2] - cut]);
      } else {
        next.push(p);
      }
      pos += p[2];
    }
    added += words[k];
    piece = next;
  }
  let out = "";
  for (const p of piece) {
    out += p[0] === 1 ? added.slice(p[1], p[1] + p[2]) : original.slice(p[1], p[1] + p[2]);
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::string pieceTable(const std::string& original, const std::vector<int>& at, const std::vector<std::string>& words) {
    std::string added = "";
    std::vector<std::vector<int>> piece = {std::vector<int>{0, 0, (int)original.size()}};
    for (int k = 0; k < (int)at.size(); k++) {
        std::vector<std::vector<int>> next;
        int pos = 0;
        for (const std::vector<int>& p : piece) {
            int cut = at[k] - pos;
            if (cut >= 0 && cut < p[2]) {
                if (cut > 0) {
                    next.push_back(std::vector<int>{p[0], p[1], cut});
                }
                next.push_back(std::vector<int>{1, (int)added.size(), (int)words[k].size()});
                next.push_back(std::vector<int>{p[0], p[1] + cut, p[2] - cut});
            } else {
                next.push_back(p);
            }
            pos += p[2];
        }
        added += words[k];
        piece = next;
    }
    std::string out = "";
    for (const std::vector<int>& p : piece) {
        out += p[0] == 1 ? added.substr(p[1], p[1] + p[2] - p[1]) : original.substr(p[1], p[1] + p[2] - p[1]);
    }
    return out;
}
```

```rust
fn piece_table(original: &str, at: &[i32], words: &[String]) -> String {
    let mut added = "".to_string();
    let mut piece = vec![vec![0, 0, original.len() as i32]];
    for k in 0..at.len() as i32 {
        let mut next: Vec<Vec<i32>> = vec![];
        let mut pos: i32 = 0;
        for p in &piece {
            let cut = at[k as usize] - pos;
            if cut >= 0 && cut < p[2] {
                if cut > 0 {
                    next.push(vec![p[0], p[1], cut]);
                }
                next.push(vec![1, added.len() as i32, words[k as usize].len() as i32]);
                next.push(vec![p[0], p[1] + cut, p[2] - cut]);
            } else {
                next.push(p.clone());
            }
            pos += p[2];
        }
        added.push_str(&words[k as usize]);
        piece = next.clone();
    }
    let mut out = "".to_string();
    for p in &piece {
        out.push_str(&(if p[0] == 1 { added[p[1] as usize..(p[1] + p[2]) as usize].to_string() } else { original[p[1] as usize..(p[1] + p[2]) as usize].to_string() }));
    }
    out
}
```

```csharp
static string PieceTable(string original, List<int> at, List<string> words)
{
    string added = "";
    var piece = new List<List<int>> { new List<int> { 0, 0, original.Length } };
    for (int k = 0; k < at.Count; k++)
    {
        var next = new List<List<int>>();
        int pos = 0;
        foreach (List<int> p in piece)
        {
            int cut = at[k] - pos;
            if (cut >= 0 && cut < p[2])
            {
                if (cut > 0)
                {
                    next.Add(new List<int> { p[0], p[1], cut });
                }
                next.Add(new List<int> { 1, added.Length, words[k].Length });
                next.Add(new List<int> { p[0], p[1] + cut, p[2] - cut });
            }
            else
            {
                next.Add(p);
            }
            pos += p[2];
        }
        added += words[k];
        piece = next;
    }
    string @out = "";
    foreach (List<int> p in piece)
    {
        @out += p[0] == 1 ? added.Substring(p[1], p[1] + p[2] - p[1]) : original.Substring(p[1], p[1] + p[2] - p[1]);
    }
    return @out;
}
```
