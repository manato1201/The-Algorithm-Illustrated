---
name: Jaro-Winkler類似度
category: 文字列
subcategory: パターンマッチング
complexity: O(|a| x |b|)(照合半径内の探索)
summary: 一致文字の割合と順序の乱れ(転置)で測るJaro類似度に、共通接頭辞へのボーナスを加えた、名前の綴り違いに強い類似度。
---

## 概要

氏名や住所の名寄せでは、文字が少し入れ替わっただけの文字列を「ほぼ同じ」と判定したい。Jaro類似度は、近い位置にある同じ文字同士を対応付け、一致した文字の割合と順序の乱れから0〜1の類似度を出す。Jaro-Winkler類似度はこれに「先頭が一致するほど似ている」という接頭辞ボーナスを加えたもので、名前の照合で広く使われてきた。

## 仕組み

1. **照合半径**: 各文字について、相手文字列の±(floor(max(|a|,|b|)/2) - 1)の範囲にある同じ文字と対応付ける(一度使った文字は再利用しない。半径が負になる短い文字列では0とする)
2. **転置の数**: 一致した文字を両文字列の順に並べ、食い違う位置の数の半分を転置`t`とする
3. **Jaro類似度**: 一致数`m`として`(m/|a| + m/|b| + (m-t)/m) / 3`。一致がなければ0
4. **Winkler補正**: Jaro類似度が閾値0.7を超えた場合に限り、共通接頭辞の長さ`l`(上限4)を使って`Jaro + l x 0.1 x (1 - Jaro)`とする。Jaroが0.7以下なら補正は加えず、Jaro類似度をそのまま返す

## 特性・トレードオフ

- **値の範囲**: 0(無関係)〜1(完全一致)。距離ではなく類似度なので、大きいほど似ている
- **短い文字列向け**: 名前のような短い文字列の比較に設計されており、長い文章の類似度には向かない
- **計算量**: 素朴な実装はO(|a|×|b|)だが、対象が短いため実用上問題になりにくい
- **使いどころ**: レコードリンケージ(名寄せ)、重複検出、綴り候補の順位付け

## 使うときの注意

- 接頭辞ボーナスの係数0.1、上限4文字、閾値0.7は慣習的な値で、用途に応じて調整されることがある。閾値を省いて常に補正する簡略版の定義も流通しているため、ライブラリの仕様を確認すること
- 大文字小文字や空白の正規化は事前に行うこと(類似度自体は区別する)

## 実装例

「MARTHA」と「MARHTA」の類似度(約0.9611)を求める形で実装する。

```python
def jaro_winkler(a: str, b: str) -> float:
    if a == b:
        return 1.0
    la, lb = len(a), len(b)
    if la == 0 or lb == 0:
        return 0.0
    radius = max(0, max(la, lb) // 2 - 1)
    b_used = [False] * lb
    a_matched = []
    b_matched = []
    for i, ch in enumerate(a):
        lo = max(0, i - radius)
        hi = min(lb - 1, i + radius)
        for j in range(lo, hi + 1):
            if not b_used[j] and b[j] == ch:
                b_used[j] = True
                a_matched.append(ch)
                b_matched.append(j)
                break
    m = len(a_matched)
    if m == 0:
        return 0.0
    b_seq = [b[j] for j in sorted(b_matched)]
    mismatches = sum(1 for x, y in zip(a_matched, b_seq) if x != y)
    transpositions = mismatches / 2
    jaro = (m / la + m / lb + (m - transpositions) / m) / 3
    prefix = 0
    while prefix < min(4, la, lb) and a[prefix] == b[prefix]:
        prefix += 1
    # Winkler補正はJaroが閾値0.7を超えたときだけ加える
    if jaro <= 0.7:
        return jaro
    return jaro + prefix * 0.1 * (1 - jaro)
```

```typescript
function jaroWinkler(a: string, b: string): number {
  if (a === b) return 1;
  const la = a.length;
  const lb = b.length;
  if (la === 0 || lb === 0) return 0;
  const radius = Math.max(0, Math.floor(Math.max(la, lb) / 2) - 1);
  const bUsed = new Array<boolean>(lb).fill(false);
  const aMatched: string[] = [];
  const bMatched: number[] = [];
  for (let i = 0; i < la; i++) {
    const lo = Math.max(0, i - radius);
    const hi = Math.min(lb - 1, i + radius);
    for (let j = lo; j <= hi; j++) {
      if (!bUsed[j] && b[j] === a[i]) {
        bUsed[j] = true;
        aMatched.push(a[i]);
        bMatched.push(j);
        break;
      }
    }
  }
  const m = aMatched.length;
  if (m === 0) return 0;
  const bSeq = [...bMatched].sort((x, y) => x - y).map((j) => b[j]);
  let mismatches = 0;
  for (let i = 0; i < m; i++) if (aMatched[i] !== bSeq[i]) mismatches++;
  const transpositions = mismatches / 2;
  const jaro = (m / la + m / lb + (m - transpositions) / m) / 3;
  let prefix = 0;
  while (prefix < Math.min(4, la, lb) && a[prefix] === b[prefix]) prefix++;
  // Winkler補正はJaroが閾値0.7を超えたときだけ加える
  if (jaro <= 0.7) return jaro;
  return jaro + prefix * 0.1 * (1 - jaro);
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

double jaroWinkler(const std::string& a, const std::string& b) {
    if (a == b) return 1.0;
    int la = (int)a.size(), lb = (int)b.size();
    if (la == 0 || lb == 0) return 0.0;
    int radius = std::max(0, std::max(la, lb) / 2 - 1);
    std::vector<bool> bUsed(lb, false);
    std::string aMatched;
    std::vector<int> bMatched;
    for (int i = 0; i < la; i++) {
        int lo = std::max(0, i - radius);
        int hi = std::min(lb - 1, i + radius);
        for (int j = lo; j <= hi; j++) {
            if (!bUsed[j] && b[j] == a[i]) {
                bUsed[j] = true;
                aMatched += a[i];
                bMatched.push_back(j);
                break;
            }
        }
    }
    int m = (int)aMatched.size();
    if (m == 0) return 0.0;
    std::sort(bMatched.begin(), bMatched.end());
    int mismatches = 0;
    for (int i = 0; i < m; i++) {
        if (aMatched[i] != b[bMatched[i]]) mismatches++;
    }
    double transpositions = mismatches / 2.0;
    double jaro = (double(m) / la + double(m) / lb +
                   (m - transpositions) / m) / 3.0;
    int prefix = 0;
    while (prefix < std::min({4, la, lb}) && a[prefix] == b[prefix]) prefix++;
    // Winkler補正はJaroが閾値0.7を超えたときだけ加える
    if (jaro <= 0.7) return jaro;
    return jaro + prefix * 0.1 * (1.0 - jaro);
}
```

```rust
fn jaro_winkler(a: &str, b: &str) -> f64 {
    if a == b {
        return 1.0;
    }
    let a: Vec<char> = a.chars().collect();
    let b: Vec<char> = b.chars().collect();
    let (la, lb) = (a.len(), b.len());
    if la == 0 || lb == 0 {
        return 0.0;
    }
    let radius = (la.max(lb) / 2).saturating_sub(1);
    let mut b_used = vec![false; lb];
    let mut a_matched: Vec<char> = Vec::new();
    let mut b_matched: Vec<usize> = Vec::new();
    for i in 0..la {
        let lo = i.saturating_sub(radius);
        let hi = (i + radius).min(lb - 1);
        for j in lo..=hi {
            if !b_used[j] && b[j] == a[i] {
                b_used[j] = true;
                a_matched.push(a[i]);
                b_matched.push(j);
                break;
            }
        }
    }
    let m = a_matched.len();
    if m == 0 {
        return 0.0;
    }
    b_matched.sort_unstable();
    let mismatches = (0..m).filter(|&i| a_matched[i] != b[b_matched[i]]).count();
    let transpositions = mismatches as f64 / 2.0;
    let jaro = (m as f64 / la as f64 + m as f64 / lb as f64
        + (m as f64 - transpositions) / m as f64) / 3.0;
    let mut prefix = 0;
    while prefix < 4.min(la).min(lb) && a[prefix] == b[prefix] {
        prefix += 1;
    }
    // Winkler補正はJaroが閾値0.7を超えたときだけ加える
    if jaro <= 0.7 {
        jaro
    } else {
        jaro + prefix as f64 * 0.1 * (1.0 - jaro)
    }
}
```

```csharp
using System;
using System.Collections.Generic;

static class JaroWinkler
{
    public static double Similarity(string a, string b)
    {
        if (a == b) return 1.0;
        int la = a.Length, lb = b.Length;
        if (la == 0 || lb == 0) return 0.0;
        int radius = Math.Max(0, Math.Max(la, lb) / 2 - 1);
        var bUsed = new bool[lb];
        var aMatched = new List<char>();
        var bMatched = new List<int>();
        for (int i = 0; i < la; i++)
        {
            int lo = Math.Max(0, i - radius);
            int hi = Math.Min(lb - 1, i + radius);
            for (int j = lo; j <= hi; j++)
            {
                if (!bUsed[j] && b[j] == a[i])
                {
                    bUsed[j] = true;
                    aMatched.Add(a[i]);
                    bMatched.Add(j);
                    break;
                }
            }
        }
        int m = aMatched.Count;
        if (m == 0) return 0.0;
        bMatched.Sort();
        int mismatches = 0;
        for (int i = 0; i < m; i++)
        {
            if (aMatched[i] != b[bMatched[i]]) mismatches++;
        }
        double transpositions = mismatches / 2.0;
        double jaro = ((double)m / la + (double)m / lb +
                       (m - transpositions) / m) / 3.0;
        int prefix = 0;
        while (prefix < Math.Min(4, Math.Min(la, lb)) && a[prefix] == b[prefix])
        {
            prefix++;
        }
        // Winkler補正はJaroが閾値0.7を超えたときだけ加える
        if (jaro <= 0.7) return jaro;
        return jaro + prefix * 0.1 * (1.0 - jaro);
    }
}
```
