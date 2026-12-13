---
name: ゴトー法(アフィンギャップのアラインメント)
category: バイオインフォマティクス
subcategory: 配列アラインメント
complexity: O(mn) 時間、O(mn) 領域(3枚の表。スコアだけなら O(min(m,n)) に減らせる)
summary: 連続した挿入・欠失(ギャップ)の罰則を「開始の罰則+延長の罰則×長さ」の1次式にしても、3つのDP表を使うことで、全体の整列を O(mn) で求められる。
---

## 概要

[Needleman-Wunsch法](/algorithms/needleman-wunsch)は、ギャップ1個につき一定の罰則を課す最も単純な全体アラインメントである。しかし、生物学的には、遺伝子の挿入や欠失は**1文字ずつ独立に起こるわけではなく、まとまった長さで一度に起こる**ことが多い。ギャップが1個ずつ並ぶ場合と、まとまって1個の長いギャップになる場合を同じ罰則で数えると、実際の進化的な事象を反映しにくい。そこで、ギャップを開く(open)コストを高く、延ばす(extend)コストを低くする、**アフィンギャップ罰則** `g(k) = 開始 + (k−1)×延長`(長さ `k` のギャップ)を使う。

任意の長さの関数 `g(k)` を許す一般のギャップ罰則だと、直前に何文字のギャップを開いたかを調べるので、計算量が O(m²n + mn²) に増える。Osamu Gotoh(1982年)は、**アフィン罰則に限ると、DP表を3枚持つことで O(mn) で解ける**ことを示した。長さの1次式という制約のおかげで、「いまギャップの途中にいるか」という状態を1つ覚えれば足りる。

## 仕組み

配列 `a`(長さ m)と `b`(長さ n)の接頭辞 `a[1..i]`、`b[1..j]` の最良のスコアを、**最後の列の状態**ごとに3枚の表に分けて持つ。

- `M[i][j]`: 最後が `a[i]` と `b[j]` の対応(一致またはミスマッチ)で終わる
- `X[i][j]`: 最後が `a[i]` を `b` 側のギャップに対応させる(縦方向のギャップ)で終わる
- `Y[i][j]`: 最後が `b[j]` を `a` 側のギャップに対応させる(横方向のギャップ)で終わる

罰則は、ギャップを開くと `go`、続けると `ge`(どちらも負の数)。漸化式は次の通り。

- `M[i][j] = max(M, X, Y)[i−1][j−1] + s(a[i], b[j])`
- `X[i][j] = max( M[i−1][j] + go, X[i−1][j] + ge, Y[i−1][j] + go )`
- `Y[i][j] = max( M[i][j−1] + go, Y[i][j−1] + ge, X[i][j−1] + go )`

初期値は `M[0][0] = 0`、他の端は上の式の通り(範囲外を `−∞`)。最終のスコアは `max(M, X, Y)[m][n]`。経路は、各セルでどの表のどのセルから来たかを逆にたどって復元する(トレースバック)。ギャップが連続している間は、`X` や `Y` の表の中だけで「延長」を選ぶので、開始の罰則を二重に払わない。

## 特性・トレードオフ

- **O(mn) を保つ**: 3枚の表を持つだけで、任意の長さのギャップを扱う場合の O(m²n + mn²) に比べて、アフィン罰則では大幅に速い
- **生物学的に自然**: 長い挿入・欠失が1つの出来事としてまとめられるので、散らばった短いギャップより長い1個のギャップが好まれる。実際の配列の整列の結果が自然になる
- **パラメータの選び方**: 開始と延長の罰則の比、一致・ミスマッチの得点(DNAなら単純な値、タンパク質ならBLOSUMなどの置換行列)が、結果に大きく影響する。目的に合わせた調整が要る
- **応用の広がり**: 局所アラインメントは[Smith-Waterman法](/algorithms/smith-waterman)にアフィン罰則を組み合わせて使う(BLASTなどの検索ツールの内部で使われる)。複数配列のアラインメントでも、ペアごとの整列に使われる
- **メモリの問題**: 表が3枚になるので、長い配列(ゲノム)ではメモリが大きくなる。[Hirschberg法](/algorithms/hirschberg-algorithm)のような分割統治で、領域を O(n) に減らす工夫がある
- **使いどころ**: タンパク質・DNAの配列比較、配列データベース検索の精密な整列、バリアント検出での挿入・欠失の判定、文字列の差分(アフィン罰則を使うdiff)

## 実装例

```python
NEG = float("-inf")


def gotoh(a, b, match=2, mismatch=-1, gap_open=-3, gap_extend=-1):
    n, m = len(a), len(b)
    M = [[NEG] * (m + 1) for _ in range(n + 1)]
    X = [[NEG] * (m + 1) for _ in range(n + 1)]   # a[i] がギャップに対応
    Y = [[NEG] * (m + 1) for _ in range(n + 1)]   # b[j] がギャップに対応
    M[0][0] = 0
    for i in range(n + 1):
        for j in range(m + 1):
            if i > 0 and j > 0:
                s = match if a[i - 1] == b[j - 1] else mismatch
                M[i][j] = max(M[i - 1][j - 1], X[i - 1][j - 1], Y[i - 1][j - 1]) + s
            if i > 0:
                X[i][j] = max(M[i - 1][j] + gap_open, X[i - 1][j] + gap_extend, Y[i - 1][j] + gap_open)
            if j > 0:
                Y[i][j] = max(M[i][j - 1] + gap_open, Y[i][j - 1] + gap_extend, X[i][j - 1] + gap_open)
    tables = {"M": M, "X": X, "Y": Y}
    state = max("MXY", key=lambda t: tables[t][n][m])
    score = tables[state][n][m]
    # トレースバック
    i, j = n, m
    ra, rb = [], []
    while i > 0 or j > 0:
        cur = tables[state][i][j]
        if state == "M":
            s = match if a[i - 1] == b[j - 1] else mismatch
            prev = next(t for t in "MXY" if tables[t][i - 1][j - 1] + s == cur)
            ra.append(a[i - 1]); rb.append(b[j - 1]); i -= 1; j -= 1
        elif state == "X":
            prev = next(t for t, p in (("M", gap_open), ("X", gap_extend), ("Y", gap_open)) if tables[t][i - 1][j] + p == cur)
            ra.append(a[i - 1]); rb.append("-"); i -= 1
        else:
            prev = next(t for t, p in (("M", gap_open), ("Y", gap_extend), ("X", gap_open)) if tables[t][i][j - 1] + p == cur)
            ra.append("-"); rb.append(b[j - 1]); j -= 1
        state = prev
    return score, "".join(reversed(ra)), "".join(reversed(rb))


score, top, bottom = gotoh("GATTACA", "GACA")
print(score)
print(top)
print(bottom)  # 長さ3のギャップ(---)を1つにまとめた整列。スコアは 一致4×2 + ギャップ(−3 −1×2) = 3
```

```typescript
const NEG = -Infinity;

function gotoh(
  a: string,
  b: string,
  match = 2,
  mismatch = -1,
  gapOpen = -3,
  gapExtend = -1,
) {
  const n = a.length;
  const m = b.length;
  const make = () =>
    Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(NEG));
  const M = make();
  const X = make();
  const Y = make();
  M[0][0] = 0;
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      if (i > 0 && j > 0) {
        const s = a[i - 1] === b[j - 1] ? match : mismatch;
        M[i][j] =
          Math.max(M[i - 1][j - 1], X[i - 1][j - 1], Y[i - 1][j - 1]) + s;
      }
      if (i > 0)
        X[i][j] = Math.max(
          M[i - 1][j] + gapOpen,
          X[i - 1][j] + gapExtend,
          Y[i - 1][j] + gapOpen,
        );
      if (j > 0)
        Y[i][j] = Math.max(
          M[i][j - 1] + gapOpen,
          Y[i][j - 1] + gapExtend,
          X[i][j - 1] + gapOpen,
        );
    }
  }
  const tables = { M, X, Y } as const;
  type State = keyof typeof tables;
  let state = (["M", "X", "Y"] as State[]).reduce((best, t) =>
    tables[t][n][m] > tables[best][n][m] ? t : best,
  );
  const score = tables[state][n][m];
  let i = n;
  let j = m;
  const ra: string[] = [];
  const rb: string[] = [];
  while (i > 0 || j > 0) {
    const cur = tables[state][i][j];
    let prev: State;
    if (state === "M") {
      const s = a[i - 1] === b[j - 1] ? match : mismatch;
      prev = (["M", "X", "Y"] as State[]).find(
        (t) => tables[t][i - 1][j - 1] + s === cur,
      )!;
      ra.push(a[i - 1]);
      rb.push(b[j - 1]);
      i--;
      j--;
    } else if (state === "X") {
      prev = (["M", "X", "Y"] as State[]).find(
        (t) => tables[t][i - 1][j] + (t === "X" ? gapExtend : gapOpen) === cur,
      )!;
      ra.push(a[i - 1]);
      rb.push("-");
      i--;
    } else {
      prev = (["M", "Y", "X"] as State[]).find(
        (t) => tables[t][i][j - 1] + (t === "Y" ? gapExtend : gapOpen) === cur,
      )!;
      ra.push("-");
      rb.push(b[j - 1]);
      j--;
    }
    state = prev;
  }
  return { score, top: ra.reverse().join(""), bottom: rb.reverse().join("") };
}

console.log(gotoh("GATTACA", "GACA"));
```

```cpp
#include <algorithm>
#include <limits>
#include <string>
#include <tuple>
#include <vector>

// アフィンギャップ(開始の罰則+延長の罰則×長さ)の大域アラインメント
// M: 対角、X: a[i]がギャップに対応、Y: b[j]がギャップに対応、の3表を使う
std::tuple<double, std::string, std::string> gotoh(
    const std::string& a, const std::string& b,
    double match = 2, double mismatch = -1,
    double gap_open = -3, double gap_extend = -1) {
    const double NEG = -std::numeric_limits<double>::infinity();
    int n = static_cast<int>(a.size()), m = static_cast<int>(b.size());
    using Table = std::vector<std::vector<double>>;
    Table tables[3] = {Table(n + 1, std::vector<double>(m + 1, NEG)),
                       Table(n + 1, std::vector<double>(m + 1, NEG)),
                       Table(n + 1, std::vector<double>(m + 1, NEG))};
    tables[0][0][0] = 0;
    for (int i = 0; i <= n; i++) {
        for (int j = 0; j <= m; j++) {
            if (i > 0 && j > 0) {
                double s = a[i - 1] == b[j - 1] ? match : mismatch;
                tables[0][i][j] = std::max({tables[0][i - 1][j - 1],
                                            tables[1][i - 1][j - 1],
                                            tables[2][i - 1][j - 1]}) + s;
            }
            if (i > 0)
                tables[1][i][j] = std::max({tables[0][i - 1][j] + gap_open,
                                            tables[1][i - 1][j] + gap_extend,
                                            tables[2][i - 1][j] + gap_open});
            if (j > 0)
                tables[2][i][j] = std::max({tables[0][i][j - 1] + gap_open,
                                            tables[2][i][j - 1] + gap_extend,
                                            tables[1][i][j - 1] + gap_open});
        }
    }
    int state = 0;  // 同点では M、X、Y の順に優先する
    for (int t = 1; t < 3; t++)
        if (tables[t][n][m] > tables[state][n][m]) state = t;
    double score = tables[state][n][m];
    // トレースバック
    int i = n, j = m;
    std::string ra, rb;
    while (i > 0 || j > 0) {
        double cur = tables[state][i][j];
        int prev = 0;
        if (state == 0) {
            double s = a[i - 1] == b[j - 1] ? match : mismatch;
            while (tables[prev][i - 1][j - 1] + s != cur) prev++;
            ra += a[i - 1];
            rb += b[j - 1];
            i--; j--;
        } else if (state == 1) {
            const int order[3] = {0, 1, 2};
            const double pen[3] = {gap_open, gap_extend, gap_open};
            int k = 0;
            while (tables[order[k]][i - 1][j] + pen[k] != cur) k++;
            prev = order[k];
            ra += a[i - 1];
            rb += '-';
            i--;
        } else {
            const int order[3] = {0, 2, 1};
            const double pen[3] = {gap_open, gap_extend, gap_open};
            int k = 0;
            while (tables[order[k]][i][j - 1] + pen[k] != cur) k++;
            prev = order[k];
            ra += '-';
            rb += b[j - 1];
            j--;
        }
        state = prev;
    }
    std::reverse(ra.begin(), ra.end());
    std::reverse(rb.begin(), rb.end());
    return {score, ra, rb};
}
```

```rust
// アフィンギャップ(開始の罰則+延長の罰則×長さ)の大域アラインメント
// M: 対角、X: a[i]がギャップに対応、Y: b[j]がギャップに対応、の3表を使う
fn gotoh(
    a: &str,
    b: &str,
    match_score: f64,
    mismatch: f64,
    gap_open: f64,
    gap_extend: f64,
) -> (f64, String, String) {
    let a: Vec<char> = a.chars().collect();
    let b: Vec<char> = b.chars().collect();
    let (n, m) = (a.len(), b.len());
    let mut tables = vec![vec![vec![f64::NEG_INFINITY; m + 1]; n + 1]; 3];
    tables[0][0][0] = 0.0;
    for i in 0..=n {
        for j in 0..=m {
            if i > 0 && j > 0 {
                let s = if a[i - 1] == b[j - 1] { match_score } else { mismatch };
                tables[0][i][j] = tables[0][i - 1][j - 1]
                    .max(tables[1][i - 1][j - 1])
                    .max(tables[2][i - 1][j - 1])
                    + s;
            }
            if i > 0 {
                tables[1][i][j] = (tables[0][i - 1][j] + gap_open)
                    .max(tables[1][i - 1][j] + gap_extend)
                    .max(tables[2][i - 1][j] + gap_open);
            }
            if j > 0 {
                tables[2][i][j] = (tables[0][i][j - 1] + gap_open)
                    .max(tables[2][i][j - 1] + gap_extend)
                    .max(tables[1][i][j - 1] + gap_open);
            }
        }
    }
    // 同点では M、X、Y の順に優先する
    let mut state = 0;
    for t in 1..3 {
        if tables[t][n][m] > tables[state][n][m] {
            state = t;
        }
    }
    let score = tables[state][n][m];
    // トレースバック
    let (mut i, mut j) = (n, m);
    let (mut ra, mut rb) = (Vec::new(), Vec::new());
    while i > 0 || j > 0 {
        let cur = tables[state][i][j];
        let prev;
        if state == 0 {
            let s = if a[i - 1] == b[j - 1] { match_score } else { mismatch };
            prev = (0..3).find(|&t| tables[t][i - 1][j - 1] + s == cur).unwrap();
            ra.push(a[i - 1]);
            rb.push(b[j - 1]);
            i -= 1;
            j -= 1;
        } else if state == 1 {
            let cand = [(0, gap_open), (1, gap_extend), (2, gap_open)];
            prev = cand.iter().find(|&&(t, p)| tables[t][i - 1][j] + p == cur).unwrap().0;
            ra.push(a[i - 1]);
            rb.push('-');
            i -= 1;
        } else {
            let cand = [(0, gap_open), (2, gap_extend), (1, gap_open)];
            prev = cand.iter().find(|&&(t, p)| tables[t][i][j - 1] + p == cur).unwrap().0;
            ra.push('-');
            rb.push(b[j - 1]);
            j -= 1;
        }
        state = prev;
    }
    ra.reverse();
    rb.reverse();
    (score, ra.into_iter().collect(), rb.into_iter().collect())
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

// アフィンギャップ(開始の罰則+延長の罰則×長さ)の大域アラインメント
// M: 対角、X: a[i]がギャップに対応、Y: b[j]がギャップに対応、の3表を使う
static (double, string, string) Gotoh(
    string a, string b, double match = 2, double mismatch = -1,
    double gapOpen = -3, double gapExtend = -1)
{
    int n = a.Length, m = b.Length;
    double[,] Make()
    {
        var t = new double[n + 1, m + 1];
        for (int i = 0; i <= n; i++)
            for (int j = 0; j <= m; j++)
                t[i, j] = double.NegativeInfinity;
        return t;
    }
    var tables = new[] { Make(), Make(), Make() };  // M, X, Y
    tables[0][0, 0] = 0;
    for (int i = 0; i <= n; i++)
    {
        for (int j = 0; j <= m; j++)
        {
            if (i > 0 && j > 0)
            {
                double s = a[i - 1] == b[j - 1] ? match : mismatch;
                tables[0][i, j] = Math.Max(tables[0][i - 1, j - 1],
                    Math.Max(tables[1][i - 1, j - 1], tables[2][i - 1, j - 1])) + s;
            }
            if (i > 0)
                tables[1][i, j] = Math.Max(tables[0][i - 1, j] + gapOpen,
                    Math.Max(tables[1][i - 1, j] + gapExtend, tables[2][i - 1, j] + gapOpen));
            if (j > 0)
                tables[2][i, j] = Math.Max(tables[0][i, j - 1] + gapOpen,
                    Math.Max(tables[2][i, j - 1] + gapExtend, tables[1][i, j - 1] + gapOpen));
        }
    }
    int state = 0;  // 同点では M、X、Y の順に優先する
    for (int t = 1; t < 3; t++)
        if (tables[t][n, m] > tables[state][n, m]) state = t;
    double score = tables[state][n, m];
    // トレースバック
    int ci = n, cj = m;
    var ra = new List<char>();
    var rb = new List<char>();
    while (ci > 0 || cj > 0)
    {
        double cur = tables[state][ci, cj];
        int prev;
        if (state == 0)
        {
            double s = a[ci - 1] == b[cj - 1] ? match : mismatch;
            prev = Enumerable.Range(0, 3)
                .First(t => tables[t][ci - 1, cj - 1] + s == cur);
            ra.Add(a[ci - 1]);
            rb.Add(b[cj - 1]);
            ci--; cj--;
        }
        else if (state == 1)
        {
            var cand = new[] { (0, gapOpen), (1, gapExtend), (2, gapOpen) };
            prev = cand.First(c => tables[c.Item1][ci - 1, cj] + c.Item2 == cur).Item1;
            ra.Add(a[ci - 1]);
            rb.Add('-');
            ci--;
        }
        else
        {
            var cand = new[] { (0, gapOpen), (2, gapExtend), (1, gapOpen) };
            prev = cand.First(c => tables[c.Item1][ci, cj - 1] + c.Item2 == cur).Item1;
            ra.Add('-');
            rb.Add(b[cj - 1]);
            cj--;
        }
        state = prev;
    }
    ra.Reverse();
    rb.Reverse();
    return (score, new string(ra.ToArray()), new string(rb.ToArray()));
}
```
