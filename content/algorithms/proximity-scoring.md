---
name: 近さの得点
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(出てくる回数)
summary: 検索語が文書の中で近くに並んでいるほど、高い点を付ける。
---

## 概要

「東京」と「ラーメン」が別々の段落に 1 回ずつ出る文書より、すぐ隣に並ぶ文書の方が、探しているものに近いはず。単語の出た回数だけでは区別できない。全部の語を含む最も短い窓を見つけ、その長さで点を決める。

## 仕組み

1. それぞれの検索語が出る場所を集める
2. 全部の語を含む、いちばん短い窓を探す
3. 窓が短いほど、高い点を付ける

## 特性・トレードオフ

- **計算量**: 語の出る場所を 1 回なめるだけ
- **組み合わせ**: BM25 の点に足して使う

## 実装例

`proximity(["東京","の","安い","店","で","ラーメン","を","食べる","東京","ラーメン","の","歴史"],["東京","ラーメン"])` の結果は `0.5`(図と同じ入力)。

```python
def proximity(doc: list[str], words: list[str]) -> float:
    best = 10**9
    left = 0
    have = 0
    count = [0] * len(words)
    for r in range(len(doc)):
        if not doc[r] in words:
            continue
        w = words.index(doc[r])
        if count[w] == 0:
            have += 1
        count[w] += 1
        while have == len(words):
            best = min(best, r - left + 1)
            if doc[left] in words:
                k = words.index(doc[left])
                count[k] -= 1
                if count[k] == 0:
                    have -= 1
            left += 1
    return 1 / best
```

```typescript
function proximity(doc: string[], words: string[]): number {
  let best = 1e9;
  let left = 0;
  let have = 0;
  const count = Array<number>(words.length).fill(0);
  for (let r = 0; r < doc.length; r++) {
    if (!words.includes(doc[r])) {
      continue;
    }
    const w = words.indexOf(doc[r]);
    if (count[w] === 0) {
      have++;
    }
    count[w]++;
    while (have === words.length) {
      best = Math.min(best, r - left + 1);
      if (words.includes(doc[left])) {
        const k = words.indexOf(doc[left]);
        count[k]--;
        if (count[k] === 0) {
          have--;
        }
      }
      left++;
    }
  }
  return 1 / best;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

double proximity(const std::vector<std::string>& doc, const std::vector<std::string>& words) {
    int best = 1000000000;
    int left = 0;
    int have = 0;
    std::vector<int> count((int)words.size(), 0);
    for (int r = 0; r < (int)doc.size(); r++) {
        if (!(std::find(words.begin(), words.end(), doc[r]) != words.end())) {
            continue;
        }
        int w = (int)(std::find(words.begin(), words.end(), doc[r]) - words.begin());
        if (count[w] == 0) {
            have++;
        }
        count[w]++;
        while (have == (int)words.size()) {
            best = std::min(best, r - left + 1);
            if (std::find(words.begin(), words.end(), doc[left]) != words.end()) {
                int k = (int)(std::find(words.begin(), words.end(), doc[left]) - words.begin());
                count[k]--;
                if (count[k] == 0) {
                    have--;
                }
            }
            left++;
        }
    }
    return (double)1 / best;
}
```

```rust
fn proximity(doc: &[String], words: &[String]) -> f64 {
    let mut best = 1_000_000_000;
    let mut left: i32 = 0;
    let mut have: i32 = 0;
    let mut count = vec![0; (words.len() as i32) as usize];
    for r in 0..doc.len() as i32 {
        if !words.contains(&doc[r as usize]) {
            continue;
        }
        let w = words.iter().position(|v| v == &doc[r as usize]).unwrap() as i32;
        if count[w as usize] == 0 {
            have += 1;
        }
        count[w as usize] += 1;
        while have == words.len() as i32 {
            best = best.min(r - left + 1);
            if words.contains(&doc[left as usize]) {
                let k = words.iter().position(|v| v == &doc[left as usize]).unwrap() as i32;
                count[k as usize] -= 1;
                if count[k as usize] == 0 {
                    have -= 1;
                }
            }
            left += 1;
        }
    }
    1.0 / best as f64
}
```

```csharp
static double Proximity(List<string> doc, List<string> words)
{
    int best = 1_000_000_000;
    int left = 0;
    int have = 0;
    List<int> count = Enumerable.Repeat(0, words.Count).ToList();
    for (int r = 0; r < doc.Count; r++)
    {
        if (!words.Contains(doc[r]))
        {
            continue;
        }
        int w = words.IndexOf(doc[r]);
        if (count[w] == 0)
        {
            have++;
        }
        count[w]++;
        while (have == words.Count)
        {
            best = Math.Min(best, r - left + 1);
            if (words.Contains(doc[left]))
            {
                int k = words.IndexOf(doc[left]);
                count[k]--;
                if (count[k] == 0)
                {
                    have--;
                }
            }
            left++;
        }
    }
    return (double)1 / best;
}
```
