---
name: fastText(部分文字列埋め込みによる分散表現)
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: O(コーパスサイズ × 窓幅 × n-gram数 × 埋め込み次元)(訓練)
summary: 単語を構成する文字n-gramの集合として表現し、それらの部分文字列ベクトルの合計で単語ベクトルを構成することで、未知語や語形変化に頑健な分散表現を得る手法。
---

## 概要

[Word2Vec(Skip-gram)](/algorithms/word2vec-skip-gram)や[GloVe](/algorithms/glove-word-embeddings)は、単語1つに対して1つの学習可能なベクトルを割り当てるため、訓練データに登場しなかった単語(未知語、OOV: Out-of-Vocabulary)にはベクトルを与えられないという弱点を持つ。また、"run"、"runs"、"running"のように語形が変化しても意味的なつながりが強い単語同士が、記号としては全く別物として扱われてしまう。2017年にFacebook AI Researchが発表したfastTextは、この弱点を「単語をそのまま学習単位にする」という発想自体を見直すことで克服した。各単語を、その単語を構成する文字n-gram(部分文字列)の集合として分解し、単語ベクトルを「その単語に含まれる各文字n-gramのベクトルの合計」として構成する。学習される主体は単語そのものではなく文字n-gramであるため、訓練データに一度も現れなかった単語であっても、既知の部分文字列から組み立てたベクトルを得ることができる。

## 仕組み

1. 各単語を、両端に境界記号を付けた上で文字n-gram(通常`n=3〜6`程度)に分解する。例えば`<where>`という単語(境界記号`<`, `>`付き)からは`<wh`, `whe`, `her`, `ere`, `re>`のような部分文字列が得られる
2. 単語全体そのものも1つの特別な"n-gram"として集合に加える(短い単語や固有表現をそのまま扱うため)
3. 語彙は「単語」ではなく「文字n-gramの集合(通常ハッシュ関数で固定サイズのバケットに圧縮する)」に対して構築し、各文字n-gramに1つの学習可能なベクトルを割り当てる
4. ある単語のベクトルは、その単語を構成する全ての文字n-gramベクトルの合計(または平均)として動的に計算される: `v(word) = Σ v(g)  for g in ngrams(word)`
5. 学習の目的関数自体は[Word2Vec(Skip-gram)](/algorithms/word2vec-skip-gram)と同じ(中心語から文脈語を予測し、負例サンプリングで近似する)だが、「中心語のベクトル」を求める際に単語ベクトルではなく、その単語を構成する文字n-gramベクトルの合計を使う点だけが異なる。逆伝播による更新も、単語単位ではなく個々の文字n-gramベクトルに対して行われる

## 特性・トレードオフ

- **計算量**: 各単語を複数の文字n-gramに分解するため、1つの訓練サンプルあたりの計算コストは[Word2Vec(Skip-gram)](/algorithms/word2vec-skip-gram)よりも「1単語あたりの平均n-gram数」倍だけ増える。訓練は多少重くなるが、推論時(単語ベクトルを組み立てる操作)は該当する文字n-gramベクトルを合計するだけで済み、実用上大きな問題にはならない
- **未知語への頑健性**: 訓練データに一度も出現しなかった単語でも、その単語を構成する文字n-gramの多くが既知であれば意味の近い妥当なベクトルを得られる。特にタイプミス、スラング、複合語、形態変化の多い言語(ドイツ語、フィンランド語、トルコ語など)で[Word2Vec](/algorithms/word2vec-skip-gram)・[GloVe](/algorithms/glove-word-embeddings)より頑健な性能を示す
- **形態的な類似性の自然な反映**: "running"と"runner"のように語幹を共有する単語は、文字n-gramの多く("run"など)を共有するため、ベクトル空間上でも自然に近い位置に配置されやすい——[Porterステミング](/algorithms/porter-stemming)のように語形を明示的に正規化しなくても、部分文字列の共有という間接的な仕組みで類似性が捉えられる
- **使いどころ**: タイプミスやスラングの多いSNSテキストの分類・検索、形態変化が豊富な言語での分散表現学習、[バイトペア符号化(BPE)](/algorithms/byte-pair-encoding)や[SentencePiece](/algorithms/sentencepiece-tokenization)がサブワード単位でトークン化を行うのと似た発想を、トークン化ではなく単語ベクトルの構成レベルで実現したものと位置づけられる

## 実装例

```python
import math
import random


def sigmoid(x):
    if x >= 0:
        z = math.exp(-x)
        return 1 / (1 + z)
    z = math.exp(x)
    return z / (1 + z)


def char_ngrams(word: str, min_n: int = 3, max_n: int = 4) -> list[str]:
    padded = f"<{word}>"
    grams = {padded}  # 単語全体も1つのngramとして含める
    for n in range(min_n, max_n + 1):
        for i in range(len(padded) - n + 1):
            grams.add(padded[i : i + n])
    return sorted(grams)


def build_ngram_vocab(words: set[str], min_n: int = 3, max_n: int = 4) -> dict[str, int]:
    all_grams: set[str] = set()
    for w in words:
        all_grams.update(char_ngrams(w, min_n, max_n))
    return {g: i for i, g in enumerate(sorted(all_grams))}


class FastTextModel:
    def __init__(self, corpus: list[list[str]], dim: int = 8, min_n: int = 3, max_n: int = 4, seed: int = 1):
        self.rng = random.Random(seed)
        self.dim = dim
        self.min_n, self.max_n = min_n, max_n
        words = {w for sent in corpus for w in sent}
        self.word_list = sorted(words)
        self.word_index = {w: i for i, w in enumerate(self.word_list)}
        self.ngram_vocab = build_ngram_vocab(words, min_n, max_n)
        n_grams = len(self.ngram_vocab)
        self.v_gram = [[self.rng.uniform(-0.5, 0.5) / dim for _ in range(dim)] for _ in range(n_grams)]
        self.v_out = [[self.rng.uniform(-0.5, 0.5) / dim for _ in range(dim)] for _ in range(len(self.word_list))]

    def word_vector(self, word: str) -> list[float]:
        grams = char_ngrams(word, self.min_n, self.max_n)
        vec = [0.0] * self.dim
        for g in grams:
            gi = self.ngram_vocab.get(g)
            if gi is not None:  # 既知の部分文字列だけを合計する(未知語でも既知のngramは拾える)
                for k in range(self.dim):
                    vec[k] += self.v_gram[gi][k]
        return vec

    def train(self, corpus: list[list[str]], window: int = 2, epochs: int = 200, lr: float = 0.05, negatives: int = 3):
        pairs = []
        for sent in corpus:
            for i, center in enumerate(sent):
                for j in range(max(0, i - window), min(len(sent), i + window + 1)):
                    if j != i:
                        pairs.append((center, sent[j]))

        def dot(a, b):
            return sum(x * y for x, y in zip(a, b))

        for _ in range(epochs):
            self.rng.shuffle(pairs)
            for center, context in pairs:
                grams = [self.ngram_vocab[g] for g in char_ngrams(center, self.min_n, self.max_n) if g in self.ngram_vocab]
                vc = [0.0] * self.dim
                for gi in grams:
                    for k in range(self.dim):
                        vc[k] += self.v_gram[gi][k]

                context_idx = self.word_index[context]
                vo = self.v_out[context_idx]
                grad = lr * (1 - sigmoid(dot(vc, vo)))
                grad_vec = [grad * vo[k] for k in range(self.dim)]
                self.v_out[context_idx] = [vo[k] + grad * vc[k] for k in range(self.dim)]

                for _ in range(negatives):
                    neg_idx = self.rng.randrange(len(self.word_list))
                    if neg_idx == context_idx:
                        continue
                    vneg = self.v_out[neg_idx]
                    neg_grad = lr * (0 - sigmoid(dot(vc, vneg)))
                    for k in range(self.dim):
                        grad_vec[k] += neg_grad * vneg[k]
                    self.v_out[neg_idx] = [vneg[k] + neg_grad * vc[k] for k in range(self.dim)]

                # 単語ベクトルへの勾配を、それを構成する各ngramベクトルへ分配する
                for gi in grams:
                    for k in range(self.dim):
                        self.v_gram[gi][k] += grad_vec[k]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na, nb = math.sqrt(sum(x * x for x in a)), math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0
```

```typescript
class Rng {
  state: number;
  constructor(seed: number) {
    this.state = seed >>> 0;
  }
  private nextU32(): number {
    this.state = (Math.imul(this.state, 1664525) + 1013904223) >>> 0;
    return this.state;
  }
  next(): number {
    return this.nextU32() / 4294967296.0;
  }
  uniform(lo: number, hi: number): number {
    return lo + this.next() * (hi - lo);
  }
  randrange(n: number): number {
    return Math.floor(this.next() * n);
  }
  shuffle<T>(arr: T[]): void {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.randrange(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
}

function sigmoid(x: number): number {
  if (x >= 0) {
    const z = Math.exp(-x);
    return 1 / (1 + z);
  }
  const z = Math.exp(x);
  return z / (1 + z);
}

function charNgrams(word: string, minN = 3, maxN = 4): string[] {
  const padded = `<${word}>`;
  const grams = new Set<string>([padded]);
  for (let n = minN; n <= maxN; n++) {
    for (let i = 0; i <= padded.length - n; i++) grams.add(padded.slice(i, i + n));
  }
  return [...grams].sort();
}

function buildNgramVocab(words: Set<string>, minN = 3, maxN = 4): Map<string, number> {
  const allGrams = new Set<string>();
  for (const w of words) for (const g of charNgrams(w, minN, maxN)) allGrams.add(g);
  const sorted = [...allGrams].sort();
  const vocab = new Map<string, number>();
  sorted.forEach((g, i) => vocab.set(g, i));
  return vocab;
}

function dot(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

class FastTextModel {
  dim: number;
  minN: number;
  maxN: number;
  wordList: string[];
  wordIndex: Map<string, number>;
  ngramVocab: Map<string, number>;
  vGram: number[][];
  vOut: number[][];
  private rng: Rng;

  constructor(corpus: string[][], dim = 8, minN = 3, maxN = 4, seed = 1) {
    this.rng = new Rng(seed);
    this.dim = dim;
    this.minN = minN;
    this.maxN = maxN;
    const words = new Set(corpus.flat());
    this.wordList = [...words].sort();
    this.wordIndex = new Map(this.wordList.map((w, i) => [w, i]));
    this.ngramVocab = buildNgramVocab(words, minN, maxN);
    const nGrams = this.ngramVocab.size;
    this.vGram = Array.from({ length: nGrams }, () => Array.from({ length: dim }, () => this.rng.uniform(-0.5, 0.5) / dim));
    this.vOut = Array.from({ length: this.wordList.length }, () => Array.from({ length: dim }, () => this.rng.uniform(-0.5, 0.5) / dim));
  }

  wordVector(word: string): number[] {
    const grams = charNgrams(word, this.minN, this.maxN);
    const vec = new Array(this.dim).fill(0);
    for (const g of grams) {
      const gi = this.ngramVocab.get(g);
      if (gi !== undefined) {
        for (let k = 0; k < this.dim; k++) vec[k] += this.vGram[gi][k];
      }
    }
    return vec;
  }

  train(corpus: string[][], window = 2, epochs = 200, lr = 0.05, negatives = 3): void {
    const pairs: Array<[string, string]> = [];
    for (const sent of corpus) {
      for (let i = 0; i < sent.length; i++) {
        for (let j = Math.max(0, i - window); j < Math.min(sent.length, i + window + 1); j++) {
          if (j !== i) pairs.push([sent[i], sent[j]]);
        }
      }
    }

    for (let epoch = 0; epoch < epochs; epoch++) {
      this.rng.shuffle(pairs);
      for (const [center, context] of pairs) {
        const grams = charNgrams(center, this.minN, this.maxN)
          .map((g) => this.ngramVocab.get(g))
          .filter((gi): gi is number => gi !== undefined);
        const vc = new Array(this.dim).fill(0);
        for (const gi of grams) for (let k = 0; k < this.dim; k++) vc[k] += this.vGram[gi][k];

        const contextIdx = this.wordIndex.get(context)!;
        const vo = this.vOut[contextIdx];
        const grad = lr * (1 - sigmoid(dot(vc, vo)));
        const gradVec = vo.map((x) => grad * x);
        this.vOut[contextIdx] = vo.map((x, k) => x + grad * vc[k]);

        for (let neg = 0; neg < negatives; neg++) {
          const negIdx = this.rng.randrange(this.wordList.length);
          if (negIdx === contextIdx) continue;
          const vneg = this.vOut[negIdx];
          const negGrad = lr * (0 - sigmoid(dot(vc, vneg)));
          for (let k = 0; k < this.dim; k++) gradVec[k] += negGrad * vneg[k];
          this.vOut[negIdx] = vneg.map((x, k) => x + negGrad * vc[k]);
        }

        for (const gi of grams) {
          for (let k = 0; k < this.dim; k++) this.vGram[gi][k] += gradVec[k];
        }
      }
    }
  }
}

function cosine(a: number[], b: number[]): number {
  const d = dot(a, b);
  const na = Math.sqrt(dot(a, a));
  const nb = Math.sqrt(dot(b, b));
  return na && nb ? d / (na * nb) : 0;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <map>
#include <set>
#include <string>
#include <utility>
#include <vector>

// 固定シードの小さな自前乱数(線形合同法)。再現できるようにする
struct Rng {
    uint32_t state;
    explicit Rng(uint32_t seed = 1) : state(seed) {}
    double next() { state = state * 1664525u + 1013904223u; return state / 4294967296.0; }
    double uniform(double lo, double hi) { return lo + next() * (hi - lo); }
    int randrange(int n) { return static_cast<int>(next() * n); }
    template <typename T> void shuffle(std::vector<T>& a) {
        for (int i = static_cast<int>(a.size()) - 1; i > 0; i--) std::swap(a[i], a[randrange(i + 1)]);
    }
};

double sigmoid(double x) {
    if (x >= 0) return 1 / (1 + std::exp(-x));
    double z = std::exp(x);
    return z / (1 + z);
}

std::vector<std::string> char_ngrams(const std::string& word, int min_n = 3, int max_n = 4) {
    std::string padded = "<" + word + ">";
    std::set<std::string> grams{padded};  // 単語全体も1つのngramとして含める
    for (int n = min_n; n <= max_n; n++)
        for (size_t i = 0; i + n <= padded.size(); i++) grams.insert(padded.substr(i, n));
    return {grams.begin(), grams.end()};
}

std::map<std::string, int> build_ngram_vocab(const std::set<std::string>& words,
                                             int min_n = 3, int max_n = 4) {
    std::set<std::string> all;
    for (const auto& w : words) for (const auto& g : char_ngrams(w, min_n, max_n)) all.insert(g);
    std::map<std::string, int> vocab;
    int i = 0;
    for (const auto& g : all) vocab[g] = i++;
    return vocab;
}

static double dot(const std::vector<double>& a, const std::vector<double>& b) {
    double s = 0;
    for (size_t i = 0; i < a.size(); i++) s += a[i] * b[i];
    return s;
}

class FastTextModel {
public:
    int dim, min_n, max_n;
    std::vector<std::string> word_list;
    std::map<std::string, int> word_index, ngram_vocab;
    std::vector<std::vector<double>> v_gram, v_out;

    FastTextModel(const std::vector<std::vector<std::string>>& corpus, int dim_ = 8,
                  int min_n_ = 3, int max_n_ = 4, uint32_t seed = 1)
        : dim(dim_), min_n(min_n_), max_n(max_n_), rng_(seed) {
        std::set<std::string> words;
        for (const auto& sent : corpus) for (const auto& w : sent) words.insert(w);
        word_list.assign(words.begin(), words.end());
        for (size_t i = 0; i < word_list.size(); i++) word_index[word_list[i]] = i;
        ngram_vocab = build_ngram_vocab(words, min_n, max_n);
        auto init = [this](size_t rows) {
            std::vector<std::vector<double>> m(rows, std::vector<double>(dim));
            for (auto& row : m) for (auto& x : row) x = rng_.uniform(-0.5, 0.5) / dim;
            return m;
        };
        v_gram = init(ngram_vocab.size());
        v_out = init(word_list.size());
    }

    std::vector<double> word_vector(const std::string& word) const {
        std::vector<double> vec(dim, 0.0);
        for (const auto& g : char_ngrams(word, min_n, max_n)) {
            // 既知の部分文字列だけを合計する(未知語でも既知のngramは拾える)
            if (auto it = ngram_vocab.find(g); it != ngram_vocab.end())
                for (int k = 0; k < dim; k++) vec[k] += v_gram[it->second][k];
        }
        return vec;
    }

    void train(const std::vector<std::vector<std::string>>& corpus, int window = 2,
               int epochs = 200, double lr = 0.05, int negatives = 3) {
        std::vector<std::pair<std::string, std::string>> pairs;
        for (const auto& sent : corpus)
            for (size_t i = 0; i < sent.size(); i++)
                for (size_t j = i > static_cast<size_t>(window) ? i - window : 0;
                     j < std::min(sent.size(), i + window + 1); j++)
                    if (j != i) pairs.push_back({sent[i], sent[j]});
        for (int epoch = 0; epoch < epochs; epoch++) {
            rng_.shuffle(pairs);
            for (const auto& [center, context] : pairs) {
                std::vector<int> grams;
                for (const auto& g : char_ngrams(center, min_n, max_n))
                    if (auto it = ngram_vocab.find(g); it != ngram_vocab.end())
                        grams.push_back(it->second);
                std::vector<double> vc(dim, 0.0), grad_vec(dim);
                for (int gi : grams) for (int k = 0; k < dim; k++) vc[k] += v_gram[gi][k];
                int ctx = word_index[context];
                std::vector<double> vo = v_out[ctx];
                double grad = lr * (1 - sigmoid(dot(vc, vo)));
                for (int k = 0; k < dim; k++)
                    grad_vec[k] = grad * vo[k], v_out[ctx][k] = vo[k] + grad * vc[k];
                for (int neg = 0; neg < negatives; neg++) {
                    int neg_idx = rng_.randrange(static_cast<int>(word_list.size()));
                    if (neg_idx == ctx) continue;
                    std::vector<double> vneg = v_out[neg_idx];
                    double neg_grad = lr * (0 - sigmoid(dot(vc, vneg)));
                    for (int k = 0; k < dim; k++)
                        grad_vec[k] += neg_grad * vneg[k],
                        v_out[neg_idx][k] = vneg[k] + neg_grad * vc[k];
                }
                // 単語ベクトルへの勾配を、それを構成する各ngramベクトルへ分配する
                for (int gi : grams) for (int k = 0; k < dim; k++) v_gram[gi][k] += grad_vec[k];
            }
        }
    }

private:
    Rng rng_;
};

double cosine(const std::vector<double>& a, const std::vector<double>& b) {
    double na = std::sqrt(dot(a, a)), nb = std::sqrt(dot(b, b));
    return (na && nb) ? dot(a, b) / (na * nb) : 0.0;
}
```

```rust
use std::collections::{BTreeMap, BTreeSet, HashMap};

// 固定シードの小さな自前乱数(線形合同法)。再現できるようにする
struct Rng { state: u32 }

impl Rng {
    fn new(seed: u32) -> Self { Rng { state: seed } }
    fn next(&mut self) -> f64 {
        self.state = self.state.wrapping_mul(1664525).wrapping_add(1013904223);
        self.state as f64 / 4294967296.0
    }
    fn uniform(&mut self, lo: f64, hi: f64) -> f64 { lo + self.next() * (hi - lo) }
    fn randrange(&mut self, n: usize) -> usize { (self.next() * n as f64) as usize }
    fn shuffle<T>(&mut self, arr: &mut [T]) {
        for i in (1..arr.len()).rev() { let j = self.randrange(i + 1); arr.swap(i, j); }
    }
}

fn sigmoid(x: f64) -> f64 {
    if x >= 0.0 { 1.0 / (1.0 + (-x).exp()) } else { let z = x.exp(); z / (1.0 + z) }
}

fn char_ngrams(word: &str, min_n: usize, max_n: usize) -> Vec<String> {
    let padded: Vec<char> = format!("<{}>", word).chars().collect();
    // 単語全体も1つのngramとして含める
    let mut grams: BTreeSet<String> = BTreeSet::from([padded.iter().collect()]);
    for n in min_n..=max_n {
        if padded.len() >= n {
            for i in 0..=padded.len() - n { grams.insert(padded[i..i + n].iter().collect()); }
        }
    }
    grams.into_iter().collect()
}

fn build_ngram_vocab(words: &BTreeSet<String>, min_n: usize, max_n: usize)
    -> BTreeMap<String, usize> {
    let mut all = BTreeSet::new();
    for w in words { all.extend(char_ngrams(w, min_n, max_n)); }
    all.into_iter().enumerate().map(|(i, g)| (g, i)).collect()
}

fn dot(a: &[f64], b: &[f64]) -> f64 { a.iter().zip(b).map(|(x, y)| x * y).sum() }

struct FastTextModel {
    dim: usize, min_n: usize, max_n: usize,
    word_list: Vec<String>,
    word_index: HashMap<String, usize>,
    ngram_vocab: BTreeMap<String, usize>,
    v_gram: Vec<Vec<f64>>, v_out: Vec<Vec<f64>>,
    rng: Rng,
}

impl FastTextModel {
    fn new(corpus: &[Vec<String>], dim: usize, min_n: usize, max_n: usize, seed: u32) -> Self {
        let mut rng = Rng::new(seed);
        let words: BTreeSet<String> = corpus.iter().flatten().cloned().collect();
        let word_list: Vec<String> = words.iter().cloned().collect();
        let word_index = word_list.iter().enumerate().map(|(i, w)| (w.clone(), i)).collect();
        let ngram_vocab = build_ngram_vocab(&words, min_n, max_n);
        let init = |rows: usize, rng: &mut Rng| -> Vec<Vec<f64>> {
            (0..rows).map(|_| (0..dim).map(|_| rng.uniform(-0.5, 0.5) / dim as f64).collect()).collect()
        };
        let v_gram = init(ngram_vocab.len(), &mut rng);
        let v_out = init(word_list.len(), &mut rng);
        FastTextModel { dim, min_n, max_n, word_list, word_index, ngram_vocab, v_gram, v_out, rng }
    }

    fn word_vector(&self, word: &str) -> Vec<f64> {
        let mut vec = vec![0.0; self.dim];
        for g in char_ngrams(word, self.min_n, self.max_n) {
            // 既知の部分文字列だけを合計する(未知語でも既知のngramは拾える)
            if let Some(&gi) = self.ngram_vocab.get(&g) {
                for k in 0..self.dim { vec[k] += self.v_gram[gi][k]; }
            }
        }
        vec
    }

    fn train(&mut self, corpus: &[Vec<String>], window: usize, epochs: usize,
             lr: f64, negatives: usize) {
        let mut pairs: Vec<(String, String)> = Vec::new();
        for sent in corpus {
            for i in 0..sent.len() {
                for j in i.saturating_sub(window)..(i + window + 1).min(sent.len()) {
                    if j != i { pairs.push((sent[i].clone(), sent[j].clone())); }
                }
            }
        }
        for _ in 0..epochs {
            self.rng.shuffle(&mut pairs);
            for (center, context) in &pairs {
                let grams: Vec<usize> = char_ngrams(center, self.min_n, self.max_n)
                    .iter().filter_map(|g| self.ngram_vocab.get(g).copied()).collect();
                let mut vc = vec![0.0; self.dim];
                for &gi in &grams { for k in 0..self.dim { vc[k] += self.v_gram[gi][k]; } }
                let ctx = self.word_index[context];
                let vo = self.v_out[ctx].clone();
                let grad = lr * (1.0 - sigmoid(dot(&vc, &vo)));
                let mut grad_vec: Vec<f64> = vo.iter().map(|x| grad * x).collect();
                for k in 0..self.dim { self.v_out[ctx][k] = vo[k] + grad * vc[k]; }
                for _ in 0..negatives {
                    let neg_idx = self.rng.randrange(self.word_list.len());
                    if neg_idx == ctx { continue; }
                    let vneg = self.v_out[neg_idx].clone();
                    let neg_grad = lr * (0.0 - sigmoid(dot(&vc, &vneg)));
                    for k in 0..self.dim {
                        grad_vec[k] += neg_grad * vneg[k];
                        self.v_out[neg_idx][k] = vneg[k] + neg_grad * vc[k];
                    }
                }
                // 単語ベクトルへの勾配を、それを構成する各ngramベクトルへ分配する
                for &gi in &grams { for k in 0..self.dim { self.v_gram[gi][k] += grad_vec[k]; } }
            }
        }
    }
}

fn cosine(a: &[f64], b: &[f64]) -> f64 {
    let (na, nb) = (dot(a, a).sqrt(), dot(b, b).sqrt());
    if na != 0.0 && nb != 0.0 { dot(a, b) / (na * nb) } else { 0.0 }
}
```

```csharp
using System;
using System.Collections.Generic;

// 固定シードの小さな自前乱数(線形合同法)。再現できるようにする
class Rng
{
    private uint _state;
    public Rng(uint seed = 1) { _state = seed; }
    public double Next()
    {
        _state = unchecked(_state * 1664525u + 1013904223u);
        return _state / 4294967296.0;
    }
    public double Uniform(double lo, double hi) => lo + Next() * (hi - lo);
    public int Randrange(int n) => (int)(Next() * n);
    public void Shuffle<T>(List<T> arr)
    {
        for (int i = arr.Count - 1; i > 0; i--)
        { int j = Randrange(i + 1); (arr[i], arr[j]) = (arr[j], arr[i]); }
    }
}

static class FastText
{
    public static double Sigmoid(double x)
    {
        if (x >= 0) return 1 / (1 + Math.Exp(-x));
        double z = Math.Exp(x);
        return z / (1 + z);
    }

    public static List<string> CharNgrams(string word, int minN = 3, int maxN = 4)
    {
        string padded = $"<{word}>";
        var grams = new SortedSet<string> { padded }; // 単語全体も1つのngramとして含める
        for (int n = minN; n <= maxN; n++)
            for (int i = 0; i + n <= padded.Length; i++) grams.Add(padded.Substring(i, n));
        return new List<string>(grams);
    }

    public static Dictionary<string, int> BuildNgramVocab(
        HashSet<string> words, int minN = 3, int maxN = 4)
    {
        var all = new SortedSet<string>();
        foreach (var w in words) foreach (var g in CharNgrams(w, minN, maxN)) all.Add(g);
        var vocab = new Dictionary<string, int>();
        int i = 0;
        foreach (var g in all) vocab[g] = i++;
        return vocab;
    }

    public static double Dot(double[] a, double[] b)
    {
        double s = 0;
        for (int i = 0; i < a.Length; i++) s += a[i] * b[i];
        return s;
    }

    public static double Cosine(double[] a, double[] b)
    {
        double na = Math.Sqrt(Dot(a, a)), nb = Math.Sqrt(Dot(b, b));
        return na != 0 && nb != 0 ? Dot(a, b) / (na * nb) : 0.0;
    }
}

class FastTextModel
{
    public int Dim { get; } public int MinN { get; } public int MaxN { get; }
    public List<string> WordList { get; }
    public Dictionary<string, int> WordIndex { get; } = new();
    public Dictionary<string, int> NgramVocab { get; }
    public double[][] VGram { get; } public double[][] VOut { get; }
    private readonly Rng _rng;

    public FastTextModel(List<List<string>> corpus, int dim = 8, int minN = 3,
        int maxN = 4, uint seed = 1)
    {
        _rng = new Rng(seed);
        Dim = dim; MinN = minN; MaxN = maxN;
        var words = new HashSet<string>();
        foreach (var sent in corpus) foreach (var w in sent) words.Add(w);
        WordList = new List<string>(new SortedSet<string>(words));
        for (int i = 0; i < WordList.Count; i++) WordIndex[WordList[i]] = i;
        NgramVocab = FastText.BuildNgramVocab(words, minN, maxN);
        double[][] Init(int rows)
        {
            var m = new double[rows][];
            for (int r = 0; r < rows; r++)
            { m[r] = new double[dim]; for (int k = 0; k < dim; k++) m[r][k] = _rng.Uniform(-0.5, 0.5) / dim; }
            return m;
        }
        VGram = Init(NgramVocab.Count);
        VOut = Init(WordList.Count);
    }

    public double[] WordVector(string word)
    {
        var vec = new double[Dim];
        foreach (var g in FastText.CharNgrams(word, MinN, MaxN))
            // 既知の部分文字列だけを合計する(未知語でも既知のngramは拾える)
            if (NgramVocab.TryGetValue(g, out int gi))
                for (int k = 0; k < Dim; k++) vec[k] += VGram[gi][k];
        return vec;
    }

    public void Train(List<List<string>> corpus, int window = 2, int epochs = 200,
        double lr = 0.05, int negatives = 3)
    {
        var pairs = new List<(string, string)>();
        foreach (var sent in corpus)
            for (int i = 0; i < sent.Count; i++)
                for (int j = Math.Max(0, i - window); j < Math.Min(sent.Count, i + window + 1); j++)
                    if (j != i) pairs.Add((sent[i], sent[j]));
        for (int epoch = 0; epoch < epochs; epoch++)
        {
            _rng.Shuffle(pairs);
            foreach (var (center, context) in pairs)
            {
                var grams = new List<int>();
                foreach (var g in FastText.CharNgrams(center, MinN, MaxN))
                    if (NgramVocab.TryGetValue(g, out int gi)) grams.Add(gi);
                var vc = new double[Dim];
                foreach (int gi in grams)
                    for (int k = 0; k < Dim; k++) vc[k] += VGram[gi][k];
                int ctx = WordIndex[context];
                double[] vo = (double[])VOut[ctx].Clone();
                double grad = lr * (1 - FastText.Sigmoid(FastText.Dot(vc, vo)));
                var gradVec = new double[Dim];
                for (int k = 0; k < Dim; k++)
                { gradVec[k] = grad * vo[k]; VOut[ctx][k] = vo[k] + grad * vc[k]; }
                for (int neg = 0; neg < negatives; neg++)
                {
                    int negIdx = _rng.Randrange(WordList.Count);
                    if (negIdx == ctx) continue;
                    double[] vneg = (double[])VOut[negIdx].Clone();
                    double negGrad = lr * (0 - FastText.Sigmoid(FastText.Dot(vc, vneg)));
                    for (int k = 0; k < Dim; k++)
                    { gradVec[k] += negGrad * vneg[k]; VOut[negIdx][k] = vneg[k] + negGrad * vc[k]; }
                }
                // 単語ベクトルへの勾配を、それを構成する各ngramベクトルへ分配する
                foreach (int gi in grams)
                    for (int k = 0; k < Dim; k++) VGram[gi][k] += gradVec[k];
            }
        }
    }
}
```
