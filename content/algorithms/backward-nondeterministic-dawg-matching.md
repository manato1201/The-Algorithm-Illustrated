---
name: BNDM法(後ろ向き非決定性DAWG照合)
category: 文字列
subcategory: パターンマッチング
complexity: 平均O(n log_sigma(m) / m)程度、最悪O(nm)
summary: パターンの因子を認識するオートマトンをビット並列で模倣し、窓を後ろから読んで因子でない接尾辞を検出したら窓ごと飛ばす文字列照合。
---

## 概要

パターンの部分文字列(因子)だけを受理するオートマトンは、決定的に作っても状態数はパターン長に対して線形程度だが、遷移表の構築と保持が要る。ビット並列の技法を使うと、反転したパターンの因子を認識する非決定的オートマトンの状態集合を1つのビット列で表し、遷移を数回のビット演算で模倣できる。BNDM法(Backward Nondeterministic DAWG Matching)はこの考え方で窓を後ろから読み、「読んだ接尾辞がパターンの因子でなくなった」時点で窓を大きくずらす。[Boyer-Moore法](/algorithms/boyer-moore)のような飛ばし読みと、ビット並列の速さを組み合わせた手法である。

## 仕組み

1. **マスクの構築**: 文字ごとに、パターン内での出現位置をビットで表したマスクを作る(左端ビットが`pattern[0]`に対応)
2. **後ろ向き走査**: 窓の末尾から文字を読み、状態`D`を`D &= mask[文字]`と更新してから左シフトする。`D`のビットは「読んだ接尾辞が、パターンのその位置から始まる因子である」ことを表す
3. **接頭辞の検出**: 最上位ビットが立っていれば、読んだ接尾辞はパターンの接頭辞でもある。その位置を次のずらし候補`last`として覚え、窓を読み切れば完全一致
4. **打ち切りとずらし**: `D`が0になったら因子でないことが確定するので走査を止め、`last`だけ窓をずらす

## 特性・トレードオフ

- **計算量**: 平均的には窓の全文字を読まずに飛ばせるため、パターンが長いほど速くなる傾向がある(平均計算量の評価は文字種数などの条件に依存する)。最悪計算量はO(nm)
- **制約**: パターン長が機械語のビット幅(通常64)以内である必要がある。長いパターンは分割するか別の手法を使う。下のTypeScript版はビット演算が32bitのため、パターン長30以下が前提になる
- **前処理**: マスク表のみでO(m + Σ)。因子オートマトンを明示的に構築しない
- **使いどころ**: 中程度の長さのパターンを大きなテキストから探す用途。近似照合への拡張(BNDMの誤り許容版)もある

## 使うときの注意

- ビットの向き(どちらが`pattern[0]`か)をマスク構築と判定で一致させること
- ずらし候補`last`の更新条件を誤ると、重なる出現を取りこぼす

## 実装例

テキスト`abracadabra`から`abra`を探すと出現位置`[0, 7]`が得られる形で実装する(パターン長は語長以内を前提)。

```python
def bndm_search(text: str, pattern: str) -> list[int]:
    m = len(pattern)
    if m == 0:
        return list(range(len(text) + 1))
    # マスク: 左端ビットが pattern[0] に対応する
    mask = {}
    for i, ch in enumerate(pattern):
        mask[ch] = mask.get(ch, 0) | (1 << (m - 1 - i))
    full = (1 << m) - 1
    result = []
    pos = 0
    while pos <= len(text) - m:
        d = full
        j = m
        last = m
        while j > 0:
            d &= mask.get(text[pos + j - 1], 0)
            j -= 1
            if d & (1 << (m - 1)):  # 接頭辞でもある因子を見つけた
                if j > 0:
                    last = j
                else:
                    result.append(pos)
            d = (d << 1) & full
            if d == 0:  # 因子でないことが確定
                break
        pos += last
    return result
```

```typescript
function bndmSearch(text: string, pattern: string): number[] {
  // TypeScript版はビット演算が32bitのため m <= 30 を前提とする
  const m = pattern.length;
  if (m === 0) return Array.from({ length: text.length + 1 }, (_, i) => i);
  // マスク: 左端ビットが pattern[0] に対応する
  const mask = new Map<string, number>();
  for (let i = 0; i < m; i++) {
    mask.set(pattern[i], (mask.get(pattern[i]) ?? 0) | (1 << (m - 1 - i)));
  }
  const full = (1 << m) - 1;
  const result: number[] = [];
  let pos = 0;
  while (pos <= text.length - m) {
    let d = full;
    let j = m;
    let last = m;
    while (j > 0) {
      d &= mask.get(text[pos + j - 1]) ?? 0;
      j--;
      if (d & (1 << (m - 1))) {
        if (j > 0) last = j;
        else result.push(pos);
      }
      d = (d << 1) & full;
      if (d === 0) break; // 因子でないことが確定
    }
    pos += last;
  }
  return result;
}
```

```cpp
#include <cstdint>
#include <string>
#include <unordered_map>
#include <vector>

std::vector<int> bndmSearch(const std::string& text,
                            const std::string& pattern) {
    int m = (int)pattern.size();
    std::vector<int> result;
    if (m == 0) {
        for (int i = 0; i <= (int)text.size(); i++) result.push_back(i);
        return result;
    }
    // マスク: 左端ビットが pattern[0] に対応する(m <= 64 を前提)
    std::unordered_map<char, uint64_t> mask;
    for (int i = 0; i < m; i++) mask[pattern[i]] |= 1ULL << (m - 1 - i);
    uint64_t full = (m == 64) ? ~0ULL : ((1ULL << m) - 1);
    int pos = 0;
    while (pos <= (int)text.size() - m) {
        uint64_t d = full;
        int j = m, last = m;
        while (j > 0) {
            auto it = mask.find(text[pos + j - 1]);
            d &= (it == mask.end() ? 0 : it->second);
            j--;
            if (d & (1ULL << (m - 1))) {
                if (j > 0) last = j;
                else result.push_back(pos);
            }
            d = (d << 1) & full;
            if (d == 0) break;  // 因子でないことが確定
        }
        pos += last;
    }
    return result;
}
```

```rust
use std::collections::HashMap;

fn bndm_search(text: &str, pattern: &str) -> Vec<usize> {
    let text: Vec<char> = text.chars().collect();
    let pattern: Vec<char> = pattern.chars().collect();
    let m = pattern.len();
    if m == 0 {
        return (0..=text.len()).collect();
    }
    // マスク: 左端ビットが pattern[0] に対応する(m <= 64 を前提)
    let mut mask: HashMap<char, u64> = HashMap::new();
    for (i, &ch) in pattern.iter().enumerate() {
        *mask.entry(ch).or_insert(0) |= 1u64 << (m - 1 - i);
    }
    let full: u64 = if m == 64 { u64::MAX } else { (1u64 << m) - 1 };
    let mut result = Vec::new();
    let mut pos = 0;
    while pos + m <= text.len() {
        let mut d = full;
        let mut j = m;
        let mut last = m;
        while j > 0 {
            d &= mask.get(&text[pos + j - 1]).copied().unwrap_or(0);
            j -= 1;
            if d & (1u64 << (m - 1)) != 0 {
                if j > 0 {
                    last = j;
                } else {
                    result.push(pos);
                }
            }
            d = (d << 1) & full;
            if d == 0 {
                break; // 因子でないことが確定
            }
        }
        pos += last;
    }
    result
}
```

```csharp
using System.Collections.Generic;

static class Bndm
{
    public static List<int> Search(string text, string pattern)
    {
        int m = pattern.Length;
        var result = new List<int>();
        if (m == 0)
        {
            for (int i = 0; i <= text.Length; i++) result.Add(i);
            return result;
        }
        // マスク: 左端ビットが pattern[0] に対応する(m <= 64 を前提)
        var mask = new Dictionary<char, ulong>();
        for (int i = 0; i < m; i++)
        {
            mask.TryGetValue(pattern[i], out ulong v);
            mask[pattern[i]] = v | (1UL << (m - 1 - i));
        }
        ulong full = m == 64 ? ulong.MaxValue : (1UL << m) - 1;
        int pos = 0;
        while (pos <= text.Length - m)
        {
            ulong d = full;
            int j = m, last = m;
            while (j > 0)
            {
                mask.TryGetValue(text[pos + j - 1], out ulong mv);
                d &= mv;
                j--;
                if ((d & (1UL << (m - 1))) != 0)
                {
                    if (j > 0) last = j;
                    else result.Add(pos);
                }
                d = (d << 1) & full;
                if (d == 0) break; // 因子でないことが確定
            }
            pos += last;
        }
        return result;
    }
}
```
