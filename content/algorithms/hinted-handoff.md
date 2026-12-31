---
name: ヒンテッドハンドオフ(預かりメモ)
category: 分散システム
subcategory: データ分散・整合性
complexity: 書きこみに O(複製の数)
summary: 止まっている台の分の書きこみを、別の台がメモ付きで預かり、復帰したら届けて穴を埋める。
---

## 概要

3 台に写しを置く決まりなのに 1 台が止まっていたら、書きこみを断るべきだろうか。2007 年に発表されたアマゾンの Dynamo は、断らずに、次の台が「本当は B の分」と書いたメモと一緒に預かることにした。短い故障なら、お客さんは気付かないまま元に戻る。

## 仕組み

1. 置き場所の台が止まっていたら、輪の次の台を使う
2. 預かった台は「だれの分か」のメモを一緒に残す
3. 復帰に気付いたら、メモの分を届けて消す

## 特性・トレードオフ

- **長所**: 短い故障の間も、書きこみを断らない
- **弱点**: 預かった台も壊れると失われる。長い故障は別の方法で直す

## 実装例

`hintedHandoff(5,3,[[0,7],[1,8],[-1,1],[0,9],[4,5],[1,6],[-2,1]])` の結果は `[[9,0],[9,6],[9,6],[0,6],[0,0],[0,0,0,0,0]]`(図と同じ入力)。

```python
def hinted_handoff(n: int, copies: int, ops: list[list[int]]) -> list[list[int]]:
    # 台ごとの最後の値(キー 0 / キー 1 / キー 4)
    up = [1] * n
    data = [[0] * n for _ in range(n)]
    hint = [[0] * n for _ in range(n)]
    for a, b in ops:
        if a == -1:
            up[b] = 0
            continue
        if a == -2:
            up[b] = 1
            for k in range(n):
                if hint[k][b] == 0:
                    continue
                key = hint[k][b] // 10
                v = hint[k][b] % 10
                data[b][key] = v
                hint[k][b] = 0
            continue
        # 持ち主は、キーの番号から時計回りに copies 台
        spare = a + copies
        for j in range(copies):
            own = (a + j) % n
            if up[own] == 1:
                data[own][a] = b
                continue
            other = spare % n
            spare += 1
            hint[other][own] = a * 10 + b
    out: list[list[int]] = []
    for i in range(n):
        out.append([data[i][0], data[i][1]])
    rest: list[int] = []
    for r in hint:
        rest.append(sum(r))
    out.append(rest)
    return out
```

```typescript
function hintedHandoff(n: number, copies: number, ops: number[][]): number[][] {
  // 台ごとの最後の値(キー 0 / キー 1 / キー 4)
  const up = Array<number>(n).fill(1);
  const data = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const hint = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (const [a, b] of ops) {
    if (a === -1) {
      up[b] = 0;
      continue;
    }
    if (a === -2) {
      up[b] = 1;
      for (let k = 0; k < n; k++) {
        if (hint[k][b] === 0) {
          continue;
        }
        const key = Math.floor(hint[k][b] / 10);
        const v = hint[k][b] % 10;
        data[b][key] = v;
        hint[k][b] = 0;
      }
      continue;
    }
    // 持ち主は、キーの番号から時計回りに copies 台
    let spare = a + copies;
    for (let j = 0; j < copies; j++) {
      const own = (a + j) % n;
      if (up[own] === 1) {
        data[own][a] = b;
        continue;
      }
      const other = spare % n;
      spare++;
      hint[other][own] = a * 10 + b;
    }
  }
  const out: number[][] = [];
  for (let i = 0; i < n; i++) {
    out.push([data[i][0], data[i][1]]);
  }
  const rest: number[] = [];
  for (const r of hint) {
    rest.push(r.reduce((s, x) => s + x, 0));
  }
  out.push(rest);
  return out;
}
```

```cpp
#include <numeric>
#include <vector>

std::vector<std::vector<int>> hintedHandoff(int n, int copies, const std::vector<std::vector<int>>& ops) {
    // 台ごとの最後の値(キー 0 / キー 1 / キー 4)
    std::vector<int> up(n, 1);
    std::vector<std::vector<int>> data(n, std::vector<int>(n, 0));
    std::vector<std::vector<int>> hint(n, std::vector<int>(n, 0));
    for (const auto& item : ops) {
        int a = item[0], b = item[1];
        if (a == -1) {
            up[b] = 0;
            continue;
        }
        if (a == -2) {
            up[b] = 1;
            for (int k = 0; k < n; k++) {
                if (hint[k][b] == 0) {
                    continue;
                }
                int key = hint[k][b] / 10;
                int v = hint[k][b] % 10;
                data[b][key] = v;
                hint[k][b] = 0;
            }
            continue;
        }
        // 持ち主は、キーの番号から時計回りに copies 台
        int spare = a + copies;
        for (int j = 0; j < copies; j++) {
            int own = (a + j) % n;
            if (up[own] == 1) {
                data[own][a] = b;
                continue;
            }
            int other = spare % n;
            spare++;
            hint[other][own] = a * 10 + b;
        }
    }
    std::vector<std::vector<int>> out;
    for (int i = 0; i < n; i++) {
        out.push_back(std::vector<int>{data[i][0], data[i][1]});
    }
    std::vector<int> rest;
    for (const std::vector<int>& r : hint) {
        rest.push_back(std::accumulate(r.begin(), r.end(), 0));
    }
    out.push_back(rest);
    return out;
}
```

```rust
fn hinted_handoff(n: i32, copies: i32, ops: &[Vec<i32>]) -> Vec<Vec<i32>> {
    // 台ごとの最後の値(キー 0 / キー 1 / キー 4)
    let mut up = vec![1; n as usize];
    let mut data = vec![vec![0; n as usize]; n as usize];
    let mut hint = vec![vec![0; n as usize]; n as usize];
    for item in ops {
        let (a, b) = (item[0], item[1]);
        if a == -1 {
            up[b as usize] = 0;
            continue;
        }
        if a == -2 {
            up[b as usize] = 1;
            for k in 0..n {
                if hint[k as usize][b as usize] == 0 {
                    continue;
                }
                let key = hint[k as usize][b as usize] / 10;
                let v = hint[k as usize][b as usize] % 10;
                data[b as usize][key as usize] = v;
                hint[k as usize][b as usize] = 0;
            }
            continue;
        }
        // 持ち主は、キーの番号から時計回りに copies 台
        let mut spare = a + copies;
        for j in 0..copies {
            let own = (a + j) % n;
            if up[own as usize] == 1 {
                data[own as usize][a as usize] = b;
                continue;
            }
            let other = spare % n;
            spare += 1;
            hint[other as usize][own as usize] = a * 10 + b;
        }
    }
    let mut out: Vec<Vec<i32>> = vec![];
    for i in 0..n {
        out.push(vec![data[i as usize][0], data[i as usize][1]]);
    }
    let mut rest: Vec<i32> = vec![];
    for r in &hint {
        rest.push(r.iter().sum::<i32>());
    }
    out.push(rest.clone());
    out
}
```

```csharp
static List<List<int>> HintedHandoff(int n, int copies, List<List<int>> ops)
{
    // 台ごとの最後の値(キー 0 / キー 1 / キー 4)
    List<int> up = Enumerable.Repeat(1, n).ToList();
    List<List<int>> data = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<List<int>> hint = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    foreach (var item in ops)
    {
        int a = item[0], b = item[1];
        if (a == -1)
        {
            up[b] = 0;
            continue;
        }
        if (a == -2)
        {
            up[b] = 1;
            for (int k = 0; k < n; k++)
            {
                if (hint[k][b] == 0)
                {
                    continue;
                }
                int key = hint[k][b] / 10;
                int v = hint[k][b] % 10;
                data[b][key] = v;
                hint[k][b] = 0;
            }
            continue;
        }
        // 持ち主は、キーの番号から時計回りに copies 台
        int spare = a + copies;
        for (int j = 0; j < copies; j++)
        {
            int own = (a + j) % n;
            if (up[own] == 1)
            {
                data[own][a] = b;
                continue;
            }
            int other = spare % n;
            spare++;
            hint[other][own] = a * 10 + b;
        }
    }
    var @out = new List<List<int>>();
    for (int i = 0; i < n; i++)
    {
        @out.Add(new List<int> { data[i][0], data[i][1] });
    }
    var rest = new List<int>();
    foreach (List<int> r in hint)
    {
        rest.Add(r.Sum());
    }
    @out.Add(rest);
    return @out;
}
```
