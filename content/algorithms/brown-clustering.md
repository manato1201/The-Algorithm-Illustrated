---
name: Brownクラスタリング
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: O(V³)(素朴な実装、Vは語彙サイズ)、実用実装ではO(V × C²)程度(Cはクラス数の上限)
summary: 隣接する単語の出現確率(バイグラムの尤度)を最大化するように単語を階層的に貪欲マージしていく、ニューラル分散表現以前の古典的な単語クラスタリング手法。
---

## 概要

[Word2Vec(Skip-gram)](/algorithms/word2vec-skip-gram)や[GloVe](/algorithms/glove-word-embeddings)のようなニューラル分散表現が登場する以前、単語間の意味的な近さを扱う代表的な手法の1つがBrownクラスタリングだった。1992年にIBMのピーター・ブラウンらによって提案されたこの手法は、単語を連続的なベクトル空間に埋め込むのではなく、単語を離散的な「クラス」に分類し、さらにそのクラス群を二分木状に階層的に組織化する。基本的な発想は、コーパス全体の隣接単語ペアの出現確率(バイグラム言語モデルの尤度)を最も高く保てるように、似た文脈で使われる単語同士を同じクラスにまとめていくというものである。学習結果は二分木の形を取るため、木の根に近い大まかな分岐ほど品詞のような大きな単語のカテゴリを、葉に近い細かい分岐ほど意味的に近い単語同士の細かい違いを表す、階層的な単語表現が得られる。

## 仕組み

1. 各単語を、最初はそれぞれ独立した1つのクラスとして扱う(語彙サイズ`V`個のクラスから開始)
2. コーパス全体の「隣接する単語のクラスペア」の出現確率に基づくバイグラム言語モデルの対数尤度を、クラス分割の良さを測る目的関数とする: 直感的には、あるクラスの単語の次に来やすい単語のクラスがはっきり決まっているほど(=予測しやすいほど)尤度が高くなる
3. 現在存在する全てのクラスペアについて、「その2クラスを1つに統合したときに、目的関数(対数尤度)がどれだけ下がるか」を計算し、下がり幅が最も小さい(=最も統合による損失が少ない)クラスペアを貪欲に1つマージする
4. マージのたびに1つのマージ操作が二分木の1つの分岐点として記録される。これをクラス数が目標の`k`個になるまで、または全単語が1つのクラスに統合されるまで繰り返す
5. 最終的に得られる二分木の構造は、各単語をルートから葉までの0/1のビット列(パス)として表現できる。ビット列の先頭何ビットかを共通して持つ単語同士は、木の高い位置で分岐した大まかなグループに属し、意味・統語的に近い傾向を持つ

## 特性・トレードオフ

- **計算量**: 素朴な実装では、各マージステップで全クラスペアの尤度変化を再計算する必要があり、語彙サイズ`V`に対して`O(V³)`程度の計算量になる。ブラウンらの原論文にある実用的な実装は、クラス数の上限`C`(例えば1000程度)を固定し、常に「上限`C`個の枠」の中でマージを行うウィンドウ方式を使うことで`O(V × C²)`程度まで計算量を抑えている
- **階層構造という独自の情報**: [Word2Vec](/algorithms/word2vec-skip-gram)や[GloVe](/algorithms/glove-word-embeddings)が単語を連続的なベクトル空間の1点として表現するのに対し、Brownクラスタリングは離散的な木構造として単語間の関係を表現する。この木構造上のビット列は、深層学習以前の統計的自然言語処理において、系列ラベリング(品詞タグ付けなど)の特徴量として直接利用しやすい形式だった
- **文脈に依存しない静的な割り当て**: 各単語は文脈によらず常に同じクラス(木上の同じ葉)に割り当てられる——同じ単語でも文脈によって異なる意味を持つ多義語を区別できない点は、[Word2Vec](/algorithms/word2vec-skip-gram)などの分散表現とも共通する古典的な手法の限界である
- **使いどころ**: 深層学習が普及する以前の統計的自然言語処理における素性(特徴量)エンジニアリング、[条件付き確率場(CRF)](/algorithms/conditional-random-field)などの系列ラベリングモデルに投入するクラスタベースの特徴量、低頻度語のスパース性を軽減するためのクラスタリング。現代では主にニューラル分散表現に取って代わられたが、その考え方は「単語の文脈からの予測可能性を最大化する」という分布仮説に基づく点で、後続のニューラル手法と本質的な思想を共有している

## 実装例

```python
import math
from collections import Counter
from itertools import combinations


def build_bigram_counts(corpus: list[list[str]]) -> tuple[Counter, Counter]:
    unigram = Counter()
    bigram = Counter()
    for sent in corpus:
        for w in sent:
            unigram[w] += 1
        for w1, w2 in zip(sent, sent[1:]):
            bigram[(w1, w2)] += 1
    return unigram, bigram


class BrownClusterer:
    def __init__(self, corpus: list[list[str]]):
        self.unigram, self.bigram = build_bigram_counts(corpus)
        self.total = sum(self.unigram.values())
        # 各単語を最初は独立したクラスとし、マージ履歴(二分木の分岐)を記録する
        self.classes: dict[str, set[str]] = {w: {w} for w in self.unigram}
        self.merge_history: list[tuple[str, str]] = []

    def _class_bigram_count(self, c1: set[str], c2: set[str]) -> int:
        return sum(self.bigram.get((w1, w2), 0) for w1 in c1 for w2 in c2)

    def _class_unigram_count(self, c: set[str]) -> int:
        return sum(self.unigram[w] for w in c)

    def _log_likelihood_loss(self, c1: set[str], c2: set[str]) -> float:
        """c1とc2をマージした場合の、隣接ペアの対数尤度の"損失"の近似値を返す(小さいほどマージの悪影響が小さい)"""
        merged = c1 | c2
        count_pair = self._class_bigram_count(merged, merged)
        count_total = self._class_unigram_count(merged)
        if count_pair == 0 or count_total == 0:
            return 0.0
        p = count_pair / max(count_total, 1)
        if p <= 0:
            return 0.0
        return -count_pair * math.log(p)  # マージ後クラス内で自己遷移しやすいほど損失(負の尤度)が小さい

    def merge_step(self) -> tuple[str, str] | None:
        if len(self.classes) < 2:
            return None
        names = list(self.classes.keys())
        best_pair = None
        best_loss = float("inf")
        for n1, n2 in combinations(names, 2):
            loss = self._log_likelihood_loss(self.classes[n1], self.classes[n2])
            if loss < best_loss:
                best_loss = loss
                best_pair = (n1, n2)
        if best_pair is None:
            return None
        n1, n2 = best_pair
        merged_name = f"({n1}+{n2})"
        self.classes[merged_name] = self.classes.pop(n1) | self.classes.pop(n2)
        self.merge_history.append((n1, n2))
        return best_pair

    def run(self, target_classes: int) -> None:
        while len(self.classes) > target_classes:
            if self.merge_step() is None:
                break
```

```typescript
function buildBigramCounts(corpus: string[][]): {
  unigram: Map<string, number>;
  bigram: Map<string, number>;
} {
  const unigram = new Map<string, number>();
  const bigram = new Map<string, number>();
  for (const sent of corpus) {
    for (const w of sent) unigram.set(w, (unigram.get(w) ?? 0) + 1);
    for (let i = 0; i < sent.length - 1; i++) {
      const key = `${sent[i]}|${sent[i + 1]}`;
      bigram.set(key, (bigram.get(key) ?? 0) + 1);
    }
  }
  return { unigram, bigram };
}

class BrownClusterer {
  unigram: Map<string, number>;
  bigram: Map<string, number>;
  classes: Map<string, Set<string>>;
  mergeHistory: Array<[string, string]> = [];

  constructor(corpus: string[][]) {
    const { unigram, bigram } = buildBigramCounts(corpus);
    this.unigram = unigram;
    this.bigram = bigram;
    // 各単語を最初は独立したクラスとし、マージ履歴(二分木の分岐)を記録する
    this.classes = new Map([...unigram.keys()].map((w) => [w, new Set([w])]));
  }

  private classBigramCount(c1: Set<string>, c2: Set<string>): number {
    let total = 0;
    for (const w1 of c1)
      for (const w2 of c2) total += this.bigram.get(`${w1}|${w2}`) ?? 0;
    return total;
  }

  private classUnigramCount(c: Set<string>): number {
    let total = 0;
    for (const w of c) total += this.unigram.get(w) ?? 0;
    return total;
  }

  private logLikelihoodLoss(c1: Set<string>, c2: Set<string>): number {
    // c1とc2をマージした場合の、隣接ペアの対数尤度の"損失"の近似値を返す(小さいほどマージの悪影響が小さい)
    const merged = new Set([...c1, ...c2]);
    const countPair = this.classBigramCount(merged, merged);
    const countTotal = this.classUnigramCount(merged);
    if (countPair === 0 || countTotal === 0) return 0;
    const p = countPair / Math.max(countTotal, 1);
    if (p <= 0) return 0;
    return -countPair * Math.log(p); // マージ後クラス内で自己遷移しやすいほど損失(負の尤度)が小さい
  }

  mergeStep(): [string, string] | null {
    const names = [...this.classes.keys()];
    if (names.length < 2) return null;
    let bestPair: [string, string] | null = null;
    let bestLoss = Infinity;
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        const loss = this.logLikelihoodLoss(
          this.classes.get(names[i])!,
          this.classes.get(names[j])!,
        );
        if (loss < bestLoss) {
          bestLoss = loss;
          bestPair = [names[i], names[j]];
        }
      }
    }
    if (bestPair === null) return null;
    const [n1, n2] = bestPair;
    const mergedName = `(${n1}+${n2})`;
    const mergedSet = new Set([
      ...this.classes.get(n1)!,
      ...this.classes.get(n2)!,
    ]);
    this.classes.delete(n1);
    this.classes.delete(n2);
    this.classes.set(mergedName, mergedSet);
    this.mergeHistory.push(bestPair);
    return bestPair;
  }

  run(targetClasses: number): void {
    while (this.classes.size > targetClasses) {
      if (this.mergeStep() === null) break;
    }
  }
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <limits>
#include <map>
#include <optional>
#include <set>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

using BigramKey = std::pair<std::string, std::string>;

std::pair<std::unordered_map<std::string, int>, std::map<BigramKey, int>>
build_bigram_counts(const std::vector<std::vector<std::string>>& corpus) {
    std::unordered_map<std::string, int> unigram;
    std::map<BigramKey, int> bigram;
    for (const auto& sent : corpus) {
        for (const auto& w : sent) unigram[w]++;
        for (size_t i = 0; i + 1 < sent.size(); i++) bigram[{sent[i], sent[i + 1]}]++;
    }
    return {unigram, bigram};
}

class BrownClusterer {
public:
    explicit BrownClusterer(const std::vector<std::vector<std::string>>& corpus) {
        auto counts = build_bigram_counts(corpus);
        unigram_ = counts.first;
        bigram_ = counts.second;
        // 各単語を最初は独立したクラスとし、出現順に並べる(同点時の順序を保つ)
        std::set<std::string> seen;
        for (const auto& sent : corpus)
            for (const auto& w : sent)
                if (seen.insert(w).second) classes_.push_back({w, {w}});
    }

    std::optional<std::pair<std::string, std::string>> merge_step() {
        if (classes_.size() < 2) return std::nullopt;
        size_t best_i = 0, best_j = 0;
        double best_loss = std::numeric_limits<double>::infinity();
        for (size_t i = 0; i < classes_.size(); i++)
            for (size_t j = i + 1; j < classes_.size(); j++) {
                double loss = log_likelihood_loss(classes_[i].second, classes_[j].second);
                if (loss < best_loss) {
                    best_loss = loss;
                    best_i = i;
                    best_j = j;
                }
            }
        auto pair = std::make_pair(classes_[best_i].first, classes_[best_j].first);
        std::set<std::string> merged = classes_[best_i].second;
        merged.insert(classes_[best_j].second.begin(), classes_[best_j].second.end());
        // マージ後のクラスは末尾に置く(Python版のdictと同じ順序)
        classes_.erase(classes_.begin() + best_j);
        classes_.erase(classes_.begin() + best_i);
        classes_.push_back({"(" + pair.first + "+" + pair.second + ")", merged});
        merge_history_.push_back(pair);
        return pair;
    }

    void run(int target_classes) {
        while (static_cast<int>(classes_.size()) > target_classes)
            if (!merge_step()) break;
    }

    const std::vector<std::pair<std::string, std::set<std::string>>>& classes() const {
        return classes_;
    }
    const std::vector<std::pair<std::string, std::string>>& merge_history() const {
        return merge_history_;
    }

private:
    int class_bigram_count(const std::set<std::string>& c1,
                           const std::set<std::string>& c2) const {
        int total = 0;
        for (const auto& w1 : c1)
            for (const auto& w2 : c2) {
                auto it = bigram_.find({w1, w2});
                if (it != bigram_.end()) total += it->second;
            }
        return total;
    }

    // c1とc2をマージした場合の対数尤度の"損失"の近似値(小さいほど悪影響が小さい)
    double log_likelihood_loss(const std::set<std::string>& c1,
                               const std::set<std::string>& c2) const {
        std::set<std::string> merged = c1;
        merged.insert(c2.begin(), c2.end());
        int count_pair = class_bigram_count(merged, merged);
        int count_total = 0;
        for (const auto& w : merged) count_total += unigram_.at(w);
        if (count_pair == 0 || count_total == 0) return 0.0;
        double p = static_cast<double>(count_pair) / std::max(count_total, 1);
        if (p <= 0) return 0.0;
        return -count_pair * std::log(p);
    }

    std::unordered_map<std::string, int> unigram_;
    std::map<BigramKey, int> bigram_;
    std::vector<std::pair<std::string, std::set<std::string>>> classes_;
    std::vector<std::pair<std::string, std::string>> merge_history_;
};
```

```rust
use std::collections::{BTreeSet, HashMap};

fn build_bigram_counts(
    corpus: &[Vec<String>],
) -> (HashMap<String, i64>, HashMap<(String, String), i64>) {
    let mut unigram = HashMap::new();
    let mut bigram = HashMap::new();
    for sent in corpus {
        for w in sent {
            *unigram.entry(w.clone()).or_insert(0) += 1;
        }
        for pair in sent.windows(2) {
            *bigram.entry((pair[0].clone(), pair[1].clone())).or_insert(0) += 1;
        }
    }
    (unigram, bigram)
}

struct BrownClusterer {
    unigram: HashMap<String, i64>,
    bigram: HashMap<(String, String), i64>,
    // クラスは出現順のVecで持ち、同点時のマージ順をPython版に合わせる
    classes: Vec<(String, BTreeSet<String>)>,
    merge_history: Vec<(String, String)>,
}

impl BrownClusterer {
    fn new(corpus: &[Vec<String>]) -> Self {
        let (unigram, bigram) = build_bigram_counts(corpus);
        // 各単語を最初は独立したクラスとし、出現順に並べる
        let mut classes: Vec<(String, BTreeSet<String>)> = Vec::new();
        for sent in corpus {
            for w in sent {
                if !classes.iter().any(|(name, _)| name == w) {
                    classes.push((w.clone(), BTreeSet::from([w.clone()])));
                }
            }
        }
        BrownClusterer { unigram, bigram, classes, merge_history: Vec::new() }
    }

    fn class_bigram_count(&self, c1: &BTreeSet<String>, c2: &BTreeSet<String>) -> i64 {
        c1.iter()
            .flat_map(|w1| c2.iter().map(move |w2| (w1.clone(), w2.clone())))
            .map(|key| self.bigram.get(&key).copied().unwrap_or(0))
            .sum()
    }

    // c1とc2をマージした場合の対数尤度の"損失"の近似値(小さいほど悪影響が小さい)
    fn log_likelihood_loss(&self, c1: &BTreeSet<String>, c2: &BTreeSet<String>) -> f64 {
        let merged: BTreeSet<String> = c1.union(c2).cloned().collect();
        let count_pair = self.class_bigram_count(&merged, &merged);
        let count_total: i64 = merged.iter().map(|w| self.unigram[w]).sum();
        if count_pair == 0 || count_total == 0 {
            return 0.0;
        }
        let p = count_pair as f64 / count_total.max(1) as f64;
        if p <= 0.0 {
            return 0.0;
        }
        -(count_pair as f64) * p.ln()
    }

    fn merge_step(&mut self) -> Option<(String, String)> {
        if self.classes.len() < 2 {
            return None;
        }
        let (mut best_i, mut best_j, mut best_loss) = (0, 0, f64::INFINITY);
        for i in 0..self.classes.len() {
            for j in i + 1..self.classes.len() {
                let loss = self.log_likelihood_loss(&self.classes[i].1, &self.classes[j].1);
                if loss < best_loss {
                    best_loss = loss;
                    best_i = i;
                    best_j = j;
                }
            }
        }
        let pair = (self.classes[best_i].0.clone(), self.classes[best_j].0.clone());
        let merged: BTreeSet<String> =
            self.classes[best_i].1.union(&self.classes[best_j].1).cloned().collect();
        // マージ後のクラスは末尾に置く(Python版のdictと同じ順序)
        self.classes.remove(best_j);
        self.classes.remove(best_i);
        self.classes.push((format!("({}+{})", pair.0, pair.1), merged));
        self.merge_history.push(pair.clone());
        Some(pair)
    }

    fn run(&mut self, target_classes: usize) {
        while self.classes.len() > target_classes {
            if self.merge_step().is_none() {
                break;
            }
        }
    }
}
```

```csharp
using System;
using System.Collections.Generic;

class BrownClusterer
{
    private readonly Dictionary<string, int> _unigram;
    private readonly Dictionary<(string, string), int> _bigram;
    // クラスは出現順のListで持ち、同点時のマージ順をPython版に合わせる
    public List<KeyValuePair<string, HashSet<string>>> Classes { get; } = new();
    public List<(string, string)> MergeHistory { get; } = new();

    public static (Dictionary<string, int> unigram, Dictionary<(string, string), int> bigram)
        BuildBigramCounts(List<List<string>> corpus)
    {
        var unigram = new Dictionary<string, int>();
        var bigram = new Dictionary<(string, string), int>();
        foreach (var sent in corpus)
        {
            foreach (var w in sent) unigram[w] = unigram.GetValueOrDefault(w) + 1;
            for (int i = 0; i + 1 < sent.Count; i++)
            {
                var key = (sent[i], sent[i + 1]);
                bigram[key] = bigram.GetValueOrDefault(key) + 1;
            }
        }
        return (unigram, bigram);
    }

    public BrownClusterer(List<List<string>> corpus)
    {
        (_unigram, _bigram) = BuildBigramCounts(corpus);
        // 各単語を最初は独立したクラスとし、出現順に並べる
        var seen = new HashSet<string>();
        foreach (var sent in corpus)
            foreach (var w in sent)
                if (seen.Add(w))
                    Classes.Add(new KeyValuePair<string, HashSet<string>>(w, new HashSet<string> { w }));
    }

    private int ClassBigramCount(HashSet<string> c1, HashSet<string> c2)
    {
        int total = 0;
        foreach (var w1 in c1)
            foreach (var w2 in c2)
                total += _bigram.GetValueOrDefault((w1, w2));
        return total;
    }

    // c1とc2をマージした場合の対数尤度の"損失"の近似値(小さいほど悪影響が小さい)
    private double LogLikelihoodLoss(HashSet<string> c1, HashSet<string> c2)
    {
        var merged = new HashSet<string>(c1);
        merged.UnionWith(c2);
        int countPair = ClassBigramCount(merged, merged);
        int countTotal = 0;
        foreach (var w in merged) countTotal += _unigram[w];
        if (countPair == 0 || countTotal == 0) return 0.0;
        double p = (double)countPair / Math.Max(countTotal, 1);
        if (p <= 0) return 0.0;
        return -countPair * Math.Log(p);
    }

    public (string, string)? MergeStep()
    {
        if (Classes.Count < 2) return null;
        int bestI = 0, bestJ = 0;
        double bestLoss = double.PositiveInfinity;
        for (int i = 0; i < Classes.Count; i++)
            for (int j = i + 1; j < Classes.Count; j++)
            {
                double loss = LogLikelihoodLoss(Classes[i].Value, Classes[j].Value);
                if (loss < bestLoss) { bestLoss = loss; bestI = i; bestJ = j; }
            }
        var pair = (Classes[bestI].Key, Classes[bestJ].Key);
        var merged = new HashSet<string>(Classes[bestI].Value);
        merged.UnionWith(Classes[bestJ].Value);
        // マージ後のクラスは末尾に置く(Python版のdictと同じ順序)
        Classes.RemoveAt(bestJ);
        Classes.RemoveAt(bestI);
        Classes.Add(new KeyValuePair<string, HashSet<string>>(
            $"({pair.Item1}+{pair.Item2})", merged));
        MergeHistory.Add(pair);
        return pair;
    }

    public void Run(int targetClasses)
    {
        while (Classes.Count > targetClasses)
            if (MergeStep() == null) break;
    }
}
```
