---
name: Wu-Manber近似照合
category: 文字列
subcategory: パターンマッチング
complexity: 前処理O(m + Σ)、照合O(kn)(パターン長が語長以内のとき)
summary: Shift-Or法の状態を許容誤り数ごとに並べ、置換・挿入・削除の遷移をビット演算で重ねて、誤りk個以内の出現を検出する近似照合。
---

## 概要

完全一致だけでなく「数文字の違いを許して探したい」場面は、綴りの揺れやDNA配列の変異などに多い。Wu-Manber法は[Shift-Or法](/algorithms/shift-or-algorithm)の状態を誤り数ごとに複製し、誤りを1つ使う遷移(置換・挿入・削除)もビット演算で表現することで、誤りk個以内の出現を1文字あたりO(k)回の演算で検出する。agrepのような高速な近似検索の土台になった考え方である。

## 仕組み

1. **状態の複製**: 誤り0個の状態`R0`、誤り1個までの状態`R1`、…、`Rk`を用意する。各状態のビットの意味はShift-Or法と同じで、0が「その長さの接頭辞と誤り範囲内で一致」を表す
2. **初期化**: `Rd`は下位`d`ビットを0にした形から始める(先頭の`d`文字を削除で飛ばせることに対応)
3. **更新**: `R0`は通常のShift-Or更新。`Rd`は「文字をそのまま読む」「置換する」「テキスト側の余分な文字を読み飛ばす(挿入)」「パターン側の文字を飛ばす(削除)」の4遷移をANDで重ねる(0ビットの和集合になる)
4. **検出**: `Rk`の最上位ビットが0になった位置が、誤りk個以内で一致する出現の終端になる

## 特性・トレードオフ

- **計算量**: 1文字あたりO(k)回のビット演算。kが小さい(1〜2)ときに特に有効
- **制約**: パターン長は語長以内(下のTypeScript版はビット演算が32bitのため30以下)。kがパターン長以上になると、パターンを全て削除すれば空文字列と一致するため、ほぼ全位置が一致扱いになる
- **出力の形**: 検出できるのは出現の終端位置で、開始位置や具体的な編集手順は別途復元が必要
- **使いどころ**: あいまい検索、近似文字列照合の高速フィルタ

## 使うときの注意

- 遷移式の各項がどの編集操作に対応するかを取り違えると、削除や挿入を取りこぼす
- 終端位置の報告であり、同じ出現が複数位置で報告されることがある。空パターンの場合はテキストの各位置(0〜n-1)を終端位置として返す仕様にしている(下の実装)

## 実装例

テキスト`the cat sat`から`cat`を誤り1個まで許して探し、出現の終端位置`[5, 6, 7, 10]`を得る形で実装する。

```python
def wu_manber_ends(text: str, pattern: str, k: int) -> list[int]:
    m = len(pattern)
    if m == 0:
        return list(range(len(text)))
    full = (1 << m) - 1
    mask = {}
    for i, ch in enumerate(pattern):
        mask[ch] = mask.get(ch, full) & ~(1 << i)
    # Rd は誤り d 個までの状態。下位 d ビットを 0 にして初期化
    r = [(full << d) & full for d in range(k + 1)]
    result = []
    for i, ch in enumerate(text):
        old = r
        s = mask.get(ch, full)
        r = [((old[0] << 1) | s) & full]
        for d in range(1, k + 1):
            # そのまま読む / 置換 / 挿入 / 削除 の遷移を重ねる
            r.append((((old[d] << 1) | s) & (old[d - 1] << 1)
                      & old[d - 1] & (r[d - 1] << 1)) & full)
        if not (r[k] >> (m - 1)) & 1:
            result.append(i)
    return result
```

```typescript
function wuManberEnds(text: string, pattern: string, k: number): number[] {
  // TypeScript版はビット演算が32bitのため m <= 30 を前提とする
  const m = pattern.length;
  if (m === 0) return Array.from({ length: text.length }, (_, i) => i);
  const full = (1 << m) - 1;
  const mask = new Map<string, number>();
  for (let i = 0; i < m; i++) {
    mask.set(pattern[i], (mask.get(pattern[i]) ?? full) & ~(1 << i));
  }
  // Rd は誤り d 個までの状態。下位 d ビットを 0 にして初期化
  let r: number[] = Array.from({ length: k + 1 }, (_, d) => (full << d) & full);
  const result: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const old = r;
    const s = mask.get(text[i]) ?? full;
    r = [((old[0] << 1) | s) & full];
    for (let d = 1; d <= k; d++) {
      // そのまま読む / 置換 / 挿入 / 削除 の遷移を重ねる
      r.push((((old[d] << 1) | s) & (old[d - 1] << 1) & old[d - 1] & (r[d - 1] << 1)) & full);
    }
    if (((r[k] >> (m - 1)) & 1) === 0) result.push(i);
  }
  return result;
}
```

```cpp
#include <cstdint>
#include <string>
#include <unordered_map>
#include <vector>

std::vector<int> wuManberEnds(const std::string& text,
                              const std::string& pattern, int k) {
    int m = (int)pattern.size();
    std::vector<int> result;
    if (m == 0) {
        for (int i = 0; i < (int)text.size(); i++) result.push_back(i);
        return result;
    }
    uint64_t full = (m == 64) ? ~0ULL : ((1ULL << m) - 1);
    std::unordered_map<char, uint64_t> mask;
    for (int i = 0; i < m; i++) {
        auto it = mask.find(pattern[i]);
        uint64_t v = (it == mask.end() ? full : it->second);
        mask[pattern[i]] = v & ~(1ULL << i);
    }
    // Rd は誤り d 個までの状態。下位 d ビットを 0 にして初期化
    std::vector<uint64_t> r(k + 1);
    for (int d = 0; d <= k; d++) r[d] = (full << d) & full;
    for (int i = 0; i < (int)text.size(); i++) {
        std::vector<uint64_t> old = r;
        auto it = mask.find(text[i]);
        uint64_t s = (it == mask.end() ? full : it->second);
        r[0] = ((old[0] << 1) | s) & full;
        for (int d = 1; d <= k; d++) {
            // そのまま読む / 置換 / 挿入 / 削除 の遷移を重ねる
            r[d] = (((old[d] << 1) | s) & (old[d - 1] << 1) & old[d - 1] &
                    (r[d - 1] << 1)) & full;
        }
        if (((r[k] >> (m - 1)) & 1ULL) == 0) result.push_back(i);
    }
    return result;
}
```

```rust
use std::collections::HashMap;

fn wu_manber_ends(text: &str, pattern: &str, k: usize) -> Vec<usize> {
    let pattern: Vec<char> = pattern.chars().collect();
    let m = pattern.len();
    if m == 0 {
        return (0..text.chars().count()).collect();
    }
    let full: u64 = if m == 64 { u64::MAX } else { (1u64 << m) - 1 };
    let mut mask: HashMap<char, u64> = HashMap::new();
    for (i, &ch) in pattern.iter().enumerate() {
        let v = mask.get(&ch).copied().unwrap_or(full);
        mask.insert(ch, v & !(1u64 << i));
    }
    // Rd は誤り d 個までの状態。下位 d ビットを 0 にして初期化
    let mut r: Vec<u64> = (0..=k).map(|d| (full << d) & full).collect();
    let mut result = Vec::new();
    for (i, ch) in text.chars().enumerate() {
        let old = r.clone();
        let s = mask.get(&ch).copied().unwrap_or(full);
        r[0] = ((old[0] << 1) | s) & full;
        for d in 1..=k {
            // そのまま読む / 置換 / 挿入 / 削除 の遷移を重ねる
            r[d] = (((old[d] << 1) | s) & (old[d - 1] << 1) & old[d - 1]
                & (r[d - 1] << 1)) & full;
        }
        if (r[k] >> (m - 1)) & 1 == 0 {
            result.push(i);
        }
    }
    result
}
```

```csharp
using System.Collections.Generic;

static class WuManber
{
    public static List<int> Ends(string text, string pattern, int k)
    {
        int m = pattern.Length;
        var result = new List<int>();
        if (m == 0)
        {
            for (int i = 0; i < text.Length; i++) result.Add(i);
            return result;
        }
        ulong full = m == 64 ? ulong.MaxValue : (1UL << m) - 1;
        var mask = new Dictionary<char, ulong>();
        for (int i = 0; i < m; i++)
        {
            if (!mask.TryGetValue(pattern[i], out ulong v)) v = full;
            mask[pattern[i]] = v & ~(1UL << i);
        }
        // Rd は誤り d 個までの状態。下位 d ビットを 0 にして初期化
        var r = new ulong[k + 1];
        for (int d = 0; d <= k; d++) r[d] = (full << d) & full;
        for (int i = 0; i < text.Length; i++)
        {
            var old = (ulong[])r.Clone();
            if (!mask.TryGetValue(text[i], out ulong s)) s = full;
            r[0] = ((old[0] << 1) | s) & full;
            for (int d = 1; d <= k; d++)
            {
                // そのまま読む / 置換 / 挿入 / 削除 の遷移を重ねる
                r[d] = (((old[d] << 1) | s) & (old[d - 1] << 1) & old[d - 1] &
                        (r[d - 1] << 1)) & full;
            }
            if (((r[k] >> (m - 1)) & 1UL) == 0) result.Add(i);
        }
        return result;
    }
}
```
