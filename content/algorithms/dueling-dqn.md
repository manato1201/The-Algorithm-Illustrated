---
name: Dueling DQN(価値・アドバンテージ分離アーキテクチャ)
category: 強化学習
subcategory: 価値ベース手法
complexity: O(1)(1ステップの順伝播・逆伝播あたり、ネットワーク構造以外はDQNと同一)
summary: ネットワークの出力層を状態価値V(s)とアドバンテージA(s,a)の2つのストリームに分離し、それらを合成してQ値を求めることで、行動によらず重要な状態の価値評価を効率的に学習できるようにしたネットワーク構造。
---

## 概要

[DQN](/algorithms/dqn-deep-q-network)は状態`s`と行動`a`の組を入力として、直接Q(s,a)を1本の出力層で予測する構造を取る。しかし多くの環境では、「その状態自体がどれだけ良いか」(状態価値`V(s)`)と「その状態でどの行動を選ぶかが結果にどれだけ影響するか」(行動間の優劣、アドバンテージ`A(s,a) = Q(s,a) - V(s)`)は本質的に別の情報である。例えば道路にたまたま障害物がない場面では、どのハンドル操作を選んでも大差はなく`V(s)`が支配的だが、障害物の直前では行動の選択が生死を分け`A(s,a)`の差が大きくなる。Dueling DQNは、2016年にワンらが提案したネットワークアーキテクチャで、**出力層を`V(s)`を予測するストリームと`A(s,a)`を予測するストリームの2つに分離**し、それらを合成してQ(s,a)を求める。学習アルゴリズム自体([DQN](/algorithms/dqn-deep-q-network)や[Double DQN](/algorithms/double-dqn)の経験再生・ターゲットネットワーク)は変えず、**ネットワークの出力層の構造だけを変える**という点で、他の改良と独立に組み合わせられるのが特徴である。

## 仕組み

1. 状態`s`を入力として、共通の特徴抽出層(畳み込み層など)を通した後、ネットワークを2つのストリームに分岐させる:
   - **価値ストリーム**: スカラー値`V(s;θ,β)`を1つ出力する(行動に依存しない、状態そのものの価値)
   - **アドバンテージストリーム**: 行動数分のベクトル`A(s,a;θ,α)`を出力する(各行動が状態の平均的な価値からどれだけ得か)
2. 2つのストリームの出力を**合成**してQ値を得る。単純に`Q(s,a) = V(s) + A(s,a)`とすると、`V`と`A`の分解が一意に定まらない(`V`に定数を足して`A`から同じ定数を引いても同じQになる)という**識別可能性(identifiability)の問題**が生じるため、実際にはアドバンテージの平均を引いて正規化する:
   `Q(s,a;θ,α,β) = V(s;θ,β) + [A(s,a;θ,α) - (1/|A|)・Σ_a' A(s,a';θ,α)]`
   (平均の代わりに最大値を引く`A(s,a) - max_a' A(s,a')`という定式化も提案されているが、平均を使う方が学習が安定しやすいとされる)
3. 合成されたQ(s,a)を使って、[DQN](/algorithms/dqn-deep-q-network)や[Double DQN](/algorithms/double-dqn)と全く同じ手順(ε-greedy行動選択、経験再生、ターゲットネットワークによるTD誤差の計算、勾配降下)で学習する。**アーキテクチャが変わるだけで学習アルゴリズムは変わらない**
4. 逆伝播の際、勾配は共通の特徴抽出層まで2つのストリームから合流して伝わるため、`V`と`A`は別々の出力でありながら共有された特徴表現を通じて互いに影響し合いながら学習される

## 特性・トレードオフ

- **行動に依存しない状態評価を効率的に学習できる**: 行動を変えても結果がほぼ変わらない状態(多くの行動が同程度に安全/危険な局面)では、通常のDQNは全ての行動それぞれについてQ値を個別に学習し直す必要があるが、Dueling DQNは`V(s)`を行動と無関係に1本のストリームで学習できるため、行動数が多い環境ほどこの効率化の恩恵が大きい
- **正規化(平均を引く操作)が学習の安定性を左右する**: 単純な加算`Q = V + A`は数学的に不良設定(ill-posed)であり、そのままでは`V`と`A`の値が任意にずれても同じQ値を再現できてしまい勾配が不安定になる。アドバンテージの平均(または最大値)を引く正規化によってこの不定性を解消し、`V`が実際に状態価値らしい値に、`A`が実際に相対的な優劣を表す値に収束するよう誘導する
- **他の改良と独立に併用できる**: Dueling DQNはネットワークの出力層の構造だけの変更であり、[Double DQN](/algorithms/double-dqn)のターゲット計算の工夫や優先度付き経験再生とは独立した軸の改良である。実際にAtariベンチマークでは「Dueling + Double DQN + 優先度付き経験再生」のように複数の改良を積み重ねて使うことが一般的である
- **使いどころ**: 行動の選択肢が多く、かつ状態によって「どの行動を選んでも大差ない局面」と「行動の選択が決定的に重要な局面」が混在するタスク(自動運転のようなゲーム・シミュレーション)、[DQN](/algorithms/dqn-deep-q-network)系のアルゴリズムの学習効率を、アルゴリズム自体を変えずにアーキテクチャの工夫だけで底上げしたい場合

## 実装例

```python
import random
from collections import deque

class ReplayBuffer:
    def __init__(self, capacity: int = 10000):
        self.buffer = deque(maxlen=capacity)

    def push(self, s, a, r, s_next, done) -> None:
        self.buffer.append((s, a, r, s_next, done))

    def sample(self, batch_size: int) -> list:
        return random.sample(self.buffer, batch_size)

    def __len__(self) -> int:
        return len(self.buffer)


class DuelingQNetwork:
    """状態価値Vとアドバンテージ列Aを別々の線形層で予測し、合成してQ値を出す説明用の最小実装。"""

    def __init__(self, n_features: int, n_actions: int):
        self.n_actions = n_actions
        self.value_weights = [0.0] * n_features          # V(s) 用の重み(スカラー出力)
        self.advantage_weights = [[0.0] * n_features for _ in range(n_actions)]  # A(s,a) 用の重み

    def q_values(self, features: list[float]) -> list[float]:
        v = sum(w * f for w, f in zip(self.value_weights, features))
        advantages = [sum(w * f for w, f in zip(row, features)) for row in self.advantage_weights]
        mean_advantage = sum(advantages) / self.n_actions
        # 正規化: アドバンテージの平均を引いてV/Aの不定性を解消する
        return [v + (a - mean_advantage) for a in advantages]

    def clone(self) -> "DuelingQNetwork":
        clone = DuelingQNetwork(len(self.value_weights), self.n_actions)
        clone.value_weights = self.value_weights[:]
        clone.advantage_weights = [row[:] for row in self.advantage_weights]
        return clone

    def gradient_step(self, features: list[float], action: int, td_error: float, lr: float) -> None:
        # 簡易化のため、V側とA側の両方に同じTD誤差を分配して更新する
        for i, f in enumerate(features):
            self.value_weights[i] += lr * td_error * f
            self.advantage_weights[action][i] += lr * td_error * f


class DuelingDQNAgent:
    def __init__(self, n_features: int, n_actions: int, gamma: float = 0.95,
                 epsilon: float = 0.1, lr: float = 0.01, target_sync_every: int = 200):
        self.online = DuelingQNetwork(n_features, n_actions)
        self.target = self.online.clone()
        self.buffer = ReplayBuffer()
        self.n_actions = n_actions
        self.gamma = gamma
        self.epsilon = epsilon
        self.lr = lr
        self.target_sync_every = target_sync_every
        self.steps = 0

    def choose_action(self, features: list[float]) -> int:
        if random.random() < self.epsilon:
            return random.randrange(self.n_actions)
        q = self.online.q_values(features)
        return max(range(self.n_actions), key=lambda a: q[a])

    def store(self, s, a, r, s_next, done) -> None:
        self.buffer.push(s, a, r, s_next, done)

    def train_step(self, batch_size: int = 32) -> None:
        if len(self.buffer) < batch_size:
            return
        batch = self.buffer.sample(batch_size)
        for s, a, r, s_next, done in batch:
            target_q_next = self.target.q_values(s_next)
            y = r if done else r + self.gamma * max(target_q_next)
            current_q = self.online.q_values(s)[a]
            td_error = y - current_q
            self.online.gradient_step(s, a, td_error, self.lr)

        self.steps += 1
        if self.steps % self.target_sync_every == 0:
            self.target = self.online.clone()
```

```typescript
class ReplayBuffer<T> {
  private buffer: T[] = [];
  constructor(private capacity: number = 10000) {}

  push(item: T): void {
    this.buffer.push(item);
    if (this.buffer.length > this.capacity) this.buffer.shift();
  }

  sample(batchSize: number, rand: () => number = Math.random): T[] {
    const result: T[] = [];
    for (let i = 0; i < batchSize; i++) {
      result.push(this.buffer[Math.floor(rand() * this.buffer.length)]);
    }
    return result;
  }

  get length(): number {
    return this.buffer.length;
  }
}

type Transition = {
  features: number[];
  action: number;
  reward: number;
  nextFeatures: number[];
  done: boolean;
};

class DuelingQNetwork {
  valueWeights: number[];
  advantageWeights: number[][];

  constructor(nFeatures: number, private nActions: number) {
    this.valueWeights = new Array(nFeatures).fill(0);
    this.advantageWeights = Array.from({ length: nActions }, () => new Array(nFeatures).fill(0));
  }

  qValues(features: number[]): number[] {
    const v = this.valueWeights.reduce((sum, w, i) => sum + w * features[i], 0);
    const advantages = this.advantageWeights.map((row) =>
      row.reduce((sum, w, i) => sum + w * features[i], 0),
    );
    const meanAdvantage = advantages.reduce((a, b) => a + b, 0) / this.nActions;
    // 正規化: アドバンテージの平均を引いてV/Aの不定性を解消する
    return advantages.map((a) => v + (a - meanAdvantage));
  }

  clone(): DuelingQNetwork {
    const c = new DuelingQNetwork(this.valueWeights.length, this.nActions);
    c.valueWeights = [...this.valueWeights];
    c.advantageWeights = this.advantageWeights.map((row) => [...row]);
    return c;
  }

  gradientStep(features: number[], action: number, tdError: number, lr: number): void {
    for (let i = 0; i < features.length; i++) {
      this.valueWeights[i] += lr * tdError * features[i];
      this.advantageWeights[action][i] += lr * tdError * features[i];
    }
  }
}

class DuelingDQNAgent {
  online: DuelingQNetwork;
  target: DuelingQNetwork;
  buffer = new ReplayBuffer<Transition>();
  private steps = 0;

  constructor(
    nFeatures: number,
    private nActions: number,
    private gamma = 0.95,
    private epsilon = 0.1,
    private lr = 0.01,
    private targetSyncEvery = 200,
  ) {
    this.online = new DuelingQNetwork(nFeatures, nActions);
    this.target = this.online.clone();
  }

  chooseAction(features: number[], rand: () => number = Math.random): number {
    if (rand() < this.epsilon) return Math.floor(rand() * this.nActions);
    const q = this.online.qValues(features);
    let best = 0;
    for (let a = 1; a < this.nActions; a++) if (q[a] > q[best]) best = a;
    return best;
  }

  store(t: Transition): void {
    this.buffer.push(t);
  }

  trainStep(batchSize = 32): void {
    if (this.buffer.length < batchSize) return;
    const batch = this.buffer.sample(batchSize);
    for (const { features, action, reward, nextFeatures, done } of batch) {
      const targetQNext = this.target.qValues(nextFeatures);
      const y = done ? reward : reward + this.gamma * Math.max(...targetQNext);
      const currentQ = this.online.qValues(features)[action];
      const tdError = y - currentQ;
      this.online.gradientStep(features, action, tdError, this.lr);
    }

    this.steps++;
    if (this.steps % this.targetSyncEvery === 0) {
      this.target = this.online.clone();
    }
  }
}
```

```cpp
#include <algorithm>
#include <cstdint>
#include <deque>
#include <utility>
#include <vector>
// 固定シードで再現できる小さな乱数(線形合同法)
struct SimpleRng {
    uint32_t state;
    explicit SimpleRng(uint32_t seed = 0) : state(seed ? seed : 1) {}
    uint32_t next() { state = state * 1664525u + 1013904223u; return state; }
    double uniform() { return next() / 4294967296.0; }
    int randrange(int n) { return static_cast<int>(uniform() * n); }
};
struct Transition {
    std::vector<double> s;
    int a;
    double r;
    std::vector<double> s_next;
    bool done;
};
class ReplayBuffer {
public:
    explicit ReplayBuffer(int capacity = 10000, uint32_t seed = 0)
        : capacity_(capacity), rng_(seed) {}
    void push(std::vector<double> s, int a, double r, std::vector<double> s_next, bool done) {
        buffer_.push_back({std::move(s), a, r, std::move(s_next), done});
        if (static_cast<int>(buffer_.size()) > capacity_) buffer_.pop_front();
    }
    std::vector<Transition> sample(int batch_size) {  // 重複なしで選ぶ
        std::vector<int> idx(buffer_.size());
        for (int i = 0; i < static_cast<int>(idx.size()); i++) idx[i] = i;
        std::vector<Transition> batch;
        for (int i = 0; i < batch_size; i++) {
            int j = i + rng_.randrange(static_cast<int>(idx.size()) - i);
            std::swap(idx[i], idx[j]);
            batch.push_back(buffer_[idx[i]]);
        }
        return batch;
    }
    int size() const { return static_cast<int>(buffer_.size()); }
private:
    int capacity_;
    SimpleRng rng_;
    std::deque<Transition> buffer_;
};
// 状態価値Vとアドバンテージ列Aを別々の線形層で予測し、合成してQ値を出す最小実装
class DuelingQNetwork {
public:
    int n_actions;
    std::vector<double> value_weights;                      // V(s) 用の重み
    std::vector<std::vector<double>> advantage_weights;     // A(s,a) 用の重み
    DuelingQNetwork(int n_features, int n_actions_)
        : n_actions(n_actions_), value_weights(n_features, 0.0),
          advantage_weights(n_actions_, std::vector<double>(n_features, 0.0)) {}
    std::vector<double> q_values(const std::vector<double>& features) const {
        double v = 0.0;
        for (size_t i = 0; i < features.size(); i++) v += value_weights[i] * features[i];
        std::vector<double> advantages(n_actions, 0.0);
        for (int a = 0; a < n_actions; a++)
            for (size_t i = 0; i < features.size(); i++)
                advantages[a] += advantage_weights[a][i] * features[i];
        double mean = 0.0;
        for (double a : advantages) mean += a;
        mean /= n_actions;
        // 正規化: アドバンテージの平均を引いてV/Aの不定性を解消する
        for (double& a : advantages) a = v + (a - mean);
        return advantages;
    }
    DuelingQNetwork clone() const { return *this; }
    void gradient_step(const std::vector<double>& features, int action, double td_error, double lr) {
        // 簡易化のため、V側とA側の両方に同じTD誤差を分配して更新する
        for (size_t i = 0; i < features.size(); i++) {
            value_weights[i] += lr * td_error * features[i];
            advantage_weights[action][i] += lr * td_error * features[i];
        }
    }
};
class DuelingDQNAgent {
public:
    DuelingQNetwork online;
    DuelingQNetwork target;
    ReplayBuffer buffer;
    DuelingDQNAgent(int n_features, int n_actions, double gamma = 0.95,
                    double epsilon = 0.1, double lr = 0.01, int target_sync_every = 200,
                    uint32_t seed = 0)
        : online(n_features, n_actions), target(online.clone()), buffer(10000, seed),
          n_actions_(n_actions), gamma_(gamma), epsilon_(epsilon), lr_(lr),
          target_sync_every_(target_sync_every), rng_(seed) {}
    int choose_action(const std::vector<double>& features) {
        if (rng_.uniform() < epsilon_) return rng_.randrange(n_actions_);
        auto q = online.q_values(features);
        return static_cast<int>(std::max_element(q.begin(), q.end()) - q.begin());
    }
    void store(std::vector<double> s, int a, double r, std::vector<double> s_next, bool done) {
        buffer.push(std::move(s), a, r, std::move(s_next), done);
    }
    void train_step(int batch_size = 32) {
        if (buffer.size() < batch_size) return;
        for (const auto& t : buffer.sample(batch_size)) {
            auto target_q_next = target.q_values(t.s_next);
            double y = t.done ? t.r
                              : t.r + gamma_ * *std::max_element(target_q_next.begin(), target_q_next.end());
            double td_error = y - online.q_values(t.s)[t.a];
            online.gradient_step(t.s, t.a, td_error, lr_);
        }
        if (++steps_ % target_sync_every_ == 0) target = online.clone();
    }
    int steps() const { return steps_; }
private:
    int n_actions_;
    double gamma_, epsilon_, lr_;
    int target_sync_every_;
    int steps_ = 0;
    SimpleRng rng_;
};
```

```rust
use std::collections::VecDeque;

// 固定シードで再現できる小さな乱数(線形合同法)
struct SimpleRng { state: u32 }
impl SimpleRng {
    fn new(seed: u32) -> Self { SimpleRng { state: if seed == 0 { 1 } else { seed } } }
    fn uniform(&mut self) -> f64 {
        self.state = self.state.wrapping_mul(1664525).wrapping_add(1013904223);
        self.state as f64 / 4294967296.0
    }
    fn randrange(&mut self, n: usize) -> usize { (self.uniform() * n as f64) as usize }
}

#[derive(Clone)]
struct Transition { s: Vec<f64>, a: usize, r: f64, s_next: Vec<f64>, done: bool }

struct ReplayBuffer { capacity: usize, rng: SimpleRng, buffer: VecDeque<Transition> }
impl ReplayBuffer {
    fn new(capacity: usize, seed: u32) -> Self {
        ReplayBuffer { capacity, rng: SimpleRng::new(seed), buffer: VecDeque::new() }
    }
    fn push(&mut self, s: Vec<f64>, a: usize, r: f64, s_next: Vec<f64>, done: bool) {
        self.buffer.push_back(Transition { s, a, r, s_next, done });
        if self.buffer.len() > self.capacity { self.buffer.pop_front(); }
    }
    fn sample(&mut self, batch_size: usize) -> Vec<Transition> { // 重複なしで選ぶ
        let mut idx: Vec<usize> = (0..self.buffer.len()).collect();
        let mut batch = Vec::new();
        for i in 0..batch_size {
            let j = i + self.rng.randrange(idx.len() - i);
            idx.swap(i, j);
            batch.push(self.buffer[idx[i]].clone());
        }
        batch
    }
    fn len(&self) -> usize { self.buffer.len() }
}

// 状態価値Vとアドバンテージ列Aを別々の線形層で予測し、合成してQ値を出す最小実装
#[derive(Clone)]
struct DuelingQNetwork {
    n_actions: usize,
    value_weights: Vec<f64>,          // V(s) 用の重み
    advantage_weights: Vec<Vec<f64>>, // A(s,a) 用の重み
}
impl DuelingQNetwork {
    fn new(n_features: usize, n_actions: usize) -> Self {
        DuelingQNetwork { n_actions, value_weights: vec![0.0; n_features],
                          advantage_weights: vec![vec![0.0; n_features]; n_actions] }
    }
    fn q_values(&self, features: &[f64]) -> Vec<f64> {
        let v: f64 = self.value_weights.iter().zip(features).map(|(w, f)| w * f).sum();
        let advantages: Vec<f64> = self.advantage_weights.iter()
            .map(|row| row.iter().zip(features).map(|(w, f)| w * f).sum()).collect();
        let mean = advantages.iter().sum::<f64>() / self.n_actions as f64;
        // 正規化: アドバンテージの平均を引いてV/Aの不定性を解消する
        advantages.iter().map(|a| v + (a - mean)).collect()
    }
    fn clone_network(&self) -> Self { self.clone() }
    fn gradient_step(&mut self, features: &[f64], action: usize, td_error: f64, lr: f64) {
        // 簡易化のため、V側とA側の両方に同じTD誤差を分配して更新する
        for (i, f) in features.iter().enumerate() {
            self.value_weights[i] += lr * td_error * f;
            self.advantage_weights[action][i] += lr * td_error * f;
        }
    }
}

struct DuelingDqnAgent {
    online: DuelingQNetwork,
    target: DuelingQNetwork,
    buffer: ReplayBuffer,
    n_actions: usize,
    gamma: f64,
    epsilon: f64,
    lr: f64,
    target_sync_every: usize,
    steps: usize,
    rng: SimpleRng,
}
impl DuelingDqnAgent {
    fn new(n_features: usize, n_actions: usize, gamma: f64, epsilon: f64, lr: f64,
           target_sync_every: usize, seed: u32) -> Self {
        let online = DuelingQNetwork::new(n_features, n_actions);
        let target = online.clone_network();
        DuelingDqnAgent { online, target, buffer: ReplayBuffer::new(10000, seed),
            n_actions, gamma, epsilon, lr, target_sync_every, steps: 0,
            rng: SimpleRng::new(seed) }
    }
    fn choose_action(&mut self, features: &[f64]) -> usize {
        if self.rng.uniform() < self.epsilon { return self.rng.randrange(self.n_actions); }
        let q = self.online.q_values(features);
        let mut best = 0;
        for a in 1..self.n_actions { if q[a] > q[best] { best = a; } }
        best
    }
    fn store(&mut self, s: Vec<f64>, a: usize, r: f64, s_next: Vec<f64>, done: bool) {
        self.buffer.push(s, a, r, s_next, done);
    }
    fn train_step(&mut self, batch_size: usize) {
        if self.buffer.len() < batch_size { return; }
        for t in self.buffer.sample(batch_size) {
            let target_q_next = self.target.q_values(&t.s_next);
            let y = if t.done { t.r } else {
                t.r + self.gamma * target_q_next.iter().cloned().fold(f64::NEG_INFINITY, f64::max)
            };
            let td_error = y - self.online.q_values(&t.s)[t.a];
            self.online.gradient_step(&t.s, t.a, td_error, self.lr);
        }
        self.steps += 1;
        if self.steps % self.target_sync_every == 0 {
            self.target = self.online.clone_network();
        }
    }
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;
// 固定シードで再現できる小さな乱数(線形合同法)
class SimpleRng
{
    private uint _state;
    public SimpleRng(uint seed = 0) { _state = seed == 0 ? 1 : seed; }
    public double Uniform() => (_state = _state * 1664525u + 1013904223u) / 4294967296.0;
    public int RandRange(int n) => (int)(Uniform() * n);
}
class Transition
{
    public double[] S = Array.Empty<double>(), SNext = Array.Empty<double>();
    public int A; public double R; public bool Done;
}
class ReplayBuffer
{
    private readonly int _capacity; private readonly SimpleRng _rng;
    private readonly Queue<Transition> _buffer = new();
    public ReplayBuffer(int capacity = 10000, uint seed = 0)
    {
        _capacity = capacity; _rng = new SimpleRng(seed);
    }
    public void Push(double[] s, int a, double r, double[] sNext, bool done)
    {
        _buffer.Enqueue(new Transition { S = s, A = a, R = r, SNext = sNext, Done = done });
        if (_buffer.Count > _capacity) _buffer.Dequeue();
    }
    public List<Transition> Sample(int batchSize) // 重複なしで選ぶ
    {
        var items = _buffer.ToArray();
        var idx = Enumerable.Range(0, items.Length).ToArray();
        var batch = new List<Transition>();
        for (int i = 0; i < batchSize; i++)
        {
            int j = i + _rng.RandRange(idx.Length - i);
            (idx[i], idx[j]) = (idx[j], idx[i]); batch.Add(items[idx[i]]);
        }
        return batch;
    }
    public int Count => _buffer.Count;
}
// 状態価値Vとアドバンテージ列Aを別々の線形層で予測し、合成してQ値を出す最小実装
class DuelingQNetwork
{
    public int NActions;
    public double[] ValueWeights;       // V(s) 用の重み
    public double[][] AdvantageWeights; // A(s,a) 用の重み
    public DuelingQNetwork(int nFeatures, int nActions)
    {
        NActions = nActions; ValueWeights = new double[nFeatures];
        AdvantageWeights = Enumerable.Range(0, nActions).Select(_ => new double[nFeatures]).ToArray();
    }
    public double[] QValues(double[] features)
    {
        double v = ValueWeights.Zip(features, (w, f) => w * f).Sum();
        var advantages = AdvantageWeights.Select(row => row.Zip(features, (w, f) => w * f).Sum()).ToArray();
        double mean = advantages.Average();
        // 正規化: アドバンテージの平均を引いてV/Aの不定性を解消する
        return advantages.Select(a => v + (a - mean)).ToArray();
    }
    public DuelingQNetwork Clone()
    {
        var c = new DuelingQNetwork(ValueWeights.Length, NActions);
        c.ValueWeights = (double[])ValueWeights.Clone();
        c.AdvantageWeights = AdvantageWeights.Select(row => (double[])row.Clone()).ToArray();
        return c;
    }
    public void GradientStep(double[] features, int action, double tdError, double lr)
    {
        // 簡易化のため、V側とA側の両方に同じTD誤差を分配して更新する
        for (int i = 0; i < features.Length; i++)
        {
            ValueWeights[i] += lr * tdError * features[i];
            AdvantageWeights[action][i] += lr * tdError * features[i];
        }
    }
}
class DuelingDqnAgent
{
    public DuelingQNetwork Online, Target;
    public ReplayBuffer Buffer;
    public int Steps { get; private set; }
    private readonly int _nActions, _targetSyncEvery;
    private readonly double _gamma, _epsilon, _lr;
    private readonly SimpleRng _rng;
    public DuelingDqnAgent(int nFeatures, int nActions, double gamma = 0.95,
        double epsilon = 0.1, double lr = 0.01, int targetSyncEvery = 200, uint seed = 0)
    {
        Online = new DuelingQNetwork(nFeatures, nActions); Target = Online.Clone();
        Buffer = new ReplayBuffer(10000, seed);
        _nActions = nActions; _targetSyncEvery = targetSyncEvery;
        _gamma = gamma; _epsilon = epsilon; _lr = lr; _rng = new SimpleRng(seed);
    }
    public int ChooseAction(double[] features)
    {
        if (_rng.Uniform() < _epsilon) return _rng.RandRange(_nActions);
        var q = Online.QValues(features);
        return Array.IndexOf(q, q.Max());
    }
    public void Store(double[] s, int a, double r, double[] sNext, bool done) =>
        Buffer.Push(s, a, r, sNext, done);
    public void TrainStep(int batchSize = 32)
    {
        if (Buffer.Count < batchSize) return;
        foreach (var t in Buffer.Sample(batchSize))
        {
            double y = t.Done ? t.R : t.R + _gamma * Target.QValues(t.SNext).Max();
            double tdError = y - Online.QValues(t.S)[t.A];
            Online.GradientStep(t.S, t.A, tdError, _lr);
        }
        if (++Steps % _targetSyncEvery == 0) Target = Online.Clone();
    }
}
```
