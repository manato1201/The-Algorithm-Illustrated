---
name: SentencePiece(言語非依存トークナイゼーション)
category: 自然言語処理
subcategory: トークン化・前処理
complexity: O(語彙サイズ × コーパスサイズ)(ユニグラム言語モデル訓練時)、O(n log n)(Viterbi風の適用時)
summary: 単語分割を前提とせず生テキストからユニグラム言語モデルに基づいてサブワード分割を学習する、[バイトペア符号化(BPE)](/algorithms/byte-pair-encoding)・[WordPieceトークナイゼーション](/algorithms/wordpiece-tokenization)と並ぶ第三のサブワード分割方式。
---

## 概要

[バイトペア符号化(BPE)](/algorithms/byte-pair-encoding)や[WordPieceトークナイゼーション](/algorithms/wordpiece-tokenization)は、いずれも「まず空白などで単語に分割してから、その単語内部をサブワードに分解する」という前処理を前提とする。しかし日本語や中国語、タイ語のように単語の境界が明示的な空白で示されない言語では、この前提自体が成り立たない。2018年にGoogleが発表したSentencePieceは、生のテキスト(スペースも1つの通常の文字として扱う)から直接サブワード分割を学習することで、この言語依存性を取り除いた。分割方式としてBPE風のアルゴリズムも選べるが、SentencePieceの特徴的な貢献は「ユニグラム言語モデル」という第三の分割アルゴリズムにある。これは大きめの候補サブワード集合から始め、コーパス全体の尤度への寄与が小さいサブワードを繰り返し間引いていくという、BPE(小さい単位から統合していくボトムアップ)とは逆方向のトップダウンなアプローチである。

## 仕組み

1. **前処理**: 入力テキストの単語区切りの空白を、通常の文字と同様に扱う特殊記号(例えば`▁`)に置き換えてから処理する——これにより「単語分割してからサブワード分割する」という工程が不要になり、分割結果を結合すれば空白位置も含めて元のテキストを完全に復元できる(可逆性)
2. **候補語彙の初期化**: コーパス中に出現する部分文字列(頻度の高いものを中心に)を大量に候補として集め、大きめの初期語彙とする
3. **ユニグラム言語モデルによる分割確率**: 各サブワード`x`に出現確率`P(x)`を割り当て、ある単語列がサブワード列`x1, x2, ..., xn`に分割される確率を`P(x1)×P(x2)×...×P(xn)`という単純な独立積(ユニグラム仮定)でモデル化する。ある文字列に対する最も確率の高い分割は、Viterbiアルゴリズムに似た動的計画法で効率的に求まる
4. **EMアルゴリズムによる確率推定と語彙の刈り込み**: 期待値最大化(EM)の考え方で各サブワードの出現確率`P(x)`をコーパス全体の尤度が最大になるよう繰り返し推定し、その上で「そのサブワードを語彙から除いたときにコーパス全体の尤度がどれだけ下がるか」を計算し、影響の小さいサブワードから一定割合ずつ語彙から間引く
5. 目標の語彙サイズに達するまで3〜4を繰り返す。学習後は、新しいテキストに対してユニグラム言語モデルのもとで最も確率の高い(またはNベストの中からサンプリングした)分割を求めることでトークン化する

## 特性・トレードオフ

- **計算量**: 訓練は語彙サイズとコーパスサイズに比例した繰り返し処理(EM推定と刈り込みの反復)がかかり、[バイトペア符号化(BPE)](/algorithms/byte-pair-encoding)より重くなりやすい。一方、学習済みモデルを使った分割適用時は、動的計画法による最尤分割の探索が`O(n log n)`程度で行える
- **言語非依存性**: 単語分割の前処理を必要としないため、空白で単語が区切られない日本語・中国語・タイ語などにも、英語などの空白区切り言語と全く同じアルゴリズム・実装でそのまま適用できる。多言語をまたぐ大規模言語モデルの語彙構築で特に重宝される
- **可逆性(losslessな分割)**: 空白を特殊記号として明示的にトークン列に含めるため、分割結果を単純に連結するだけで、元の生テキスト(空白の位置も含む)を完全に復元できる。これは単語境界の情報が分割後に失われがちな従来の「まず単語分割してから」という方式に対する明確な利点
- **BPE・WordPieceとの位置づけ**: [バイトペア符号化(BPE)](/algorithms/byte-pair-encoding)は頻度最大のペアを繰り返し統合するボトムアップ、[WordPieceトークナイゼーション](/algorithms/wordpiece-tokenization)は尤度増分が最大のペアを統合する(BPEの確率版)ボトムアップであるのに対し、SentencePieceのユニグラム言語モデル方式は大きな候補集合からトップダウンに間引いていく点で発想が逆であり、加えて分割自体を確率的にサンプリングできる(サブワード正則化によるデータ拡張が可能)という独自の利点を持つ
- **使いどころ**: 多言語対応の大規模言語モデル(T5、ALBERT、多くの多言語BERT系モデルなど)のトークナイザー、日本語・中国語を含む言語混在コーパスの前処理、単語分割器(形態素解析器)に依存しないパイプラインの構築

## 実装例

```python
import math
from collections import Counter


def get_substrings(word: str, max_len: int) -> list[str]:
    subs = []
    for i in range(len(word)):
        for j in range(i + 1, min(len(word), i + max_len) + 1):
            subs.append(word[i:j])
    return subs


def init_seed_vocab(corpus: list[str], max_len: int = 6, top_k: int = 60) -> dict[str, float]:
    counts = Counter()
    for word in corpus:
        counts.update(get_substrings(word, max_len))
    most_common = counts.most_common(top_k)
    total = sum(c for _, c in most_common)
    return {s: c / total for s, c in most_common}


def viterbi_segment(word: str, vocab: dict[str, float]) -> tuple[list[str], float]:
    """ユニグラム言語モデルのもとで対数確率が最大になる分割をDPで求める"""
    n = len(word)
    neg_inf = float("-inf")
    best_score = [neg_inf] * (n + 1)
    best_score[0] = 0.0
    back = [-1] * (n + 1)
    for i in range(1, n + 1):
        for j in range(max(0, i - 8), i):  # 部分文字列の最大長を8に制限して探索
            piece = word[j:i]
            if piece in vocab and best_score[j] > neg_inf:
                score = best_score[j] + math.log(vocab[piece])
                if score > best_score[i]:
                    best_score[i] = score
                    back[i] = j
    if best_score[n] == neg_inf:
        return list(word), neg_inf  # フォールバック: 語彙にない場合は1文字ずつ
    pieces = []
    i = n
    while i > 0:
        j = back[i]
        pieces.append(word[j:i])
        i = j
    pieces.reverse()
    return pieces, best_score[n]


def em_reestimate(corpus: list[str], vocab: dict[str, float]) -> dict[str, float]:
    """各単語の最尤分割を使ってサブワード出現頻度を数え直し、確率を再推定する(簡略化したEM)"""
    counts = Counter()
    for word in corpus:
        pieces, _ = viterbi_segment(word, vocab)
        counts.update(pieces)
    total = sum(counts.values())
    return {s: c / total for s, c in counts.items() if s in vocab}


def prune_vocab(vocab: dict[str, float], target_size: int) -> dict[str, float]:
    """出現確率が低い(コーパスへの寄与が小さい)サブワードから間引く"""
    if len(vocab) <= target_size:
        return vocab
    sorted_items = sorted(vocab.items(), key=lambda kv: kv[1], reverse=True)
    kept = dict(sorted_items[:target_size])
    total = sum(kept.values())
    return {s: p / total for s, p in kept.items()}


def train_unigram_lm(corpus: list[str], target_vocab_size: int = 30, iterations: int = 5) -> dict[str, float]:
    vocab = init_seed_vocab(corpus)
    for _ in range(iterations):
        vocab = em_reestimate(corpus, vocab)
        vocab = prune_vocab(vocab, target_vocab_size)
    return vocab
```

```typescript
function getSubstrings(word: string, maxLen: number): string[] {
  const subs: string[] = [];
  for (let i = 0; i < word.length; i++) {
    for (let j = i + 1; j <= Math.min(word.length, i + maxLen); j++) {
      subs.push(word.slice(i, j));
    }
  }
  return subs;
}

function initSeedVocab(corpus: string[], maxLen = 6, topK = 60): Map<string, number> {
  const counts = new Map<string, number>();
  for (const word of corpus) {
    for (const s of getSubstrings(word, maxLen)) counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  const mostCommon = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, topK);
  const total = mostCommon.reduce((sum, [, c]) => sum + c, 0);
  return new Map(mostCommon.map(([s, c]) => [s, c / total]));
}

function viterbiSegment(word: string, vocab: Map<string, number>): { pieces: string[]; score: number } {
  const n = word.length;
  const negInf = -Infinity;
  const bestScore = new Array(n + 1).fill(negInf);
  bestScore[0] = 0;
  const back = new Array(n + 1).fill(-1);
  for (let i = 1; i <= n; i++) {
    for (let j = Math.max(0, i - 8); j < i; j++) {
      const piece = word.slice(j, i);
      const p = vocab.get(piece);
      if (p !== undefined && bestScore[j] > negInf) {
        const score = bestScore[j] + Math.log(p);
        if (score > bestScore[i]) {
          bestScore[i] = score;
          back[i] = j;
        }
      }
    }
  }
  if (bestScore[n] === negInf) {
    return { pieces: word.split(""), score: negInf };
  }
  const pieces: string[] = [];
  let i = n;
  while (i > 0) {
    const j = back[i];
    pieces.push(word.slice(j, i));
    i = j;
  }
  pieces.reverse();
  return { pieces, score: bestScore[n] };
}

function emReestimate(corpus: string[], vocab: Map<string, number>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const word of corpus) {
    const { pieces } = viterbiSegment(word, vocab);
    for (const p of pieces) counts.set(p, (counts.get(p) ?? 0) + 1);
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  const result = new Map<string, number>();
  for (const [s, c] of counts) {
    if (vocab.has(s)) result.set(s, c / total);
  }
  return result;
}

function pruneVocab(vocab: Map<string, number>, targetSize: number): Map<string, number> {
  if (vocab.size <= targetSize) return vocab;
  const sorted = [...vocab.entries()].sort((a, b) => b[1] - a[1]).slice(0, targetSize);
  const total = sorted.reduce((sum, [, p]) => sum + p, 0);
  return new Map(sorted.map(([s, p]) => [s, p / total]));
}

function trainUnigramLm(corpus: string[], targetVocabSize = 30, iterations = 5): Map<string, number> {
  let vocab = initSeedVocab(corpus);
  for (let i = 0; i < iterations; i++) {
    vocab = emReestimate(corpus, vocab);
    vocab = pruneVocab(vocab, targetVocabSize);
  }
  return vocab;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <limits>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>
// 語彙は挿入順を保つペアの列で表す(同点・同確率の並びをPython版に合わせるため)
using Vocab = std::vector<std::pair<std::string, double>>;
// UTF-8を1文字(コードポイント)ごとの文字列に分ける
std::vector<std::string> utf8_chars(const std::string& s) {
    std::vector<std::string> chars;
    for (std::size_t i = 0; i < s.size();) {
        unsigned char c = static_cast<unsigned char>(s[i]);
        std::size_t len = c >= 0xF0 ? 4 : c >= 0xE0 ? 3 : c >= 0xC0 ? 2 : 1;
        chars.push_back(s.substr(i, len));
        i += len;
    }
    return chars;
}

std::vector<std::string> get_substrings(const std::string& word, int max_len) {
    auto chars = utf8_chars(word);
    std::vector<std::string> subs;
    for (std::size_t i = 0; i < chars.size(); ++i) {
        std::string sub;
        for (std::size_t j = i; j < chars.size() && j < i + static_cast<std::size_t>(max_len); ++j)
            subs.push_back(sub += chars[j]);
    }
    return subs;
}

// 出現順を保って数える(Counterの挿入順に合わせる)
std::vector<std::pair<std::string, int>> count_in_order(const std::vector<std::string>& items) {
    std::vector<std::pair<std::string, int>> counts;
    std::unordered_map<std::string, std::size_t> index;
    for (const auto& s : items) {
        auto it = index.find(s);
        if (it == index.end()) { index[s] = counts.size(); counts.push_back({s, 1}); }
        else ++counts[it->second].second;
    }
    return counts;
}

Vocab init_seed_vocab(const std::vector<std::string>& corpus, int max_len = 6, int top_k = 60) {
    std::vector<std::string> all;
    for (const auto& word : corpus) {
        auto subs = get_substrings(word, max_len);
        all.insert(all.end(), subs.begin(), subs.end());
    }
    auto counts = count_in_order(all);
    // Counter.most_commonと同じく、同数は出現順に並べる
    std::stable_sort(counts.begin(), counts.end(),
                     [](const auto& a, const auto& b) { return a.second > b.second; });
    if (static_cast<int>(counts.size()) > top_k) counts.resize(top_k);
    int total = 0;
    for (const auto& kv : counts) total += kv.second;
    Vocab vocab;
    for (const auto& kv : counts) vocab.push_back({kv.first, kv.second / double(total)});
    return vocab;
}

std::pair<std::vector<std::string>, double> viterbi_segment(
    const std::string& word, const Vocab& vocab) {
    // ユニグラム言語モデルのもとで対数確率が最大になる分割をDPで求める
    std::unordered_map<std::string, double> prob(vocab.begin(), vocab.end());
    auto chars = utf8_chars(word);
    int n = static_cast<int>(chars.size());
    const double neg_inf = -std::numeric_limits<double>::infinity();
    std::vector<double> best_score(n + 1, neg_inf);
    best_score[0] = 0.0;
    std::vector<int> back(n + 1, -1);
    auto piece = [&chars](int j, int i) {
        std::string p;
        for (int k = j; k < i; ++k) p += chars[k];
        return p;
    };
    for (int i = 1; i <= n; ++i)
        for (int j = std::max(0, i - 8); j < i; ++j) {  // 部分文字列の最大長を8に制限
            auto it = prob.find(piece(j, i));
            if (it != prob.end() && best_score[j] > neg_inf) {
                double score = best_score[j] + std::log(it->second);
                if (score > best_score[i]) { best_score[i] = score; back[i] = j; }
            }
        }
    if (best_score[n] == neg_inf) return {chars, neg_inf};  // フォールバック: 1文字ずつ
    std::vector<std::string> pieces;
    for (int i = n; i > 0;) { int j = back[i]; pieces.push_back(piece(j, i)); i = j; }
    std::reverse(pieces.begin(), pieces.end());
    return {pieces, best_score[n]};
}

Vocab em_reestimate(const std::vector<std::string>& corpus, const Vocab& vocab) {
    // 各単語の最尤分割で頻度を数え直し、確率を再推定する(簡略化したEM)
    std::vector<std::string> all;
    for (const auto& word : corpus) {
        auto pieces = viterbi_segment(word, vocab).first;
        all.insert(all.end(), pieces.begin(), pieces.end());
    }
    auto counts = count_in_order(all);
    int total = 0;
    for (const auto& kv : counts) total += kv.second;
    std::unordered_map<std::string, double> prob(vocab.begin(), vocab.end());
    Vocab result;
    for (const auto& kv : counts)
        if (prob.count(kv.first)) result.push_back({kv.first, kv.second / double(total)});
    return result;
}

Vocab prune_vocab(const Vocab& vocab, int target_size) {
    // 出現確率が低いサブワードから間引く
    if (static_cast<int>(vocab.size()) <= target_size) return vocab;
    Vocab sorted = vocab;
    std::stable_sort(sorted.begin(), sorted.end(),
                     [](const auto& a, const auto& b) { return a.second > b.second; });
    sorted.resize(target_size);
    double total = 0.0;
    for (const auto& kv : sorted) total += kv.second;
    for (auto& kv : sorted) kv.second /= total;
    return sorted;
}

Vocab train_unigram_lm(const std::vector<std::string>& corpus, int target_vocab_size = 30,
                       int iterations = 5) {
    Vocab vocab = init_seed_vocab(corpus);
    for (int i = 0; i < iterations; ++i) {
        vocab = em_reestimate(corpus, vocab);
        vocab = prune_vocab(vocab, target_vocab_size);
    }
    return vocab;
}
```

```rust
use std::collections::HashMap;

// 語彙は挿入順を保つペアの列で表す(同点・同確率の並びをPython版に合わせるため)
type Vocab = Vec<(String, f64)>;

fn get_substrings(word: &str, max_len: usize) -> Vec<String> {
    let chars: Vec<char> = word.chars().collect();
    let mut subs = Vec::new();
    for i in 0..chars.len() {
        let mut sub = String::new();
        for j in i..usize::min(chars.len(), i + max_len) {
            sub.push(chars[j]);
            subs.push(sub.clone());
        }
    }
    subs
}

fn count_in_order(items: impl Iterator<Item = String>) -> Vec<(String, usize)> {
    let mut counts: Vec<(String, usize)> = Vec::new();
    let mut index: HashMap<String, usize> = HashMap::new();
    for s in items {
        match index.get(&s) {
            Some(&i) => counts[i].1 += 1,
            None => {
                index.insert(s.clone(), counts.len());
                counts.push((s, 1));
            }
        }
    }
    counts
}

fn init_seed_vocab(corpus: &[String], max_len: usize, top_k: usize) -> Vocab {
    let mut counts = count_in_order(
        corpus.iter().flat_map(|w| get_substrings(w, max_len)),
    );
    // Counter.most_commonと同じく、同数は出現順に並べる(sort_byは安定ソート)
    counts.sort_by(|a, b| b.1.cmp(&a.1));
    counts.truncate(top_k);
    let total: usize = counts.iter().map(|kv| kv.1).sum();
    counts
        .into_iter()
        .map(|(s, c)| (s, c as f64 / total as f64))
        .collect()
}

fn viterbi_segment(word: &str, vocab: &Vocab) -> (Vec<String>, f64) {
    // ユニグラム言語モデルのもとで対数確率が最大になる分割をDPで求める
    let prob: HashMap<&str, f64> = vocab.iter().map(|(s, p)| (s.as_str(), *p)).collect();
    let chars: Vec<char> = word.chars().collect();
    let n = chars.len();
    let neg_inf = f64::NEG_INFINITY;
    let mut best_score = vec![neg_inf; n + 1];
    best_score[0] = 0.0;
    let mut back = vec![usize::MAX; n + 1];
    for i in 1..=n {
        for j in i.saturating_sub(8)..i {
            let piece: String = chars[j..i].iter().collect();
            if let Some(p) = prob.get(piece.as_str()) {
                if best_score[j] > neg_inf {
                    let score = best_score[j] + p.ln();
                    if score > best_score[i] {
                        best_score[i] = score;
                        back[i] = j;
                    }
                }
            }
        }
    }
    if best_score[n] == neg_inf {
        // フォールバック: 語彙にない場合は1文字ずつ
        return (chars.iter().map(|c| c.to_string()).collect(), neg_inf);
    }
    let mut pieces = Vec::new();
    let mut i = n;
    while i > 0 {
        let j = back[i];
        pieces.push(chars[j..i].iter().collect());
        i = j;
    }
    pieces.reverse();
    (pieces, best_score[n])
}

fn em_reestimate(corpus: &[String], vocab: &Vocab) -> Vocab {
    // 各単語の最尤分割で頻度を数え直し、確率を再推定する(簡略化したEM)
    let counts = count_in_order(
        corpus
            .iter()
            .flat_map(|w| viterbi_segment(w, vocab).0.into_iter()),
    );
    let total: usize = counts.iter().map(|kv| kv.1).sum();
    counts
        .into_iter()
        .filter(|(s, _)| vocab.iter().any(|(v, _)| v == s))
        .map(|(s, c)| (s, c as f64 / total as f64))
        .collect()
}

fn prune_vocab(vocab: &Vocab, target_size: usize) -> Vocab {
    // 出現確率が低いサブワードから間引く
    if vocab.len() <= target_size {
        return vocab.clone();
    }
    let mut sorted = vocab.clone();
    sorted.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
    sorted.truncate(target_size);
    let total: f64 = sorted.iter().map(|kv| kv.1).sum();
    sorted.into_iter().map(|(s, p)| (s, p / total)).collect()
}

fn train_unigram_lm(corpus: &[String], target_vocab_size: usize, iterations: usize) -> Vocab {
    let mut vocab = init_seed_vocab(corpus, 6, 60);
    for _ in 0..iterations {
        vocab = em_reestimate(corpus, &vocab);
        vocab = prune_vocab(&vocab, target_vocab_size);
    }
    vocab
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

// 語彙は挿入順を保つペアの列で表す(同点・同確率の並びをPython版に合わせるため)
using Vocab = System.Collections.Generic.List<(string Piece, double Prob)>;

static List<string> GetSubstrings(string word, int maxLen)
{
    var subs = new List<string>();
    for (int i = 0; i < word.Length; i++)
        for (int j = i + 1; j <= Math.Min(word.Length, i + maxLen); j++)
            subs.Add(word.Substring(i, j - i));
    return subs;
}

static Vocab InitSeedVocab(List<string> corpus, int maxLen = 6, int topK = 60)
{
    var counts = new List<(string, int)>();
    var index = new Dictionary<string, int>();
    foreach (string word in corpus)
        foreach (string s in GetSubstrings(word, maxLen))
        {
            if (index.TryGetValue(s, out int i)) counts[i] = (s, counts[i].Item2 + 1);
            else { index[s] = counts.Count; counts.Add((s, 1)); }
        }
    // Counter.most_commonと同じく、同数は出現順に並べる(OrderByDescendingは安定ソート)
    var mostCommon = counts.OrderByDescending(kv => kv.Item2).Take(topK).ToList();
    int total = mostCommon.Sum(kv => kv.Item2);
    return mostCommon.Select(kv => (kv.Item1, kv.Item2 / (double)total)).ToList();
}

static (List<string>, double) ViterbiSegment(string word, Vocab vocab)
{
    // ユニグラム言語モデルのもとで対数確率が最大になる分割をDPで求める
    var prob = vocab.ToDictionary(kv => kv.Piece, kv => kv.Prob);
    int n = word.Length;
    double negInf = double.NegativeInfinity;
    var bestScore = Enumerable.Repeat(negInf, n + 1).ToArray();
    bestScore[0] = 0.0;
    var back = Enumerable.Repeat(-1, n + 1).ToArray();
    for (int i = 1; i <= n; i++)
        for (int j = Math.Max(0, i - 8); j < i; j++)
        {
            string piece = word.Substring(j, i - j);
            if (prob.TryGetValue(piece, out double p) && bestScore[j] > negInf)
            {
                double score = bestScore[j] + Math.Log(p);
                if (score > bestScore[i]) { bestScore[i] = score; back[i] = j; }
            }
        }
    if (bestScore[n] == negInf)
        return (word.Select(c => c.ToString()).ToList(), negInf); // フォールバック: 1文字ずつ
    var pieces = new List<string>();
    for (int i = n; i > 0;)
    {
        int j = back[i];
        pieces.Add(word.Substring(j, i - j));
        i = j;
    }
    pieces.Reverse();
    return (pieces, bestScore[n]);
}

static Vocab EmReestimate(List<string> corpus, Vocab vocab)
{
    // 各単語の最尤分割で頻度を数え直し、確率を再推定する(簡略化したEM)
    var counts = new List<(string, int)>();
    var index = new Dictionary<string, int>();
    foreach (string word in corpus)
        foreach (string piece in ViterbiSegment(word, vocab).Item1)
        {
            if (index.TryGetValue(piece, out int i)) counts[i] = (piece, counts[i].Item2 + 1);
            else { index[piece] = counts.Count; counts.Add((piece, 1)); }
        }
    int total = counts.Sum(kv => kv.Item2);
    var known = new HashSet<string>(vocab.Select(kv => kv.Piece));
    return counts.Where(kv => known.Contains(kv.Item1))
                 .Select(kv => (kv.Item1, kv.Item2 / (double)total)).ToList();
}

static Vocab PruneVocab(Vocab vocab, int targetSize)
{
    // 出現確率が低いサブワードから間引く
    if (vocab.Count <= targetSize) return vocab;
    var kept = vocab.OrderByDescending(kv => kv.Prob).Take(targetSize).ToList();
    double total = kept.Sum(kv => kv.Prob);
    return kept.Select(kv => (kv.Piece, kv.Prob / total)).ToList();
}

static Vocab TrainUnigramLm(List<string> corpus, int targetVocabSize = 30, int iterations = 5)
{
    var vocab = InitSeedVocab(corpus);
    for (int i = 0; i < iterations; i++)
    {
        vocab = EmReestimate(corpus, vocab);
        vocab = PruneVocab(vocab, targetVocabSize);
    }
    return vocab;
}
```
