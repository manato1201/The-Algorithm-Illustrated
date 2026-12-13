---
name: Damerau-Levenshtein距離
category: 文字列
subcategory: パターンマッチング
complexity: O(|a| x |b|)
summary: 挿入・削除・置換に加えて隣接文字の転置も1操作と数える編集距離で、タイプミスのモデルとして綴り訂正に使われる。
---

## 概要

Levenshtein距離は挿入・削除・置換で文字列の違いを測るが、人間のタイプミスでは隣り合う文字の入れ替え(転置)も頻繁に起こる。Damerau-Levenshtein距離は転置を1操作として加えた距離で、綴り訂正や重複検出で実態に合った近さを返す。なお「転置した部分をさらに編集してよいか」で真の距離と制限付き版(OSA: Optimal String Alignment)に分かれ、両者は異なる値を返すことがある。

## 仕組み

1. **DP表**: Levenshtein距離と同様に、`d[i][j]`を「aの先頭i文字をbの先頭j文字に変える最小操作数」とする
2. **基本遷移**: 置換(または一致)、削除、挿入の3候補から最小を取る
3. **転置遷移**: 同じ文字が前回現れた位置を記録しておき、「その位置まで戻って転置し、間の文字を削除・挿入で処理する」候補を加える。これにより転置後の再編集も正しく数えられる(真の距離)
4. **番兵**: 表の周囲に大きな値を置き、存在しない転置候補が選ばれないようにする

## 特性・トレードオフ

- **計算量**: 時間O(|a|×|b|)、メモリも同程度(転置の飛び先があるため単純な2行化はできない)
- **OSAとの違い**: 制限付き版は転置を「直前の2文字の入れ替え」としてのみ扱い、`ca`→`abc`では3を返す。真の距離は転置後に挿入できるため2になる
- **距離の性質**: 真のDamerau-Levenshtein距離は三角不等式を満たす距離関数になる。一方、制限付き版(OSA)は三角不等式を満たさないことがある
- **使いどころ**: 綴り訂正候補の順位付け、氏名・住所などの重複検出

## 使うときの注意

- ライブラリによってはOSAを「Damerau-Levenshtein」と呼んでいる。値の違いが問題になる場合は仕様を確認すること
- 転置は隣接文字のみが対象で、離れた文字の交換は2回以上の操作になる

## 実装例

「ca」から「abc」への真の距離`2`(転置してから挿入)を求める形で実装する。

```python
def damerau_levenshtein(a: str, b: str) -> int:
    la, lb = len(a), len(b)
    max_dist = la + lb
    # 番兵つき DP 表
    d = [[0] * (lb + 2) for _ in range(la + 2)]
    d[0][0] = max_dist
    for i in range(la + 1):
        d[i + 1][0] = max_dist
        d[i + 1][1] = i
    for j in range(lb + 1):
        d[0][j + 1] = max_dist
        d[1][j + 1] = j
    last_row = {}  # 文字が a で前回現れた行
    for i in range(1, la + 1):
        last_col = 0  # a[i-1] が b で前回現れた列
        for j in range(1, lb + 1):
            i1 = last_row.get(b[j - 1], 0)
            j1 = last_col
            cost = 0 if a[i - 1] == b[j - 1] else 1
            if cost == 0:
                last_col = j
            d[i + 1][j + 1] = min(
                d[i][j] + cost,        # 置換または一致
                d[i + 1][j] + 1,       # 挿入
                d[i][j + 1] + 1,       # 削除
                # 転置: 前回の出現位置へ飛び、間の文字を処理する
                d[i1][j1] + (i - i1 - 1) + 1 + (j - j1 - 1),
            )
        last_row[a[i - 1]] = i
    return d[la + 1][lb + 1]
```

```typescript
function damerauLevenshtein(a: string, b: string): number {
  const la = a.length;
  const lb = b.length;
  const maxDist = la + lb;
  // 番兵つき DP 表
  const d: number[][] = Array.from({ length: la + 2 }, () => new Array(lb + 2).fill(0));
  d[0][0] = maxDist;
  for (let i = 0; i <= la; i++) {
    d[i + 1][0] = maxDist;
    d[i + 1][1] = i;
  }
  for (let j = 0; j <= lb; j++) {
    d[0][j + 1] = maxDist;
    d[1][j + 1] = j;
  }
  const lastRow = new Map<string, number>(); // 文字が a で前回現れた行
  for (let i = 1; i <= la; i++) {
    let lastCol = 0; // a[i-1] が b で前回現れた列
    for (let j = 1; j <= lb; j++) {
      const i1 = lastRow.get(b[j - 1]) ?? 0;
      const j1 = lastCol;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      if (cost === 0) lastCol = j;
      d[i + 1][j + 1] = Math.min(
        d[i][j] + cost, // 置換または一致
        d[i + 1][j] + 1, // 挿入
        d[i][j + 1] + 1, // 削除
        d[i1][j1] + (i - i1 - 1) + 1 + (j - j1 - 1), // 転置
      );
    }
    lastRow.set(a[i - 1], i);
  }
  return d[la + 1][lb + 1];
}
```

```cpp
#include <algorithm>
#include <string>
#include <unordered_map>
#include <vector>

int damerauLevenshtein(const std::string& a, const std::string& b) {
    int la = (int)a.size(), lb = (int)b.size();
    int maxDist = la + lb;
    // 番兵つき DP 表
    std::vector<std::vector<int>> d(la + 2, std::vector<int>(lb + 2, 0));
    d[0][0] = maxDist;
    for (int i = 0; i <= la; i++) {
        d[i + 1][0] = maxDist;
        d[i + 1][1] = i;
    }
    for (int j = 0; j <= lb; j++) {
        d[0][j + 1] = maxDist;
        d[1][j + 1] = j;
    }
    std::unordered_map<char, int> lastRow;  // 文字が a で前回現れた行
    for (int i = 1; i <= la; i++) {
        int lastCol = 0;  // a[i-1] が b で前回現れた列
        for (int j = 1; j <= lb; j++) {
            auto it = lastRow.find(b[j - 1]);
            int i1 = (it == lastRow.end() ? 0 : it->second);
            int j1 = lastCol;
            int cost = (a[i - 1] == b[j - 1] ? 0 : 1);
            if (cost == 0) lastCol = j;
            d[i + 1][j + 1] = std::min({
                d[i][j] + cost,      // 置換または一致
                d[i + 1][j] + 1,     // 挿入
                d[i][j + 1] + 1,     // 削除
                d[i1][j1] + (i - i1 - 1) + 1 + (j - j1 - 1),  // 転置
            });
        }
        lastRow[a[i - 1]] = i;
    }
    return d[la + 1][lb + 1];
}
```

```rust
use std::collections::HashMap;

fn damerau_levenshtein(a: &str, b: &str) -> usize {
    let a: Vec<char> = a.chars().collect();
    let b: Vec<char> = b.chars().collect();
    let (la, lb) = (a.len(), b.len());
    let max_dist = la + lb;
    // 番兵つき DP 表
    let mut d = vec![vec![0usize; lb + 2]; la + 2];
    d[0][0] = max_dist;
    for i in 0..=la {
        d[i + 1][0] = max_dist;
        d[i + 1][1] = i;
    }
    for j in 0..=lb {
        d[0][j + 1] = max_dist;
        d[1][j + 1] = j;
    }
    let mut last_row: HashMap<char, usize> = HashMap::new();
    for i in 1..=la {
        let mut last_col = 0usize;
        for j in 1..=lb {
            let i1 = last_row.get(&b[j - 1]).copied().unwrap_or(0);
            let j1 = last_col;
            let cost = if a[i - 1] == b[j - 1] { 0 } else { 1 };
            if cost == 0 {
                last_col = j;
            }
            d[i + 1][j + 1] = [
                d[i][j] + cost,  // 置換または一致
                d[i + 1][j] + 1, // 挿入
                d[i][j + 1] + 1, // 削除
                d[i1][j1] + (i - i1 - 1) + 1 + (j - j1 - 1), // 転置
            ]
            .into_iter()
            .min()
            .unwrap();
        }
        last_row.insert(a[i - 1], i);
    }
    d[la + 1][lb + 1]
}
```

```csharp
using System;
using System.Collections.Generic;

static class DamerauLevenshtein
{
    public static int Distance(string a, string b)
    {
        int la = a.Length, lb = b.Length;
        int maxDist = la + lb;
        // 番兵つき DP 表
        var d = new int[la + 2, lb + 2];
        d[0, 0] = maxDist;
        for (int i = 0; i <= la; i++)
        {
            d[i + 1, 0] = maxDist;
            d[i + 1, 1] = i;
        }
        for (int j = 0; j <= lb; j++)
        {
            d[0, j + 1] = maxDist;
            d[1, j + 1] = j;
        }
        var lastRow = new Dictionary<char, int>(); // 文字が a で前回現れた行
        for (int i = 1; i <= la; i++)
        {
            int lastCol = 0; // a[i-1] が b で前回現れた列
            for (int j = 1; j <= lb; j++)
            {
                lastRow.TryGetValue(b[j - 1], out int i1);
                int j1 = lastCol;
                int cost = a[i - 1] == b[j - 1] ? 0 : 1;
                if (cost == 0) lastCol = j;
                d[i + 1, j + 1] = Math.Min(
                    Math.Min(d[i, j] + cost, d[i + 1, j] + 1),
                    Math.Min(d[i, j + 1] + 1,
                             d[i1, j1] + (i - i1 - 1) + 1 + (j - j1 - 1)));
            }
            lastRow[a[i - 1]] = i;
        }
        return d[la + 1, lb + 1];
    }
}
```
