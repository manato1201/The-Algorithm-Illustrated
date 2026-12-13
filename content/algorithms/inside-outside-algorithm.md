---
name: 内側・外側アルゴリズム
category: 自然言語処理
subcategory: 系列ラベリング・構文解析
complexity: 時間 O(n³・|規則|)(文長 n、チョムスキー標準形)、メモリ O(n²・|非終端記号|)
summary: 確率文脈自由文法で、文の確率と各二分規則の期待使用回数を、内側確率と外側確率の2つの表から求める方法。構文解析の教師なし学習の基盤。
---

## 概要

確率文脈自由文法(PCFG)では、1つの文に対して多数の構文木が可能で、文の確率は全ての木の確率の和になる。木を1つずつ数えるのは指数的で不可能だが、部分木の確率を共有すれば動的計画法で計算できる。

内側・外側アルゴリズムは、**区間ごとに「その区間を生成する確率(内側)」と「区間の外側が生成される確率(外側)」**を求めることで、文の確率だけでなく、各二分規則が期待値として何回使われたかまで得る(実装例が返すのも二分規則分)。後者が得られれば、正解の構文木がなくても規則確率を数え直す教師なし学習(Baum-Welchの文法版)が可能になる。

## 仕組み

文法はチョムスキー標準形(二分規則 `A → B C` と終端規則 `A → w`)とする。単語区間 `[i, j]` と非終端記号ごとに2つの表を埋める。

- **内側確率 α[i][j][A]**: A が区間 `[i, j]` の単語列を生成する確率。短い区間から順に、分割位置と二分規則の全組合せを足し込む
- **外側確率 β[i][j][A]**: 文全体のうち区間 `[i, j]` の外側が、A を根とする部分木の文脈として生成される確率。文全体を覆う開始記号を1として、大きい区間から配る
- 文の確率は `α[0][n-1][開始記号]`。規則 `A → B C` の期待使用回数は、β・規則確率・左右の内側確率の積を全区間・全分割で足して文確率で割る

HMMの前向き・後ろ向き計算を、系列から木構造へ一般化したものにあたる。

## 特性・トレードオフ

- **全ての木を数え上げる**: 最も確率の高い木だけを見るViterbi型の解析と違い、曖昧さを確率として保持できる
- **計算量**: 区間が O(n²)、分割が O(n) で O(n³・|規則|)。長い文では重く、枝刈りや文法の疎化が要る
- **教師なし学習の不安定さ**: 期待カウントで数え直す学習は初期値に敏感で、解釈しにくい文法に収束することも多い
- **使いどころ**: PCFGの学習、RNA二次構造予測など、文脈自由な構造を持つ系列の確率計算

## 使うときの注意

- 文法がチョムスキー標準形でない場合は、確率を保ったまま変換するか、規則の形に合わせて漸化式を拡張する必要がある
- 確率は文長とともに極端に小さくなるため、実務ではスケーリングや対数空間での計算が要る

## 実装例

```python
def inside_outside(words: list[int],
                   binary: list[tuple[int, int, int, float]],
                   terminal: list[tuple[int, int, float]],
                   start: int, nonterminals: int):
    # 文の確率と、二分規則ごとの期待使用回数を返す
    n = len(words)
    inside = [[[0.0] * nonterminals for _ in range(n)] for _ in range(n)]
    outside = [[[0.0] * nonterminals for _ in range(n)] for _ in range(n)]
    for i, w in enumerate(words):
        for a, word, p in terminal:
            if word == w:
                inside[i][i][a] += p
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            for a, left, right, p in binary:
                for m in range(i, j):
                    inside[i][j][a] += p * inside[i][m][left] * inside[m + 1][j][right]
    prob = inside[0][n - 1][start]
    outside[0][n - 1][start] = 1.0
    for length in range(n, 0, -1):
        for i in range(n - length + 1):
            j = i + length - 1
            for a, left, right, p in binary:
                for m in range(i, j):
                    outside[i][m][left] += outside[i][j][a] * p * inside[m + 1][j][right]
                    outside[m + 1][j][right] += outside[i][j][a] * p * inside[i][m][left]
    counts = []
    for a, left, right, p in binary:
        total = 0.0
        for i in range(n):
            for m in range(i, n):
                for j in range(m + 1, n):
                    total += (outside[i][j][a] * p
                              * inside[i][m][left] * inside[m + 1][j][right])
        counts.append(total / prob if prob > 0 else 0.0)
    return prob, counts
```

```typescript
function insideOutside(
  words: number[],
  binary: [number, number, number, number][],
  terminal: [number, number, number][],
  start: number,
  nonterminals: number,
): [number, number[]] {
  // 文の確率と、二分規則ごとの期待使用回数を返す
  const n = words.length;
  const make = (): number[][][] =>
    Array.from({ length: n }, () =>
      Array.from({ length: n }, () => new Array<number>(nonterminals).fill(0)));
  const inside = make();
  const outside = make();
  words.forEach((w, i) => {
    for (const [a, word, p] of terminal) if (word === w) inside[i][i][a] += p;
  });
  for (let length = 2; length <= n; length++) {
    for (let i = 0; i + length - 1 < n; i++) {
      const j = i + length - 1;
      for (const [a, left, right, p] of binary) {
        for (let m = i; m < j; m++) {
          inside[i][j][a] += p * inside[i][m][left] * inside[m + 1][j][right];
        }
      }
    }
  }
  const prob = inside[0][n - 1][start];
  outside[0][n - 1][start] = 1;
  for (let length = n; length >= 1; length--) {
    for (let i = 0; i + length - 1 < n; i++) {
      const j = i + length - 1;
      for (const [a, left, right, p] of binary) {
        for (let m = i; m < j; m++) {
          outside[i][m][left] += outside[i][j][a] * p * inside[m + 1][j][right];
          outside[m + 1][j][right] += outside[i][j][a] * p * inside[i][m][left];
        }
      }
    }
  }
  const counts = binary.map(([a, left, right, p]) => {
    let total = 0;
    for (let i = 0; i < n; i++)
      for (let m = i; m < n; m++)
        for (let j = m + 1; j < n; j++)
          total += outside[i][j][a] * p * inside[i][m][left] * inside[m + 1][j][right];
    return prob > 0 ? total / prob : 0;
  });
  return [prob, counts];
}
```

```cpp
#include <tuple>
#include <utility>
#include <vector>
using namespace std;

pair<double, vector<double>> insideOutside(
    const vector<int>& words,
    const vector<tuple<int, int, int, double>>& binary,
    const vector<tuple<int, int, double>>& terminal,
    int start, int nonterminals) {
    // 文の確率と、二分規則ごとの期待使用回数を返す
    int n = (int)words.size();
    vector<vector<vector<double>>> inside(
        n, vector<vector<double>>(n, vector<double>(nonterminals, 0.0)));
    vector<vector<vector<double>>> outside = inside;
    for (int i = 0; i < n; i++)
        for (auto& [a, word, p] : terminal)
            if (word == words[i]) inside[i][i][a] += p;
    for (int length = 2; length <= n; length++)
        for (int i = 0; i + length - 1 < n; i++) {
            int j = i + length - 1;
            for (auto& [a, left, right, p] : binary)
                for (int m = i; m < j; m++)
                    inside[i][j][a] += p * inside[i][m][left] * inside[m + 1][j][right];
        }
    double prob = inside[0][n - 1][start];
    outside[0][n - 1][start] = 1.0;
    for (int length = n; length >= 1; length--)
        for (int i = 0; i + length - 1 < n; i++) {
            int j = i + length - 1;
            for (auto& [a, left, right, p] : binary)
                for (int m = i; m < j; m++) {
                    outside[i][m][left] += outside[i][j][a] * p * inside[m + 1][j][right];
                    outside[m + 1][j][right] += outside[i][j][a] * p * inside[i][m][left];
                }
        }
    vector<double> counts;
    for (auto& [a, left, right, p] : binary) {
        double total = 0.0;
        for (int i = 0; i < n; i++)
            for (int m = i; m < n; m++)
                for (int j = m + 1; j < n; j++)
                    total += outside[i][j][a] * p * inside[i][m][left]
                             * inside[m + 1][j][right];
        counts.push_back(prob > 0 ? total / prob : 0.0);
    }
    return {prob, counts};
}
```

```rust
fn inside_outside(
    words: &[usize],
    binary: &[(usize, usize, usize, f64)],
    terminal: &[(usize, usize, f64)],
    start: usize,
    nonterminals: usize,
) -> (f64, Vec<f64>) {
    // 文の確率と、二分規則ごとの期待使用回数を返す
    let n = words.len();
    let mut inside = vec![vec![vec![0.0; nonterminals]; n]; n];
    let mut outside = vec![vec![vec![0.0; nonterminals]; n]; n];
    for (i, &w) in words.iter().enumerate() {
        for &(a, word, p) in terminal {
            if word == w {
                inside[i][i][a] += p;
            }
        }
    }
    for length in 2..=n {
        for i in 0..=n - length {
            let j = i + length - 1;
            for &(a, left, right, p) in binary {
                for m in i..j {
                    inside[i][j][a] += p * inside[i][m][left] * inside[m + 1][j][right];
                }
            }
        }
    }
    let prob = inside[0][n - 1][start];
    outside[0][n - 1][start] = 1.0;
    for length in (1..=n).rev() {
        for i in 0..=n - length {
            let j = i + length - 1;
            for &(a, left, right, p) in binary {
                for m in i..j {
                    outside[i][m][left] += outside[i][j][a] * p * inside[m + 1][j][right];
                    outside[m + 1][j][right] += outside[i][j][a] * p * inside[i][m][left];
                }
            }
        }
    }
    let counts = binary
        .iter()
        .map(|&(a, left, right, p)| {
            let mut total = 0.0;
            for i in 0..n {
                for m in i..n {
                    for j in m + 1..n {
                        total += outside[i][j][a] * p * inside[i][m][left]
                            * inside[m + 1][j][right];
                    }
                }
            }
            if prob > 0.0 { total / prob } else { 0.0 }
        })
        .collect();
    (prob, counts)
}
```

```csharp
using System;
using System.Collections.Generic;

static (double, List<double>) InsideOutside(
    int[] words, List<(int, int, int, double)> binary,
    List<(int, int, double)> terminal, int start, int nonterminals)
{
    // 文の確率と、二分規則ごとの期待使用回数を返す
    int n = words.Length;
    var inside = new double[n, n, nonterminals];
    var outside = new double[n, n, nonterminals];
    for (int i = 0; i < n; i++)
        foreach (var (a, word, p) in terminal)
            if (word == words[i]) inside[i, i, a] += p;
    for (int length = 2; length <= n; length++)
        for (int i = 0; i + length - 1 < n; i++)
        {
            int j = i + length - 1;
            foreach (var (a, left, right, p) in binary)
                for (int m = i; m < j; m++)
                    inside[i, j, a] += p * inside[i, m, left] * inside[m + 1, j, right];
        }
    double prob = inside[0, n - 1, start];
    outside[0, n - 1, start] = 1.0;
    for (int length = n; length >= 1; length--)
        for (int i = 0; i + length - 1 < n; i++)
        {
            int j = i + length - 1;
            foreach (var (a, left, right, p) in binary)
                for (int m = i; m < j; m++)
                {
                    outside[i, m, left] += outside[i, j, a] * p * inside[m + 1, j, right];
                    outside[m + 1, j, right] += outside[i, j, a] * p * inside[i, m, left];
                }
        }
    var counts = new List<double>();
    foreach (var (a, left, right, p) in binary)
    {
        double total = 0.0;
        for (int i = 0; i < n; i++)
            for (int m = i; m < n; m++)
                for (int j = m + 1; j < n; j++)
                    total += outside[i, j, a] * p * inside[i, m, left]
                             * inside[m + 1, j, right];
        counts.Add(prob > 0 ? total / prob : 0.0);
    }
    return (prob, counts);
}
```
