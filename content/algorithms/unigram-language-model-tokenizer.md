---
name: ユニグラム言語モデル・トークナイザ
category: 自然言語処理
subcategory: トークン化・前処理
complexity: O(n x L)(nは文字列長、Lは最大ピース長)
summary: 各サブワードが独立に現れる確率を持つ語彙を用意し、確率の積が最大になる分割をViterbi型DPで選ぶトークナイザ。
---

## 概要

単語分割の境界が曖昧な言語や、未知語の多いテキストでは、文字列をサブワード(ピース)に分ける方法が使われる。ユニグラム言語モデル方式は、各ピースに出現確率を持たせ、「ピースが独立に現れる」という仮定のもとで、確率の積(対数確率の和)が最大になる分割を選ぶ。BPEが頻出ペアを順に併合して語彙を作るのに対し、こちらは大きな候補集合から尤度への寄与が小さいピースを間引いて語彙を学習する点が特徴で、SentencePieceの方式の一つである。

## 仕組み

1. **語彙と確率**: ピース集合と各ピースの対数確率を用意する(学習時は候補を間引きながら確率を再推定する)
2. **DP**: `best[i]`を「先頭i文字までの最良スコア」とし、`best[i] = max(best[j] + logP(text[j..i)))`を、語彙にあるピースについて計算する
3. **復元**: 各位置で直前の区切りを記録しておき、末尾からたどって分割を復元する
4. 現れうる全ての文字について1文字ピースを語彙に含めておけば、未知の文字列でも必ず分割できる

## 特性・トレードオフ

- **計算量**: 最大ピース長をLとすると、候補を長さLまでに限ることで分割はO(n×L)回の候補照合で済む(部分文字列の生成・ハッシュ化のコストは別途かかる。トライで引くとその分を抑えられる)。下の実装も候補長をLまでに限っている
- **確率的な分割**: 同じ文字列に複数の分割候補がある場合、スコア順に扱えるため、学習時のサンプリングにも使える
- **可逆性**: ピースを連結すれば元の文字列に戻る。空白を記号化すれば単語分割を前提にしない
- **使いどころ**: SentencePieceのユニグラム方式として、多言語モデルのトークナイザに採用されている

## 使うときの注意

- 語彙にない文字が来ると分割不能になるため、未知文字用のピースやバイトフォールバックを用意すること。下の実装は分割できない場合に空リストを返す
- 確率は学習コーパス依存で、ドメインが違うテキストでは不自然な分割になることがある

## 実装例

学習済み語彙(対数確率つき)を埋め込み、「lowest」を`[low, est]`に分割する形で実装する。

```python
VOCAB = {  # ピース -> 対数確率(学習済みの例)
    "l": -4.0, "o": -4.0, "w": -4.0, "e": -3.5, "s": -3.5, "t": -3.5,
    "low": -2.0, "west": -3.0, "est": -2.5, "lowest": -6.0,
}


def unigram_segment(text: str) -> list[str]:
    n = len(text)
    best = [float("-inf")] * (n + 1)
    back = [-1] * (n + 1)
    best[0] = 0.0
    max_len = max(len(piece) for piece in VOCAB)
    for end in range(1, n + 1):
        # 最大ピース長より長い候補は語彙に無いので調べない(O(n x L))
        for start in range(max(0, end - max_len), end):
            piece = text[start:end]
            if piece in VOCAB and best[start] > float("-inf"):
                score = best[start] + VOCAB[piece]
                if score > best[end]:
                    best[end] = score
                    back[end] = start
    if best[n] == float("-inf"):
        return []  # 語彙で分割できない(未知文字など)
    pieces = []
    pos = n
    while pos > 0:
        pieces.append(text[back[pos]:pos])
        pos = back[pos]
    return pieces[::-1]
```

```typescript
const VOCAB = new Map<string, number>([
  ["l", -4.0], ["o", -4.0], ["w", -4.0], ["e", -3.5], ["s", -3.5],
  ["t", -3.5], ["low", -2.0], ["west", -3.0], ["est", -2.5],
  ["lowest", -6.0],
]); // ピース -> 対数確率(学習済みの例)

function unigramSegment(text: string): string[] {
  const n = text.length;
  const best: number[] = new Array(n + 1).fill(-Infinity);
  const back: number[] = new Array(n + 1).fill(-1);
  best[0] = 0;
  const maxLen = Math.max(...[...VOCAB.keys()].map((piece) => piece.length));
  for (let end = 1; end <= n; end++) {
    // 最大ピース長より長い候補は語彙に無いので調べない(O(n x L))
    for (let start = Math.max(0, end - maxLen); start < end; start++) {
      const piece = text.slice(start, end);
      const logp = VOCAB.get(piece);
      if (logp !== undefined && best[start] > -Infinity) {
        const score = best[start] + logp;
        if (score > best[end]) {
          best[end] = score;
          back[end] = start;
        }
      }
    }
  }
  if (best[n] === -Infinity) return []; // 語彙で分割できない(未知文字など)
  const pieces: string[] = [];
  let pos = n;
  while (pos > 0) {
    pieces.unshift(text.slice(back[pos], pos));
    pos = back[pos];
  }
  return pieces;
}
```

```cpp
#include <algorithm>
#include <limits>
#include <string>
#include <unordered_map>
#include <vector>

std::vector<std::string> unigramSegment(const std::string& text) {
    // ピース -> 対数確率(学習済みの例)
    static const std::unordered_map<std::string, double> vocab = {
        {"l", -4.0}, {"o", -4.0}, {"w", -4.0}, {"e", -3.5},
        {"s", -3.5}, {"t", -3.5}, {"low", -2.0}, {"west", -3.0},
        {"est", -2.5}, {"lowest", -6.0},
    };
    int n = (int)text.size();
    const double negInf = -std::numeric_limits<double>::infinity();
    std::vector<double> best(n + 1, negInf);
    std::vector<int> back(n + 1, -1);
    best[0] = 0.0;
    int maxLen = 0;
    for (const auto& [piece, logp] : vocab)
        maxLen = std::max(maxLen, (int)piece.size());
    for (int end = 1; end <= n; end++) {
        // 最大ピース長より長い候補は語彙に無いので調べない(O(n x L))
        for (int start = std::max(0, end - maxLen); start < end; start++) {
            auto it = vocab.find(text.substr(start, end - start));
            if (it != vocab.end() && best[start] > negInf) {
                double score = best[start] + it->second;
                if (score > best[end]) {
                    best[end] = score;
                    back[end] = start;
                }
            }
        }
    }
    if (best[n] == negInf) return {};  // 語彙で分割できない(未知文字など)
    std::vector<std::string> pieces;
    int pos = n;
    while (pos > 0) {
        pieces.push_back(text.substr(back[pos], pos - back[pos]));
        pos = back[pos];
    }
    return {pieces.rbegin(), pieces.rend()};
}
```

```rust
use std::collections::HashMap;

fn unigram_segment(text: &str) -> Vec<String> {
    // ピース -> 対数確率(学習済みの例)
    let vocab: HashMap<&str, f64> = [
        ("l", -4.0), ("o", -4.0), ("w", -4.0), ("e", -3.5),
        ("s", -3.5), ("t", -3.5), ("low", -2.0), ("west", -3.0),
        ("est", -2.5), ("lowest", -6.0),
    ]
    .into_iter()
    .collect();
    let chars: Vec<char> = text.chars().collect();
    let n = chars.len();
    let mut best = vec![f64::NEG_INFINITY; n + 1];
    let mut back = vec![0usize; n + 1];
    best[0] = 0.0;
    let max_len = vocab.keys().map(|piece| piece.chars().count()).max().unwrap_or(0);
    for end in 1..=n {
        // 最大ピース長より長い候補は語彙に無いので調べない(O(n x L))
        for start in end.saturating_sub(max_len)..end {
            let piece: String = chars[start..end].iter().collect();
            if let Some(&logp) = vocab.get(piece.as_str()) {
                if best[start] > f64::NEG_INFINITY {
                    let score = best[start] + logp;
                    if score > best[end] {
                        best[end] = score;
                        back[end] = start;
                    }
                }
            }
        }
    }
    if best[n] == f64::NEG_INFINITY {
        return Vec::new(); // 語彙で分割できない(未知文字など)
    }
    let mut pieces = Vec::new();
    let mut pos = n;
    while pos > 0 {
        pieces.push(chars[back[pos]..pos].iter().collect::<String>());
        pos = back[pos];
    }
    pieces.reverse();
    pieces
}
```

```csharp
using System.Collections.Generic;

static class UnigramTokenizer
{
    // ピース -> 対数確率(学習済みの例)
    static readonly Dictionary<string, double> Vocab = new()
    {
        ["l"] = -4.0, ["o"] = -4.0, ["w"] = -4.0, ["e"] = -3.5,
        ["s"] = -3.5, ["t"] = -3.5, ["low"] = -2.0, ["west"] = -3.0,
        ["est"] = -2.5, ["lowest"] = -6.0,
    };

    public static List<string> Segment(string text)
    {
        int n = text.Length;
        var best = new double[n + 1];
        var back = new int[n + 1];
        for (int i = 0; i <= n; i++) best[i] = double.NegativeInfinity;
        best[0] = 0.0;
        int maxLen = 0;
        foreach (string piece in Vocab.Keys)
            if (piece.Length > maxLen) maxLen = piece.Length;
        for (int end = 1; end <= n; end++)
        {
            // 最大ピース長より長い候補は語彙に無いので調べない(O(n x L))
            for (int start = System.Math.Max(0, end - maxLen); start < end; start++)
            {
                string piece = text.Substring(start, end - start);
                if (Vocab.TryGetValue(piece, out double logp) &&
                    best[start] > double.NegativeInfinity)
                {
                    double score = best[start] + logp;
                    if (score > best[end])
                    {
                        best[end] = score;
                        back[end] = start;
                    }
                }
            }
        }
        if (best[n] == double.NegativeInfinity)
            return new List<string>();  // 語彙で分割できない(未知文字など)
        var pieces = new List<string>();
        int pos = n;
        while (pos > 0)
        {
            pieces.Add(text.Substring(back[pos], pos - back[pos]));
            pos = back[pos];
        }
        pieces.Reverse();
        return pieces;
    }
}
```
