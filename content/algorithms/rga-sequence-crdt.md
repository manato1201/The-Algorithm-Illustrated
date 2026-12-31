---
name: RGA(文章を合わせる CRDT)
category: 分散システム
subcategory: データ分散・整合性
complexity: 入れるのに O(長さ)
summary: 文字ごとに「どの文字の後ろに入れたか」と番号を持たせ、同時に書いても、全員が同じ並びになる文章を作る。
---

## 概要

2 人が同時に同じ文章を直すと、「3 文字目に入れる」という指示は、相手の直しでずれてしまう。2011 年、ローらは、場所の番号ではなく「この文字の後ろ」と名前で指す方法をまとめた。まとめ役のサーバーがなくても使える共同編集の、土台の 1 つになった。

## 仕組み

1. 文字に(時計, 書いた人)の番号を付ける
2. 「どの番号の後ろか」と一緒に送る
3. 同じ場所に重なったら、番号の大きい方を前に置く
4. 消した文字は、印だけ付けて残す

## 特性・トレードオフ

- **長所**: 届く順番が違っても、同じ文章になる
- **弱点**: 消した文字の印がたまっていく

## 実装例

`rga([[11,0,72],[21,11,73],[32,21,33],[31,21,63],[41,11,69]],[[2,0,1,3,4],[0,1,3,2,4]],21)` の結果は `[[72,69,33,63],[72,69,33,63]]`(図と同じ入力)。

```python
def rga(ops: list[list[int]], orders: list[list[int]], erase: int) -> list[list[int]]:
    # 操作 = [番号, どの番号の後ろか, 文字]。番号の 1 の位が書いた人
    out: list[list[int]] = []
    for order in orders:
        who = len(out)
        ids = [0]
        text = [32]
        wait: list[int] = []
        for k in order:
            wait.append(k)
            more = True
            while more:
                more = False
                w = 0
                while w < len(wait):
                    id_ = ops[wait[w]][0]
                    after = ops[wait[w]][1]
                    ch = ops[wait[w]][2]
                    if not after in ids:
                        w += 1
                        continue
                    at = ids.index(after) + 1
                    while at < len(ids) and ids[at] > id_:
                        at += 1
                    ids.insert(at, id_)
                    text.insert(at, ch)
                    wait.pop(w)
                    more = True
                    break
                    w += 1
        line: list[int] = []
        for i in range(1, len(ids)):
            if ids[i] != erase:
                line.append(text[i])
        out.append(line)
    return out
```

```typescript
function rga(ops: number[][], orders: number[][], erase: number): number[][] {
  // 操作 = [番号, どの番号の後ろか, 文字]。番号の 1 の位が書いた人
  const out: number[][] = [];
  for (const order of orders) {
    const who = out.length;
    const ids = [0];
    const text = [32];
    const wait: number[] = [];
    for (const k of order) {
      wait.push(k);
      let more = true;
      while (more) {
        more = false;
        for (let w = 0; w < wait.length; w++) {
          const id = ops[wait[w]][0];
          const after = ops[wait[w]][1];
          const ch = ops[wait[w]][2];
          if (!ids.includes(after)) {
            continue;
          }
          let at = ids.indexOf(after) + 1;
          while (at < ids.length && ids[at] > id) {
            at++;
          }
          ids.splice(at, 0, id);
          text.splice(at, 0, ch);
          wait.splice(w, 1);
          more = true;
          break;
        }
      }
    }
    const line: number[] = [];
    for (let i = 1; i < ids.length; i++) {
      if (ids[i] !== erase) {
        line.push(text[i]);
      }
    }
    out.push(line);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> rga(const std::vector<std::vector<int>>& ops, const std::vector<std::vector<int>>& orders, int erase) {
    // 操作 = [番号, どの番号の後ろか, 文字]。番号の 1 の位が書いた人
    std::vector<std::vector<int>> out;
    for (const std::vector<int>& order : orders) {
        int who = (int)out.size();
        std::vector<int> ids = {0};
        std::vector<int> text = {32};
        std::vector<int> wait;
        for (int k : order) {
            wait.push_back(k);
            bool more = true;
            while (more) {
                more = false;
                for (int w = 0; w < (int)wait.size(); w++) {
                    int id = ops[wait[w]][0];
                    int after = ops[wait[w]][1];
                    int ch = ops[wait[w]][2];
                    if (!(std::find(ids.begin(), ids.end(), after) != ids.end())) {
                        continue;
                    }
                    int at = (int)(std::find(ids.begin(), ids.end(), after) - ids.begin()) + 1;
                    while (at < (int)ids.size() && ids[at] > id) {
                        at++;
                    }
                    ids.insert(ids.begin() + at, id);
                    text.insert(text.begin() + at, ch);
                    wait.erase(wait.begin() + w);
                    more = true;
                    break;
                }
            }
        }
        std::vector<int> line;
        for (int i = 1; i < (int)ids.size(); i++) {
            if (ids[i] != erase) {
                line.push_back(text[i]);
            }
        }
        out.push_back(line);
    }
    return out;
}
```

```rust
fn rga(ops: &[Vec<i32>], orders: &[Vec<i32>], erase: i32) -> Vec<Vec<i32>> {
    // 操作 = [番号, どの番号の後ろか, 文字]。番号の 1 の位が書いた人
    let mut out: Vec<Vec<i32>> = vec![];
    for order in orders {
        let who = out.len() as i32;
        let mut ids = vec![0];
        let mut text = vec![32];
        let mut wait: Vec<i32> = vec![];
        for &k in order {
            wait.push(k);
            let mut more = true;
            while more {
                more = false;
                let mut w: i32 = 0;
                while w < wait.len() as i32 {
                    let id = ops[wait[w as usize] as usize][0];
                    let after = ops[wait[w as usize] as usize][1];
                    let ch = ops[wait[w as usize] as usize][2];
                    if !ids.contains(&after) {
                        w += 1;
                        continue;
                    }
                    let mut at = ids.iter().position(|v| *v == after).unwrap() as i32 + 1;
                    while at < ids.len() as i32 && ids[at as usize] > id {
                        at += 1;
                    }
                    ids.insert(at as usize, id);
                    text.insert(at as usize, ch);
                    wait.remove(w as usize);
                    more = true;
                    break;
                    w += 1;
                }
            }
        }
        let mut line: Vec<i32> = vec![];
        for i in 1..ids.len() as i32 {
            if ids[i as usize] != erase {
                line.push(text[i as usize]);
            }
        }
        out.push(line.clone());
    }
    out
}
```

```csharp
static List<List<int>> Rga(List<List<int>> ops, List<List<int>> orders, int erase)
{
    // 操作 = [番号, どの番号の後ろか, 文字]。番号の 1 の位が書いた人
    var @out = new List<List<int>>();
    foreach (List<int> order in orders)
    {
        int who = @out.Count;
        var ids = new List<int> { 0 };
        var text = new List<int> { 32 };
        var wait = new List<int>();
        foreach (int k in order)
        {
            wait.Add(k);
            bool more = true;
            while (more)
            {
                more = false;
                for (int w = 0; w < wait.Count; w++)
                {
                    int id = ops[wait[w]][0];
                    int after = ops[wait[w]][1];
                    int ch = ops[wait[w]][2];
                    if (!ids.Contains(after))
                    {
                        continue;
                    }
                    int at = ids.IndexOf(after) + 1;
                    while (at < ids.Count && ids[at] > id)
                    {
                        at++;
                    }
                    ids.Insert((int)(at), id);
                    text.Insert((int)(at), ch);
                    wait.RemoveAt((int)(w));
                    more = true;
                    break;
                }
            }
        }
        var line = new List<int>();
        for (int i = 1; i < ids.Count; i++)
        {
            if (ids[i] != erase)
            {
                line.Add(text[i]);
            }
        }
        @out.Add(line);
    }
    return @out;
}
```
