---
name: ベクトル量子化(符号帳)
category: 音響・信号処理
subcategory: オーディオ圧縮・符号化
complexity: O(符号帳の大きさ) ずつ
summary: いくつかの値をまとめて、用意した代表の形の番号で送り、少ない情報で音の形を伝える。
---

## 概要

1 つずつ丸めるより、まとめて「よくある形」に置きかえる方が、同じ量でずっと正確になる。1980 年、リンデ・ブゾー・グレイは、たくさんの例から代表の形を作る方法を示した。携帯電話の声の符号化で使われ、いまの音声や画像を作る AI も、内部でこの番号の列を使っている。

## 仕組み

1. 音を、同じ長さのかけらに分ける
2. 符号帳の中で、いちばん近い形を探す
3. その番号だけを送る。受け取る側は、同じ符号帳から形を取り出す

## 特性・トレードオフ

- **圧縮**: 4 個の値が、2 ビットの番号 1 つになる
- **作り方**: 符号帳は、たくさんの例を k 平均法で分けて作る

## 実装例

`vectorQuantize([1,5,8,9,8,6,3,0,1,1,0,1,2,6,9,8,7,5,2,1],[[1,1,1,1],[1,5,8,9],[8,6,3,1],[5,9,5,1]])` の結果は `[1,2,0,1,2]`(図と同じ入力)。

```python
def vector_quantize(x: list[int], book: list[list[int]]) -> list[int]:
    m = len(book[0])
    out: list[int] = []
    i = 0
    while i + m <= len(x):
        best = 0
        low = 10**9
        for k in range(len(book)):
            e = 0
            for j in range(m):
                e += (x[i + j] - book[k][j]) * (x[i + j] - book[k][j])
            if e < low:
                low = e
                best = k
        out.append(best)
        i += m
    return out
```

```typescript
function vectorQuantize(x: number[], book: number[][]): number[] {
  const m = book[0].length;
  const out: number[] = [];
  for (let i = 0; i + m <= x.length; i += m) {
    let best = 0;
    let low = 1e9;
    for (let k = 0; k < book.length; k++) {
      let e = 0;
      for (let j = 0; j < m; j++) {
        e += (x[i + j] - book[k][j]) * (x[i + j] - book[k][j]);
      }
      if (e < low) {
        low = e;
        best = k;
      }
    }
    out.push(best);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> vectorQuantize(const std::vector<int>& x, const std::vector<std::vector<int>>& book) {
    int m = (int)book[0].size();
    std::vector<int> out;
    for (int i = 0; i + m <= (int)x.size(); i += m) {
        int best = 0;
        int low = 1000000000;
        for (int k = 0; k < (int)book.size(); k++) {
            int e = 0;
            for (int j = 0; j < m; j++) {
                e += (x[i + j] - book[k][j]) * (x[i + j] - book[k][j]);
            }
            if (e < low) {
                low = e;
                best = k;
            }
        }
        out.push_back(best);
    }
    return out;
}
```

```rust
fn vector_quantize(x: &[i32], book: &[Vec<i32>]) -> Vec<i32> {
    let m = book[0].len() as i32;
    let mut out: Vec<i32> = vec![];
    let mut i: i32 = 0;
    while i + m <= x.len() as i32 {
        let mut best: i32 = 0;
        let mut low = 1_000_000_000;
        for k in 0..book.len() as i32 {
            let mut e: i32 = 0;
            for j in 0..m {
                e += (x[(i + j) as usize] - book[k as usize][j as usize]) * (x[(i + j) as usize] - book[k as usize][j as usize]);
            }
            if e < low {
                low = e;
                best = k;
            }
        }
        out.push(best);
        i += m;
    }
    out
}
```

```csharp
static List<int> VectorQuantize(List<int> x, List<List<int>> book)
{
    int m = book[0].Count;
    var @out = new List<int>();
    for (int i = 0; i + m <= x.Count; i += m)
    {
        int best = 0;
        int low = 1_000_000_000;
        for (int k = 0; k < book.Count; k++)
        {
            int e = 0;
            for (int j = 0; j < m; j++)
            {
                e += (x[i + j] - book[k][j]) * (x[i + j] - book[k][j]);
            }
            if (e < low)
            {
                low = e;
                best = k;
            }
        }
        @out.Add(best);
    }
    return @out;
}
```
