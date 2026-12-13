---
name: Word2Vec(CBOW, Continuous Bag-of-Words)
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: O(コーパスサイズ × 窓幅 × 埋め込み次元)(訓練)
summary: 周囲の文脈語の集合から中心の単語を予測するタスクを解くことで単語ベクトルを学習する、[Word2Vec(Skip-gram)](/algorithms/word2vec-skip-gram)と対をなすもう一方の学習方式。
---

## 概要

2013年にミコロフらが発表したWord2Vecには、実は2つの学習方式がある。[Word2Vec(Skip-gram)](/algorithms/word2vec-skip-gram)が「中心の単語から周囲の文脈語を予測する」のに対し、CBOW(Continuous Bag-of-Words)はその予測方向を逆にし、「周囲の文脈語の集合から中心の単語を予測する」ことでベクトルを学習する。窓内の複数の文脈語ベクトルを平均(または合計)してから1つの中心語を予測するという構造上、CBOWは複数のサンプルの情報を1回の予測にまとめて使うため学習が滑らかで高速になりやすい一方、Skip-gramは1つの中心語から複数の文脈語それぞれを個別の予測タスクとして扱うため、頻度の低いまれな単語の表現をより丁寧に学習できる傾向がある。同じ分布仮説(「同じ文脈に現れる単語は似た意味を持つ」)に基づきながら、予測方向という一点の違いがモデルの得意分野を分けている好例である。

## 仕組み

1. 各単語に、入力側ベクトル`v`(文脈語として使うとき)と出力側ベクトル`v'`(予測対象の中心語として使うとき)という2つの実数ベクトルを割り当てる(初期値はランダム)
2. コーパスを窓幅(例えば前後2単語)でスライドさせながら、中心語`wt`とその窓内の文脈語集合`{wt-2, wt-1, wt+1, wt+2}`の組を訓練サンプルとして集める
3. 窓内の各文脈語の入力側ベクトルを平均し、1つの「文脈ベクトル」`h`を作る——これがSkip-gramと最も異なる点で、Skip-gramは文脈語1つずつを別々のサンプルとして扱うのに対し、CBOWは窓全体を1つのベクトルにまとめてから予測する
4. `P(wt|context) = softmax(v'wt · h)`(文脈ベクトルと中心語の出力側ベクトルの内積が大きいほど、その単語が中心語として出現しやすいと予測する)という確率をモデル化し、実際に観測された中心語の確率が高くなるよう[勾配降下法](/algorithms/gradient-descent)でベクトルを更新する
5. 逆伝播の際、文脈ベクトルへの勾配は窓内の各文脈語ベクトルに均等に分配される(平均を取った操作の逆伝播)。Skip-gramと同様、語彙全体に対するsoftmaxの正規化コストを避けるため、実用の実装では負例サンプリング(実際には中心語ではなかった単語をランダムに少数選び、それらの確率は低くなるよう学習する)で近似する

## 特性・トレードオフ

- **計算量**: Skip-gramと同様、負例サンプリングを使えば1サンプルあたりの計算コストは語彙サイズに依存しない定数個の負例で済む。ただしCBOWは窓内の複数の文脈語を1回の予測にまとめるため、同じコーパスに対する訓練サンプル数(=更新回数)がSkip-gramより少なく、その分1エポックあたりの訓練は高速になりやすい
- **頻出語に強く低頻度語にやや弱い**: 複数の文脈語ベクトルを平均してから予測するため、個々のまれな単語が持つ固有のシグナルは平均化によって薄まりやすい。逆に頻出語については大量の文脈から繰り返し学習されるため安定した表現が得やすく、CBOWは「小〜中規模のコーパスで頻出語を中心に高速に学習したい」場面に向く
- **Skip-gramとの使い分け**: [Word2Vec(Skip-gram)](/algorithms/word2vec-skip-gram)は1つの中心語から複数の文脈語をそれぞれ個別に予測するため訓練サンプル数が多く、低頻度語の表現も相対的に丁寧に学習される——ミコロフら自身も原論文で「大規模コーパスではSkip-gramが、低頻度語の質を重視する場合はSkip-gramが有利、CBOWは高速で頻出語に強い」という傾向を報告している
- **使いどころ**: 計算資源やデータ量が限られる中での高速な分散表現の事前学習、頻出語の意味的な近さが重要なタスク(トピック分類など)。fastText等の後続手法もCBOW/Skip-gramの両方の学習方式を選択できる設計を踏襲している

## 実装例

`cat`と`dog`は「the ... sat/ran on/in the ...」という同じ文脈パターンを共有し、`banana`は全く異なる文脈にしか現れない小さなコーパスを用意する。負例サンプリング付きCBOWで数百エポック学習した後、`cat`と`dog`のベクトルのコサイン類似度が`cat`と`banana`のそれより高くなることを検証する。

```python
import math
import random


def sigmoid(x):
    if x >= 0:
        z = math.exp(-x)
        return 1 / (1 + z)
    z = math.exp(x)
    return z / (1 + z)


def build_vocab(corpus):
    words = sorted({w for sent in corpus for w in sent})
    return {w: i for i, w in enumerate(words)}


def build_cbow_samples(corpus, vocab, window=2):
    samples = []
    for sent in corpus:
        idxs = [vocab[w] for w in sent]
        for i, center in enumerate(idxs):
            context = [idxs[j] for j in range(max(0, i - window), min(len(idxs), i + window + 1)) if j != i]
            if context:
                samples.append((context, center))
    return samples


def train_cbow(corpus, dim=8, epochs=200, lr=0.05, negatives=3, seed=1):
    rng = random.Random(seed)
    vocab = build_vocab(corpus)
    n = len(vocab)
    samples = build_cbow_samples(corpus, vocab)

    v_in = [[rng.uniform(-0.5, 0.5) / dim for _ in range(dim)] for _ in range(n)]
    v_out = [[rng.uniform(-0.5, 0.5) / dim for _ in range(dim)] for _ in range(n)]

    def dot(a, b):
        return sum(x * y for x, y in zip(a, b))

    def average(idxs):
        h = [0.0] * dim
        for idx in idxs:
            for k in range(dim):
                h[k] += v_in[idx][k]
        return [x / len(idxs) for x in h]

    for _ in range(epochs):
        rng.shuffle(samples)
        for context, center in samples:
            h = average(context)  # 窓内の文脈語ベクトルを平均した「文脈ベクトル」
            vo = v_out[center]

            grad_h = [0.0] * dim
            grad = lr * (1 - sigmoid(dot(h, vo)))  # 正例: 中心語の予測確率を1に近づける
            for k in range(dim):
                grad_h[k] += grad * vo[k]
            new_vo = [vo[k] + grad * h[k] for k in range(dim)]
            v_out[center] = new_vo

            for _ in range(negatives):  # 負例: ランダムな単語が中心語である確率を0に近づける
                neg = rng.randrange(n)
                if neg == center:
                    continue
                vneg = v_out[neg]
                neg_grad = lr * (0 - sigmoid(dot(h, vneg)))
                for k in range(dim):
                    grad_h[k] += neg_grad * vneg[k]
                v_out[neg] = [vneg[k] + neg_grad * h[k] for k in range(dim)]

            # 文脈ベクトルへの勾配を窓内の各文脈語ベクトルへ均等に分配(平均の逆伝播)
            for idx in context:
                for k in range(dim):
                    v_in[idx][k] += grad_h[k] / len(context)

    return v_in, vocab


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na, nb = math.sqrt(sum(x * x for x in a)), math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0


# 検証: catとdogは同じ文脈を共有するため、無関係なbananaより類似度が高くなるはず
corpus = [
    ["the", "cat", "sat", "on", "the", "mat"],
    ["the", "dog", "sat", "on", "the", "rug"],
    ["the", "cat", "ran", "in", "the", "yard"],
    ["the", "dog", "ran", "in", "the", "park"],
    ["a", "banana", "is", "yellow", "fruit"],
    ["a", "banana", "tastes", "sweet", "today"],
]
v_in, vocab = train_cbow(corpus, seed=7)
assert cosine(v_in[vocab["cat"]], v_in[vocab["dog"]]) > cosine(v_in[vocab["cat"]], v_in[vocab["banana"]])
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

function buildVocab(corpus: string[][]): Map<string, number> {
  const words = [...new Set(corpus.flat())].sort();
  const vocab = new Map<string, number>();
  words.forEach((w, i) => vocab.set(w, i));
  return vocab;
}

function buildCbowSamples(
  corpus: string[][],
  vocab: Map<string, number>,
  window = 2,
): Array<[number[], number]> {
  const samples: Array<[number[], number]> = [];
  for (const sent of corpus) {
    const idxs = sent.map((w) => vocab.get(w)!);
    for (let i = 0; i < idxs.length; i++) {
      const context: number[] = [];
      for (
        let j = Math.max(0, i - window);
        j < Math.min(idxs.length, i + window + 1);
        j++
      ) {
        if (j !== i) context.push(idxs[j]);
      }
      if (context.length > 0) samples.push([context, idxs[i]]);
    }
  }
  return samples;
}

function dot(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

function trainCbow(
  corpus: string[][],
  dim = 8,
  epochs = 200,
  lr = 0.05,
  negatives = 3,
  seed = 1,
) {
  const rng = new Rng(seed);
  const vocab = buildVocab(corpus);
  const n = vocab.size;
  const samples = buildCbowSamples(corpus, vocab);

  const vIn: number[][] = Array.from({ length: n }, () =>
    Array.from({ length: dim }, () => rng.uniform(-0.5, 0.5) / dim),
  );
  const vOut: number[][] = Array.from({ length: n }, () =>
    Array.from({ length: dim }, () => rng.uniform(-0.5, 0.5) / dim),
  );

  const average = (idxs: number[]): number[] => {
    const h = new Array(dim).fill(0);
    for (const idx of idxs) for (let k = 0; k < dim; k++) h[k] += vIn[idx][k];
    return h.map((x) => x / idxs.length);
  };

  for (let epoch = 0; epoch < epochs; epoch++) {
    rng.shuffle(samples);
    for (const [context, center] of samples) {
      const h = average(context);
      const vo = vOut[center];

      const gradH = new Array(dim).fill(0);
      const grad = lr * (1 - sigmoid(dot(h, vo)));
      for (let k = 0; k < dim; k++) gradH[k] += grad * vo[k];
      vOut[center] = vo.map((x, k) => x + grad * h[k]);

      for (let neg = 0; neg < negatives; neg++) {
        const negIdx = rng.randrange(n);
        if (negIdx === center) continue;
        const vneg = vOut[negIdx];
        const negGrad = lr * (0 - sigmoid(dot(h, vneg)));
        for (let k = 0; k < dim; k++) gradH[k] += negGrad * vneg[k];
        vOut[negIdx] = vneg.map((x, k) => x + negGrad * h[k]);
      }

      for (const idx of context) {
        for (let k = 0; k < dim; k++) vIn[idx][k] += gradH[k] / context.length;
      }
    }
  }

  return { vIn, vocab };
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
// 固定シードの小さな乱数(線形合同法)。再現できるようにする
struct Rng {
    uint32_t state;
    explicit Rng(uint32_t seed) : state(seed) {}
    uint32_t nextU32() {
        state = state * 1664525u + 1013904223u;
        return state;
    }
    double next() { return nextU32() / 4294967296.0; }
    double uniform(double lo, double hi) { return lo + next() * (hi - lo); }
    int randrange(int n) { return static_cast<int>(next() * n); }
    template <typename T>
    void shuffle(std::vector<T>& arr) {
        for (int i = static_cast<int>(arr.size()) - 1; i > 0; i--) {
            std::swap(arr[i], arr[randrange(i + 1)]);
        }
    }
};
double sigmoid(double x) {
    if (x >= 0) {
        double z = std::exp(-x);
        return 1 / (1 + z);
    }
    double z = std::exp(x);
    return z / (1 + z);
}
std::map<std::string, int> buildVocab(const std::vector<std::vector<std::string>>& corpus) {
    std::set<std::string> words;
    for (const auto& sent : corpus)
        for (const auto& w : sent) words.insert(w);
    std::map<std::string, int> vocab;
    int i = 0;
    for (const auto& w : words) vocab[w] = i++;
    return vocab;
}
std::vector<std::pair<std::vector<int>, int>> buildCbowSamples(
    const std::vector<std::vector<std::string>>& corpus,
    const std::map<std::string, int>& vocab, int window = 2) {
    std::vector<std::pair<std::vector<int>, int>> samples;
    for (const auto& sent : corpus) {
        std::vector<int> idxs;
        for (const auto& w : sent) idxs.push_back(vocab.at(w));
        for (int i = 0; i < static_cast<int>(idxs.size()); i++) {
            std::vector<int> context;
            for (int j = std::max(0, i - window);
                 j < std::min(static_cast<int>(idxs.size()), i + window + 1); j++) {
                if (j != i) context.push_back(idxs[j]);
            }
            if (!context.empty()) samples.push_back({context, idxs[i]});
        }
    }
    return samples;
}

static double dot(const std::vector<double>& a, const std::vector<double>& b) {
    double s = 0;
    for (size_t i = 0; i < a.size(); i++) s += a[i] * b[i];
    return s;
}

std::pair<std::vector<std::vector<double>>, std::map<std::string, int>> trainCbow(
    const std::vector<std::vector<std::string>>& corpus, int dim = 8, int epochs = 200,
    double lr = 0.05, int negatives = 3, uint32_t seed = 1) {
    Rng rng(seed);
    auto vocab = buildVocab(corpus);
    int n = static_cast<int>(vocab.size());
    auto samples = buildCbowSamples(corpus, vocab);
    std::vector<std::vector<double>> vIn(n, std::vector<double>(dim));
    std::vector<std::vector<double>> vOut(n, std::vector<double>(dim));
    for (auto& row : vIn) for (auto& v : row) v = rng.uniform(-0.5, 0.5) / dim;
    for (auto& row : vOut) for (auto& v : row) v = rng.uniform(-0.5, 0.5) / dim;

    for (int epoch = 0; epoch < epochs; epoch++) {
        rng.shuffle(samples);
        for (const auto& [context, center] : samples) {
            // 窓内の文脈語ベクトルを平均した「文脈ベクトル」
            std::vector<double> h(dim, 0.0);
            for (int idx : context)
                for (int k = 0; k < dim; k++) h[k] += vIn[idx][k];
            for (auto& v : h) v /= static_cast<double>(context.size());

            std::vector<double> vo = vOut[center];
            std::vector<double> gradH(dim, 0.0);
            double grad = lr * (1 - sigmoid(dot(h, vo)));  // 正例: 予測確率を1に近づける
            for (int k = 0; k < dim; k++) gradH[k] += grad * vo[k];
            for (int k = 0; k < dim; k++) vOut[center][k] = vo[k] + grad * h[k];

            for (int t = 0; t < negatives; t++) {  // 負例: 予測確率を0に近づける
                int neg = rng.randrange(n);
                if (neg == center) continue;
                std::vector<double> vneg = vOut[neg];
                double negGrad = lr * (0 - sigmoid(dot(h, vneg)));
                for (int k = 0; k < dim; k++) gradH[k] += negGrad * vneg[k];
                for (int k = 0; k < dim; k++) vOut[neg][k] = vneg[k] + negGrad * h[k];
            }
            // 文脈ベクトルへの勾配を各文脈語へ均等に分配(平均の逆伝播)
            for (int idx : context)
                for (int k = 0; k < dim; k++)
                    vIn[idx][k] += gradH[k] / static_cast<double>(context.size());
        }
    }
    return {vIn, vocab};
}

double cosine(const std::vector<double>& a, const std::vector<double>& b) {
    double na = std::sqrt(dot(a, a)), nb = std::sqrt(dot(b, b));
    return (na && nb) ? dot(a, b) / (na * nb) : 0.0;
}
```

```rust
use std::collections::{BTreeMap, BTreeSet};

// 固定シードの小さな乱数(線形合同法)。再現できるようにする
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

fn build_vocab(corpus: &[Vec<String>]) -> BTreeMap<String, usize> {
    let words: BTreeSet<&String> = corpus.iter().flatten().collect();
    words.into_iter().enumerate().map(|(i, w)| (w.clone(), i)).collect()
}

fn build_cbow_samples(
    corpus: &[Vec<String>],
    vocab: &BTreeMap<String, usize>,
    window: usize,
) -> Vec<(Vec<usize>, usize)> {
    let mut samples = Vec::new();
    for sent in corpus {
        let idxs: Vec<usize> = sent.iter().map(|w| vocab[w]).collect();
        for i in 0..idxs.len() {
            let lo = i.saturating_sub(window);
            let hi = (i + window + 1).min(idxs.len());
            let context: Vec<usize> = (lo..hi).filter(|&j| j != i).map(|j| idxs[j]).collect();
            if !context.is_empty() {
                samples.push((context, idxs[i]));
            }
        }
    }
    samples
}

fn dot(a: &[f64], b: &[f64]) -> f64 {
    a.iter().zip(b).map(|(x, y)| x * y).sum()
}

fn train_cbow(
    corpus: &[Vec<String>],
    dim: usize,
    epochs: usize,
    lr: f64,
    negatives: usize,
    seed: u32,
) -> (Vec<Vec<f64>>, BTreeMap<String, usize>) {
    let mut rng = Rng::new(seed);
    let vocab = build_vocab(corpus);
    let n = vocab.len();
    let mut samples = build_cbow_samples(corpus, &vocab, 2);
    let mut v_in: Vec<Vec<f64>> = (0..n)
        .map(|_| (0..dim).map(|_| rng.uniform(-0.5, 0.5) / dim as f64).collect())
        .collect();
    let mut v_out: Vec<Vec<f64>> = (0..n)
        .map(|_| (0..dim).map(|_| rng.uniform(-0.5, 0.5) / dim as f64).collect())
        .collect();

    for _ in 0..epochs {
        rng.shuffle(&mut samples);
        for (context, center) in &samples {
            let center = *center;
            // 窓内の文脈語ベクトルを平均した「文脈ベクトル」
            let mut h = vec![0.0; dim];
            for &idx in context {
                for k in 0..dim {
                    h[k] += v_in[idx][k];
                }
            }
            for v in &mut h {
                *v /= context.len() as f64;
            }

            let vo = v_out[center].clone();
            let mut grad_h = vec![0.0; dim];
            let grad = lr * (1.0 - sigmoid(dot(&h, &vo))); // 正例: 予測確率を1に近づける
            for k in 0..dim {
                grad_h[k] += grad * vo[k];
                v_out[center][k] = vo[k] + grad * h[k];
            }

            for _ in 0..negatives {
                // 負例: ランダムな単語が中心語である確率を0に近づける
                let neg = rng.randrange(n);
                if neg == center {
                    continue;
                }
                let vneg = v_out[neg].clone();
                let neg_grad = lr * (0.0 - sigmoid(dot(&h, &vneg)));
                for k in 0..dim {
                    grad_h[k] += neg_grad * vneg[k];
                    v_out[neg][k] = vneg[k] + neg_grad * h[k];
                }
            }
            // 文脈ベクトルへの勾配を各文脈語へ均等に分配(平均の逆伝播)
            for &idx in context {
                for k in 0..dim { v_in[idx][k] += grad_h[k] / context.len() as f64; }
            }
        }
    }
    (v_in, vocab)
}

fn cosine(a: &[f64], b: &[f64]) -> f64 {
    let (na, nb) = (dot(a, a).sqrt(), dot(b, b).sqrt());
    if na != 0.0 && nb != 0.0 { dot(a, b) / (na * nb) } else { 0.0 }
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;
// 固定シードの小さな乱数(線形合同法)。再現できるようにする
class Rng
{
    private uint _state;
    public Rng(uint seed) { _state = seed; }
    public double Next()
    {
        _state = _state * 1664525u + 1013904223u;
        return _state / 4294967296.0;
    }
    public double Uniform(double lo, double hi) => lo + Next() * (hi - lo);
    public int Randrange(int n) => (int)(Next() * n);
    public void Shuffle<T>(List<T> arr)
    {
        for (int i = arr.Count - 1; i > 0; i--)
        {
            int j = Randrange(i + 1);
            (arr[i], arr[j]) = (arr[j], arr[i]);
        }
    }
}
static class Cbow
{
    public static double Sigmoid(double x) =>
        x >= 0 ? 1 / (1 + Math.Exp(-x)) : Math.Exp(x) / (1 + Math.Exp(x));
    public static Dictionary<string, int> BuildVocab(string[][] corpus)
    {
        var words = corpus.SelectMany(s => s).Distinct().OrderBy(w => w, StringComparer.Ordinal).ToList();
        var vocab = new Dictionary<string, int>();
        for (int i = 0; i < words.Count; i++) vocab[words[i]] = i;
        return vocab;
    }
    public static List<(List<int> Context, int Center)> BuildCbowSamples(
        string[][] corpus, Dictionary<string, int> vocab, int window = 2)
    {
        var samples = new List<(List<int>, int)>();
        foreach (var sent in corpus)
        {
            var idxs = sent.Select(w => vocab[w]).ToList();
            for (int i = 0; i < idxs.Count; i++)
            {
                var context = new List<int>();
                for (int j = Math.Max(0, i - window); j < Math.Min(idxs.Count, i + window + 1); j++)
                    if (j != i) context.Add(idxs[j]);
                if (context.Count > 0) samples.Add((context, idxs[i]));
            }
        }
        return samples;
    }

    private static double Dot(double[] a, double[] b) =>
        a.Zip(b, (x, y) => x * y).Sum();

    public static (double[][] VIn, Dictionary<string, int> Vocab) TrainCbow(
        string[][] corpus, int dim = 8, int epochs = 200, double lr = 0.05,
        int negatives = 3, uint seed = 1)
    {
        var rng = new Rng(seed);
        var vocab = BuildVocab(corpus);
        int n = vocab.Count;
        var samples = BuildCbowSamples(corpus, vocab);
        double[][] Init() => Enumerable.Range(0, n)
            .Select(_ => Enumerable.Range(0, dim)
                .Select(_ => rng.Uniform(-0.5, 0.5) / dim).ToArray()).ToArray();
        var vIn = Init();
        var vOut = Init();

        for (int epoch = 0; epoch < epochs; epoch++)
        {
            rng.Shuffle(samples);
            foreach (var (context, center) in samples)
            {
                // 窓内の文脈語ベクトルを平均した「文脈ベクトル」
                var h = new double[dim];
                foreach (int idx in context)
                    for (int k = 0; k < dim; k++) h[k] += vIn[idx][k];
                for (int k = 0; k < dim; k++) h[k] /= context.Count;

                var vo = (double[])vOut[center].Clone();
                var gradH = new double[dim];
                double grad = lr * (1 - Sigmoid(Dot(h, vo))); // 正例: 予測確率を1に近づける
                for (int k = 0; k < dim; k++)
                {
                    gradH[k] += grad * vo[k];
                    vOut[center][k] = vo[k] + grad * h[k];
                }

                for (int t = 0; t < negatives; t++) // 負例: 予測確率を0に近づける
                {
                    int neg = rng.Randrange(n);
                    if (neg == center) continue;
                    var vneg = (double[])vOut[neg].Clone();
                    double negGrad = lr * (0 - Sigmoid(Dot(h, vneg)));
                    for (int k = 0; k < dim; k++)
                    {
                        gradH[k] += negGrad * vneg[k];
                        vOut[neg][k] = vneg[k] + negGrad * h[k];
                    }
                }
                // 文脈ベクトルへの勾配を各文脈語へ均等に分配(平均の逆伝播)
                foreach (int idx in context)
                    for (int k = 0; k < dim; k++)
                        vIn[idx][k] += gradH[k] / context.Count;
            }
        }
        return (vIn, vocab);
    }

    public static double Cosine(double[] a, double[] b)
    {
        double na = Math.Sqrt(Dot(a, a)), nb = Math.Sqrt(Dot(b, b));
        return na != 0 && nb != 0 ? Dot(a, b) / (na * nb) : 0.0;
    }
}
```
