---
name: 数当て(残る候補をいちばん減らす)
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: "1 手が O(候補²)"
summary: 「場所も合う数」と「数だけ合う数」の返事から、あり得る答えをしぼる。最悪の場合に残る候補が最も少ない手を選ぶ。
---

## 概要

紙と鉛筆で遊ぶ「ヒット・アンド・ブロー」は 100 年以上前からあり、1970 年に、色のピンを使うマスターマインドとして売り出された。1977 年、クヌースは、残る候補の最悪の数をいちばん小さくする手を選べば、必ず 5 手以内に当てられることを示した。返事の情報を使い切る、考え方の見本。

## 仕組み

1. あり得る答えを全部並べる
2. それぞれの手について、返事ごとに残る候補の数を数える
3. 最悪の数がいちばん小さい手を選ぶ
4. 返事に合わない候補を消す
5. 候補が 1 つになるまでくり返す

## 特性・トレードオフ

- **別の選び方**: 平均の残りを減らす、情報量を最大にする
- **本家**: 6 色 4 本なら、最悪でも 5 手

## 実装例

`numberGuess([4,2,5])` の結果は `[[1,2,3],[1,4,5],[4,2,5]]`(図と同じ入力)。

```python
def number_guess(secret: list[int]) -> list[list[int]]:
    cand: list[list[int]] = []
    out: list[list[int]] = []
    for a in range(1, 6):
        for b in range(1, 6):
            for c in range(1, 6):
                if a != b and b != c and a != c:
                    cand.append([a, b, c])
    all = [row[:] for row in cand]
    while True:
        pick = 0
        least = 1000
        for i in range(len(cand)):
            many = [0] * 16
            for s in cand:
                hit = 0
                blow = 0
                for p in range(3):
                    for q in range(3):
                        if cand[i][p] == s[q]:
                            if p == q:
                                hit += 1
                            else:
                                blow += 1
                many[hit * 4 + blow] += 1
            worst = max(many)
            if worst < least:
                least = worst
                pick = i
        g = cand[pick][:]
        out.append(g[:])
        h = 0
        b = 0
        for p in range(3):
            for q in range(3):
                if g[p] == secret[q]:
                    if p == q:
                        h += 1
                    else:
                        b += 1
        next_: list[list[int]] = []
        for s in cand:
            hit = 0
            blow = 0
            for p in range(3):
                for q in range(3):
                    if g[p] == s[q]:
                        if p == q:
                            hit += 1
                        else:
                            blow += 1
            if hit == h and blow == b:
                next_.append(s[:])
        cand = next_
        if h == 3:
            break
    return out
```

```typescript
function numberGuess(secret: number[]): number[][] {
  let cand: number[][] = [];
  const out: number[][] = [];
  for (let a = 1; a <= 5; a++) {
    for (let b = 1; b <= 5; b++) {
      for (let c = 1; c <= 5; c++) {
        if (a !== b && b !== c && a !== c) {
          cand.push([a, b, c]);
        }
      }
    }
  }
  const all = cand.map((row) => [...row]);
  while (true) {
    let pick = 0;
    let least = 1000;
    for (let i = 0; i < cand.length; i++) {
      const many = Array<number>(16).fill(0);
      for (const s of cand) {
        let hit = 0;
        let blow = 0;
        for (let p = 0; p < 3; p++) {
          for (let q = 0; q < 3; q++) {
            if (cand[i][p] === s[q]) {
              if (p === q) {
                hit++;
              } else {
                blow++;
              }
            }
          }
        }
        many[hit * 4 + blow]++;
      }
      const worst = Math.max(...many);
      if (worst < least) {
        least = worst;
        pick = i;
      }
    }
    const g = [...cand[pick]];
    out.push([...g]);
    let h = 0;
    let b = 0;
    for (let p = 0; p < 3; p++) {
      for (let q = 0; q < 3; q++) {
        if (g[p] === secret[q]) {
          if (p === q) {
            h++;
          } else {
            b++;
          }
        }
      }
    }
    const next: number[][] = [];
    for (const s of cand) {
      let hit = 0;
      let blow = 0;
      for (let p = 0; p < 3; p++) {
        for (let q = 0; q < 3; q++) {
          if (g[p] === s[q]) {
            if (p === q) {
              hit++;
            } else {
              blow++;
            }
          }
        }
      }
      if (hit === h && blow === b) {
        next.push([...s]);
      }
    }
    cand = next;
    if (h === 3) {
      break;
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> numberGuess(const std::vector<int>& secret) {
    std::vector<std::vector<int>> cand;
    std::vector<std::vector<int>> out;
    for (int a = 1; a <= 5; a++) {
        for (int b = 1; b <= 5; b++) {
            for (int c = 1; c <= 5; c++) {
                if (a != b && b != c && a != c) {
                    cand.push_back(std::vector<int>{a, b, c});
                }
            }
        }
    }
    std::vector<std::vector<int>> all = cand;
    while (true) {
        int pick = 0;
        int least = 1000;
        for (int i = 0; i < (int)cand.size(); i++) {
            std::vector<int> many(16, 0);
            for (const std::vector<int>& s : cand) {
                int hit = 0;
                int blow = 0;
                for (int p = 0; p < 3; p++) {
                    for (int q = 0; q < 3; q++) {
                        if (cand[i][p] == s[q]) {
                            if (p == q) {
                                hit++;
                            } else {
                                blow++;
                            }
                        }
                    }
                }
                many[hit * 4 + blow]++;
            }
            int worst = *std::max_element(many.begin(), many.end());
            if (worst < least) {
                least = worst;
                pick = i;
            }
        }
        std::vector<int> g = cand[pick];
        out.push_back(g);
        int h = 0;
        int b = 0;
        for (int p = 0; p < 3; p++) {
            for (int q = 0; q < 3; q++) {
                if (g[p] == secret[q]) {
                    if (p == q) {
                        h++;
                    } else {
                        b++;
                    }
                }
            }
        }
        std::vector<std::vector<int>> next;
        for (const std::vector<int>& s : cand) {
            int hit = 0;
            int blow = 0;
            for (int p = 0; p < 3; p++) {
                for (int q = 0; q < 3; q++) {
                    if (g[p] == s[q]) {
                        if (p == q) {
                            hit++;
                        } else {
                            blow++;
                        }
                    }
                }
            }
            if (hit == h && blow == b) {
                next.push_back(s);
            }
        }
        cand = next;
        if (h == 3) {
            break;
        }
    }
    return out;
}
```

```rust
fn number_guess(secret: &[i32]) -> Vec<Vec<i32>> {
    let mut cand: Vec<Vec<i32>> = vec![];
    let mut out: Vec<Vec<i32>> = vec![];
    for a in 1..=5 {
        for b in 1..=5 {
            for c in 1..=5 {
                if a != b && b != c && a != c {
                    cand.push(vec![a, b, c]);
                }
            }
        }
    }
    let all = cand.clone();
    loop {
        let mut pick: i32 = 0;
        let mut least: i32 = 1000;
        for i in 0..cand.len() as i32 {
            let mut many = vec![0; 16];
            for s in &cand {
                let mut hit: i32 = 0;
                let mut blow: i32 = 0;
                for p in 0..3 {
                    for q in 0..3 {
                        if cand[i as usize][p as usize] == s[q as usize] {
                            if p == q {
                                hit += 1;
                            } else {
                                blow += 1;
                            }
                        }
                    }
                }
                many[(hit * 4 + blow) as usize] += 1;
            }
            let worst = *many.iter().max().unwrap();
            if worst < least {
                least = worst;
                pick = i;
            }
        }
        let g = cand[pick as usize].clone();
        out.push(g.clone());
        let mut h: i32 = 0;
        let mut b: i32 = 0;
        for p in 0..3 {
            for q in 0..3 {
                if g[p as usize] == secret[q as usize] {
                    if p == q {
                        h += 1;
                    } else {
                        b += 1;
                    }
                }
            }
        }
        let mut next: Vec<Vec<i32>> = vec![];
        for s in &cand {
            let mut hit: i32 = 0;
            let mut blow: i32 = 0;
            for p in 0..3 {
                for q in 0..3 {
                    if g[p as usize] == s[q as usize] {
                        if p == q {
                            hit += 1;
                        } else {
                            blow += 1;
                        }
                    }
                }
            }
            if hit == h && blow == b {
                next.push(s.clone());
            }
        }
        cand = next.clone();
        if h == 3 {
            break;
        }
    }
    out
}
```

```csharp
static List<List<int>> NumberGuess(List<int> secret)
{
    var cand = new List<List<int>>();
    var @out = new List<List<int>>();
    for (int a = 1; a <= 5; a++)
    {
        for (int b = 1; b <= 5; b++)
        {
            for (int c = 1; c <= 5; c++)
            {
                if (a != b && b != c && a != c)
                {
                    cand.Add(new List<int> { a, b, c });
                }
            }
        }
    }
    List<List<int>> all = cand.Select(row => new List<int>(row)).ToList();
    while (true)
    {
        int pick = 0;
        int least = 1000;
        for (int i = 0; i < cand.Count; i++)
        {
            List<int> many = Enumerable.Repeat(0, 16).ToList();
            foreach (List<int> s in cand)
            {
                int hit = 0;
                int blow = 0;
                for (int p = 0; p < 3; p++)
                {
                    for (int q = 0; q < 3; q++)
                    {
                        if (cand[i][p] == s[q])
                        {
                            if (p == q)
                            {
                                hit++;
                            }
                            else
                            {
                                blow++;
                            }
                        }
                    }
                }
                many[hit * 4 + blow]++;
            }
            int worst = many.Max();
            if (worst < least)
            {
                least = worst;
                pick = i;
            }
        }
        var g = new List<int>(cand[pick]);
        @out.Add(new List<int>(g));
        int h = 0;
        int b = 0;
        for (int p = 0; p < 3; p++)
        {
            for (int q = 0; q < 3; q++)
            {
                if (g[p] == secret[q])
                {
                    if (p == q)
                    {
                        h++;
                    }
                    else
                    {
                        b++;
                    }
                }
            }
        }
        var next = new List<List<int>>();
        foreach (List<int> s in cand)
        {
            int hit = 0;
            int blow = 0;
            for (int p = 0; p < 3; p++)
            {
                for (int q = 0; q < 3; q++)
                {
                    if (g[p] == s[q])
                    {
                        if (p == q)
                        {
                            hit++;
                        }
                        else
                        {
                            blow++;
                        }
                    }
                }
            }
            if (hit == h && blow == b)
            {
                next.Add(new List<int>(s));
            }
        }
        cand = next;
        if (h == 3)
        {
            break;
        }
    }
    return @out;
}
```
