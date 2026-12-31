---
name: 数独を解く(候補の少ないマスから)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: 最悪は指数、実際は速い
summary: 行・列・区画で使った数字をビットで持ち、候補がいちばん少ないマスから埋めて、行きづまったら戻る。
---

## 概要

左上から順に試すと、行きづまるまでに長い道を進んでしまう。候補が 1 つしかないマスから埋めれば、迷わず決まるマスが増え、間違いにも早く気づく。1960 年代から「失敗しやすい所を先に」と呼ばれてきた考えで、予定の組み立てなどの、制約を満たす問題の全部に効く。

## 仕組み

1. 行・列・区画ごとに、使った数字を覚える
2. 候補の数がいちばん少ない、空きマスを選ぶ
3. 候補を 1 つ入れて先へ進む
4. 候補が 0 のマスができたら、戻ってやり直す

## 特性・トレードオフ

- **数の多さ**: 9 × 9 でも、ふつうは数百回の試しで解ける

## 実装例

`sudoku([[0,2,0,0],[0,0,0,1],[3,0,0,0],[0,0,4,0]])` の結果は `[[1,2,3,4],[4,3,2,1],[3,4,1,2],[2,1,4,3]]`(図と同じ入力)。

```python
def sudoku(start: list[list[int]]) -> list[list[int]]:
    a = [row[:] for row in start]
    row = [0] * 4
    col = [0] * 4
    box = [0] * 4
    path: list[list[int]] = []
    for r in range(4):
        for c in range(4):
            if a[r][c] == 0:
                continue
            bit = 1 << a[r][c]
            row[r] |= bit
            col[c] |= bit
            box[r // 2 * 2 + c // 2] |= bit
    from2 = 1
    while True:
        br = -1
        bc = -1
        few = 9
        for r in range(4):
            for c in range(4):
                if a[r][c] != 0:
                    continue
                used = row[r] | col[c] | box[r // 2 * 2 + c // 2]
                k = 4 - bin(used & 30).count("1")
                if k < few:
                    few = k
                    br = r
                    bc = c
        if br < 0:
            break
        v = from2
        b = br // 2 * 2 + bc // 2
        while v <= 4 and (row[br] | col[bc] | box[b]) >> v & 1 == 1:
            v += 1
        if v <= 4:
            a[br][bc] = v
            row[br] |= 1 << v
            col[bc] |= 1 << v
            box[b] |= 1 << v
            path.append([br, bc])
            from2 = 1
            continue
        last = path.pop()
        r = last[0]
        c = last[1]
        w = a[r][c]
        a[r][c] = 0
        row[r] ^= 1 << w
        col[c] ^= 1 << w
        box[r // 2 * 2 + c // 2] ^= 1 << w
        from2 = w + 1
    return a
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function sudoku(start: number[][]): number[][] {
  const a = start.map((row) => [...row]);
  const row = Array<number>(4).fill(0);
  const col = Array<number>(4).fill(0);
  const box = Array<number>(4).fill(0);
  const path: number[][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (a[r][c] === 0) {
        continue;
      }
      const bit = 1 << a[r][c];
      row[r] |= bit;
      col[c] |= bit;
      box[Math.floor(r / 2) * 2 + Math.floor(c / 2)] |= bit;
    }
  }
  let from2 = 1;
  while (true) {
    let br = -1;
    let bc = -1;
    let few = 9;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (a[r][c] !== 0) {
          continue;
        }
        const used = row[r] | col[c] | box[Math.floor(r / 2) * 2 + Math.floor(c / 2)];
        const k = 4 - popcount(used & 30);
        if (k < few) {
          few = k;
          br = r;
          bc = c;
        }
      }
    }
    if (br < 0) {
      break;
    }
    let v = from2;
    const b = Math.floor(br / 2) * 2 + Math.floor(bc / 2);
    while (v <= 4 && ((row[br] | col[bc] | box[b]) >> v & 1) === 1) {
      v++;
    }
    if (v <= 4) {
      a[br][bc] = v;
      row[br] |= 1 << v;
      col[bc] |= 1 << v;
      box[b] |= 1 << v;
      path.push([br, bc]);
      from2 = 1;
      continue;
    }
    const last = path.pop()!;
    const r = last[0];
    const c = last[1];
    const w = a[r][c];
    a[r][c] = 0;
    row[r] ^= 1 << w;
    col[c] ^= 1 << w;
    box[Math.floor(r / 2) * 2 + Math.floor(c / 2)] ^= 1 << w;
    from2 = w + 1;
  }
  return a;
}
```

```cpp
#include <bit>
#include <vector>

std::vector<std::vector<int>> sudoku(const std::vector<std::vector<int>>& start) {
    std::vector<std::vector<int>> a = start;
    std::vector<int> row(4, 0);
    std::vector<int> col(4, 0);
    std::vector<int> box(4, 0);
    std::vector<std::vector<int>> path;
    for (int r = 0; r < 4; r++) {
        for (int c = 0; c < 4; c++) {
            if (a[r][c] == 0) {
                continue;
            }
            int bit = 1 << a[r][c];
            row[r] |= bit;
            col[c] |= bit;
            box[r / 2 * 2 + c / 2] |= bit;
        }
    }
    int from2 = 1;
    while (true) {
        int br = -1;
        int bc = -1;
        int few = 9;
        for (int r = 0; r < 4; r++) {
            for (int c = 0; c < 4; c++) {
                if (a[r][c] != 0) {
                    continue;
                }
                int used = row[r] | col[c] | box[r / 2 * 2 + c / 2];
                int k = 4 - std::popcount((unsigned long long)(used & 30));
                if (k < few) {
                    few = k;
                    br = r;
                    bc = c;
                }
            }
        }
        if (br < 0) {
            break;
        }
        int v = from2;
        int b = br / 2 * 2 + bc / 2;
        while (v <= 4 && ((row[br] | col[bc] | box[b]) >> v & 1) == 1) {
            v++;
        }
        if (v <= 4) {
            a[br][bc] = v;
            row[br] |= 1 << v;
            col[bc] |= 1 << v;
            box[b] |= 1 << v;
            path.push_back(std::vector<int>{br, bc});
            from2 = 1;
            continue;
        }
        std::vector<int> last = path.back();
        path.pop_back();
        int r = last[0];
        int c = last[1];
        int w = a[r][c];
        a[r][c] = 0;
        row[r] ^= 1 << w;
        col[c] ^= 1 << w;
        box[r / 2 * 2 + c / 2] ^= 1 << w;
        from2 = w + 1;
    }
    return a;
}
```

```rust
fn sudoku(start: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut a = start.to_vec();
    let mut row = vec![0; 4];
    let mut col = vec![0; 4];
    let mut box_ = vec![0; 4];
    let mut path: Vec<Vec<i32>> = vec![];
    for r in 0..4 {
        for c in 0..4 {
            if a[r as usize][c as usize] == 0 {
                continue;
            }
            let bit = 1 << a[r as usize][c as usize];
            row[r as usize] |= bit;
            col[c as usize] |= bit;
            box_[(r / 2 * 2 + c / 2) as usize] |= bit;
        }
    }
    let mut from2: i32 = 1;
    loop {
        let mut br: i32 = -1;
        let mut bc: i32 = -1;
        let mut few: i32 = 9;
        for r in 0..4 {
            for c in 0..4 {
                if a[r as usize][c as usize] != 0 {
                    continue;
                }
                let used = row[r as usize] | col[c as usize] | box_[(r / 2 * 2 + c / 2) as usize];
                let k = 4 - ((used & 30) as u32).count_ones() as i32;
                if k < few {
                    few = k;
                    br = r;
                    bc = c;
                }
            }
        }
        if br < 0 {
            break;
        }
        let mut v = from2;
        let b = br / 2 * 2 + bc / 2;
        while v <= 4 && (row[br as usize] | col[bc as usize] | box_[b as usize]) >> v & 1 == 1 {
            v += 1;
        }
        if v <= 4 {
            a[br as usize][bc as usize] = v;
            row[br as usize] |= 1 << v;
            col[bc as usize] |= 1 << v;
            box_[b as usize] |= 1 << v;
            path.push(vec![br, bc]);
            from2 = 1;
            continue;
        }
        let last = path.pop().unwrap();
        let mut r = last[0];
        let mut c = last[1];
        let w = a[r as usize][c as usize];
        a[r as usize][c as usize] = 0;
        row[r as usize] ^= 1 << w;
        col[c as usize] ^= 1 << w;
        box_[(r / 2 * 2 + c / 2) as usize] ^= 1 << w;
        from2 = w + 1;
    }
    a
}
```

```csharp
static List<List<int>> Sudoku(List<List<int>> start)
{
    List<List<int>> a = start.Select(row => new List<int>(row)).ToList();
    List<int> row = Enumerable.Repeat(0, 4).ToList();
    List<int> col = Enumerable.Repeat(0, 4).ToList();
    List<int> box = Enumerable.Repeat(0, 4).ToList();
    var path = new List<List<int>>();
    for (int r = 0; r < 4; r++)
    {
        for (int c = 0; c < 4; c++)
        {
            if (a[r][c] == 0)
            {
                continue;
            }
            int bit = 1 << a[r][c];
            row[r] |= bit;
            col[c] |= bit;
            box[r / 2 * 2 + c / 2] |= bit;
        }
    }
    int from2 = 1;
    while (true)
    {
        int br = -1;
        int bc = -1;
        int few = 9;
        for (int r2 = 0; r2 < 4; r2++)
        {
            for (int c2 = 0; c2 < 4; c2++)
            {
                if (a[r2][c2] != 0)
                {
                    continue;
                }
                int used = row[r2] | col[c2] | box[r2 / 2 * 2 + c2 / 2];
                int k = 4 - System.Numerics.BitOperations.PopCount((ulong)(used & 30));
                if (k < few)
                {
                    few = k;
                    br = r2;
                    bc = c2;
                }
            }
        }
        if (br < 0)
        {
            break;
        }
        int v = from2;
        int b = br / 2 * 2 + bc / 2;
        while (v <= 4 && ((row[br] | col[bc] | box[b]) >> v & 1) == 1)
        {
            v++;
        }
        if (v <= 4)
        {
            a[br][bc] = v;
            row[br] |= 1 << v;
            col[bc] |= 1 << v;
            box[b] |= 1 << v;
            path.Add(new List<int> { br, bc });
            from2 = 1;
            continue;
        }
        List<int> last = path[^1];
        path.RemoveAt(path.Count - 1);
        int r = last[0];
        int c = last[1];
        int w = a[r][c];
        a[r][c] = 0;
        row[r] ^= 1 << w;
        col[c] ^= 1 << w;
        box[r / 2 * 2 + c / 2] ^= 1 << w;
        from2 = w + 1;
    }
    return a;
}
```
