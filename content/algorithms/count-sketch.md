---
name: Count Sketch
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: O(段数)
summary: 符号付きの足し算で、ぶつかった分を打ち消し合わせて回数を見積もる。
---

## 概要

Count-Min Sketch は、ほかの値とぶつかった分だけ必ず多めに出る。値ごとに +1 か −1 の符号を決めて足せば、ぶつかった分はプラスとマイナスで打ち消し合い、平均が 0 になる。段ごとの答えの真ん中を取れば、外れた値にも強い。2002 年の方法。

## 仕組み

1. 段ごとに、場所を決めるハッシュ関数と、符号を決めるハッシュ関数を持つ
2. 値が来たら、その場所に符号を足す
3. 見積もりは「場所の値 × 符号」。段ごとの真ん中の値を取る

## 特性・トレードオフ

- **Count-Min との違い**: 多めに偏らず、上下にばらつく
- **使いどころ**: よく出る値の発見、機械学習の特徴量の圧縮

## 実装例

`countSketch([3,7,3,1,3,7,9,3,5,3],3,3)` の結果は `5`(図と同じ入力)。

```python
def slot(v: int, row: int) -> int:
    return (v * (2 * row + 3) + row) % 5


def sign(v: int, row: int) -> int:
    return 1 if (v * (row + 5) + 2 * row) // 3 % 2 == 0 else -1


def count_sketch(a: list[int], ask: int, rows: int) -> int:
    t = [[0] * 5 for _ in range(rows)]
    for v in a:
        for r in range(rows):
            t[r][slot(v, r)] += sign(v, r)
    guess: list[int] = []
    for r in range(rows):
        guess.append(t[r][slot(ask, r)] * sign(ask, r))
    guess.sort()
    out = guess[rows // 2]
    return out
```

```typescript
function slot(v: number, row: number): number {
  return (v * (2 * row + 3) + row) % 5;
}

function sign(v: number, row: number): number {
  return Math.floor((v * (row + 5) + 2 * row) / 3) % 2 === 0 ? 1 : -1;
}

function countSketch(a: number[], ask: number, rows: number): number {
  const t = Array.from({ length: rows }, () => Array<number>(5).fill(0));
  for (const v of a) {
    for (let r = 0; r < rows; r++) {
      t[r][slot(v, r)] += sign(v, r);
    }
  }
  const guess: number[] = [];
  for (let r = 0; r < rows; r++) {
    guess.push(t[r][slot(ask, r)] * sign(ask, r));
  }
  guess.sort((x, y) => x - y);
  const out = guess[Math.floor(rows / 2)];
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

int slot(int v, int row) {
    return (v * (2 * row + 3) + row) % 5;
}

int sign(int v, int row) {
    return (v * (row + 5) + 2 * row) / 3 % 2 == 0 ? 1 : -1;
}

int countSketch(const std::vector<int>& a, int ask, int rows) {
    std::vector<std::vector<int>> t(rows, std::vector<int>(5, 0));
    for (int v : a) {
        for (int r = 0; r < rows; r++) {
            t[r][slot(v, r)] += sign(v, r);
        }
    }
    std::vector<int> guess;
    for (int r = 0; r < rows; r++) {
        guess.push_back(t[r][slot(ask, r)] * sign(ask, r));
    }
    std::sort(guess.begin(), guess.end());
    int out = guess[rows / 2];
    return out;
}
```

```rust
fn slot(v: i32, row: i32) -> i32 {
    (v * (2 * row + 3) + row) % 5
}

fn sign(v: i32, row: i32) -> i32 {
    if (v * (row + 5) + 2 * row) / 3 % 2 == 0 { 1 } else { -1 }
}

fn count_sketch(a: &[i32], ask: i32, rows: i32) -> i32 {
    let mut t = vec![vec![0; 5]; rows as usize];
    for &v in a {
        for r in 0..rows {
            t[r as usize][slot(v, r) as usize] += sign(v, r);
        }
    }
    let mut guess: Vec<i32> = vec![];
    for r in 0..rows {
        guess.push(t[r as usize][slot(ask, r) as usize] * sign(ask, r));
    }
    guess.sort();
    let out = guess[(rows / 2) as usize];
    out
}
```

```csharp
static int Slot(int v, int row)
{
    return (v * (2 * row + 3) + row) % 5;
}

static int Sign(int v, int row)
{
    return (v * (row + 5) + 2 * row) / 3 % 2 == 0 ? 1 : -1;
}

static int CountSketch(List<int> a, int ask, int rows)
{
    List<List<int>> t = Enumerable.Range(0, rows).Select(_ => Enumerable.Repeat(0, 5).ToList()).ToList();
    foreach (int v in a)
    {
        for (int r = 0; r < rows; r++)
        {
            t[r][Slot(v, r)] += Sign(v, r);
        }
    }
    var guess = new List<int>();
    for (int r = 0; r < rows; r++)
    {
        guess.Add(t[r][Slot(ask, r)] * Sign(ask, r));
    }
    guess.Sort();
    int @out = guess[rows / 2];
    return @out;
}
```
