---
name: Double DQN(Double Deep Q-Network)
category: 強化学習
subcategory: 価値ベース手法
complexity: O(1)(1ステップの勾配更新あたり、ネットワークの順伝播・逆伝播コストは別途)
summary: 行動の選択にオンラインネットワーク、価値の評価にターゲットネットワークという役割分担を導入し、DQNが抱えるQ値の過大評価バイアスをネットワークを追加せずに緩和する手法。
---

## 概要

[DQN](/algorithms/dqn-deep-q-network)のターゲット値の計算は`y = r + γ・max_a' Q(s',a';θ^-)`という形をしており、ここでも[Double Q学習](/algorithms/double-q-learning)が問題視したのと同じ罠が潜んでいる——`max`という操作が、ノイズによってたまたま過大に見積もられた行動を選びやすくするという**過大評価バイアス**である。DQNはすでにオンラインネットワーク`θ`とターゲットネットワーク`θ^-`という2つのネットワークを持っているが、通常のDQNは両方とも「次状態での最善の行動を選ぶ」のと「その行動の価値を評価する」のを**同じターゲットネットワーク`θ^-`だけ**でまかなっている。Double DQNは、2015年にハド・ヴァン・ハッセルトらが提案した手法で、[Double Q学習](/algorithms/double-q-learning)の「選択」と「評価」を分離するアイデアをそのままDQNに持ち込む。新しいネットワークを追加する必要はなく、**すでにDQNが持っている2つのネットワークの役割分担を変えるだけ**という、驚くほど小さな変更で過大評価バイアスを大きく緩和できる点が特徴である。

## 仕組み

1. [DQN](/algorithms/dqn-deep-q-network)と全く同じ構成でオンラインネットワーク`Q(s,a;θ)`とターゲットネットワーク`Q(s,a;θ^-)`、リプレイバッファ`D`を用意する
2. 通常のDQNと同様に、`Q(s,・;θ)`に基づくε-greedy方策で行動し、経験`(s,a,r,s',done)`をリプレイバッファに蓄積する
3. `D`からミニバッチをランダムサンプルする(ここまではDQNと同一)
4. **ターゲット値の計算がDQNと異なる**。通常のDQNは`max_a' Q(s',a';θ^-)`のように「行動の選択」も「価値の評価」もターゲットネットワーク`θ^-`だけで行うが、Double DQNは2段階に分ける:
   - まず**オンラインネットワーク`θ`**を使って、次状態`s'`での最善の行動を選ぶ:`a* = argmax_a' Q(s',a';θ)`
   - 選んだ行動`a*`の**価値の評価にはターゲットネットワーク`θ^-`**を使う:`y = r + γ・Q(s',a*;θ^-)`(`done`が真のときは`y = r`)
5. このターゲット値`y`を使って、DQNと同様に損失`L(θ) = E[(y - Q(s,a;θ))^2]`を最小化する方向にオンラインネットワーク`θ`を更新する
6. 一定ステップごとにターゲットネットワーク`θ^-`をオンラインネットワーク`θ`に同期する(DQNと同一)

## 特性・トレードオフ

- **追加コストほぼゼロでバイアスを緩和**: [Double Q学習](/algorithms/double-q-learning)がQ値テーブルを2組持つ必要があったのに対し、Double DQNはDQNがもともと持っているオンラインネットワークとターゲットネットワークを流用するだけで済む。パラメータ数もメモリ使用量も通常のDQNとほぼ変わらないまま、Atariベンチマークなどで過大評価の程度が明確に減少し、多くのゲームで最終的なスコアも改善することが報告されている
- **ターゲットネットワークの「ずれ」を逆に利用する設計**: オンラインネットワーク`θ`とターゲットネットワーク`θ^-`は同期のタイミングがずれているため厳密には異なるパラメータを持つ。この「ずれ」があるからこそ、[Double Q学習](/algorithms/double-q-learning)の`Q_A`・`Q_B`のような独立性に近い役割分担が(完全に独立ではないものの)実現できる
- **実装が非常に単純**: DQNのコードに対する変更は、ターゲット値を計算する数行だけであり、リプレイバッファや学習ループの構造は一切変える必要がない。この実装コストの低さから、現在では素朴なDQNよりもDouble DQNをデフォルトの実装として採用することが一般的になっている
- **使いどころ**: DQNを使う場面のほぼ全て(Atariのようなピクセル入力の離散行動タスクなど)で、過大評価バイアスによる性能劣化が気になる場合の標準的な改良として。さらに、状態価値とアドバンテージを分離する[Dueling DQN](/algorithms/dueling-dqn)や優先度付き経験再生([Prioritized Sweeping](/algorithms/prioritized-sweeping)に近い発想)と組み合わせて使われることも多く、これらの改良は互いに独立で併用可能である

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


class TinyQNetwork:
    """状態を特徴ベクトルとして線形結合するだけの最小Qネットワーク(説明用)。"""

    def __init__(self, n_features: int, n_actions: int):
        self.n_actions = n_actions
        self.weights = [[0.0] * n_features for _ in range(n_actions)]

    def q_values(self, features: list[float]) -> list[float]:
        return [sum(w * f for w, f in zip(row, features)) for row in self.weights]

    def clone(self) -> "TinyQNetwork":
        clone = TinyQNetwork(len(self.weights[0]), self.n_actions)
        clone.weights = [row[:] for row in self.weights]
        return clone

    def gradient_step(self, features: list[float], action: int, td_error: float, lr: float) -> None:
        for i, f in enumerate(features):
            self.weights[action][i] += lr * td_error * f


class DoubleDQNAgent:
    def __init__(self, n_features: int, n_actions: int, gamma: float = 0.95,
                 epsilon: float = 0.1, lr: float = 0.01, target_sync_every: int = 200):
        self.online = TinyQNetwork(n_features, n_actions)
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
            # 選択: オンラインネットワークで次状態の最善行動を選ぶ
            online_q_next = self.online.q_values(s_next)
            best_next_action = max(range(self.n_actions), key=lambda a: online_q_next[a])
            # 評価: その行動の価値はターゲットネットワークで評価する
            target_q_next = self.target.q_values(s_next)
            y = r if done else r + self.gamma * target_q_next[best_next_action]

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

class TinyQNetwork {
  weights: number[][];
  constructor(nFeatures: number, private nActions: number) {
    this.weights = Array.from({ length: nActions }, () => new Array(nFeatures).fill(0));
  }

  qValues(features: number[]): number[] {
    return this.weights.map((row) => row.reduce((sum, w, i) => sum + w * features[i], 0));
  }

  clone(): TinyQNetwork {
    const c = new TinyQNetwork(this.weights[0].length, this.nActions);
    c.weights = this.weights.map((row) => [...row]);
    return c;
  }

  gradientStep(features: number[], action: number, tdError: number, lr: number): void {
    for (let i = 0; i < features.length; i++) {
      this.weights[action][i] += lr * tdError * features[i];
    }
  }
}

class DoubleDQNAgent {
  online: TinyQNetwork;
  target: TinyQNetwork;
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
    this.online = new TinyQNetwork(nFeatures, nActions);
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
      // 選択: オンラインネットワークで次状態の最善行動を選ぶ
      const onlineQNext = this.online.qValues(nextFeatures);
      let bestNextAction = 0;
      for (let a = 1; a < this.nActions; a++)
        if (onlineQNext[a] > onlineQNext[bestNextAction]) bestNextAction = a;

      // 評価: その行動の価値はターゲットネットワークで評価する
      const targetQNext = this.target.qValues(nextFeatures);
      const y = done ? reward : reward + this.gamma * targetQNext[bestNextAction];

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

// 固定シードの小さな乱数(再現できるように自前で用意する)
struct Rng {
    uint32_t s;
    explicit Rng(uint32_t seed) : s(seed) {}
    double next() {
        s = 1664525u * s + 1013904223u;
        return s / 4294967296.0;
    }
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
    explicit ReplayBuffer(size_t capacity = 10000) : capacity_(capacity) {}
    void push(const Transition& t) {
        buffer_.push_back(t);
        if (buffer_.size() > capacity_) buffer_.pop_front();
    }
    // 重複なしでbatch_size件を抽出する(Pythonのrandom.sampleと同じ)
    std::vector<Transition> sample(size_t batch_size, Rng& rng) const {
        std::vector<size_t> idx(buffer_.size());
        for (size_t i = 0; i < idx.size(); i++) idx[i] = i;
        std::vector<Transition> out;
        for (size_t i = 0; i < batch_size; i++) {
            size_t j = i + static_cast<size_t>(rng.next() * (idx.size() - i));
            std::swap(idx[i], idx[j]);
            out.push_back(buffer_[idx[i]]);
        }
        return out;
    }
    size_t size() const { return buffer_.size(); }

private:
    size_t capacity_;
    std::deque<Transition> buffer_;
};

// 状態を特徴ベクトルとして線形結合するだけの最小Qネットワーク(説明用)
struct TinyQNetwork {
    int n_actions;
    std::vector<std::vector<double>> weights;
    TinyQNetwork(int n_features, int n_actions_)
        : n_actions(n_actions_), weights(n_actions_, std::vector<double>(n_features, 0.0)) {}

    std::vector<double> q_values(const std::vector<double>& features) const {
        std::vector<double> q(n_actions, 0.0);
        for (int a = 0; a < n_actions; a++)
            for (size_t i = 0; i < features.size(); i++) q[a] += weights[a][i] * features[i];
        return q;
    }
    TinyQNetwork clone() const {
        TinyQNetwork c(static_cast<int>(weights[0].size()), n_actions);
        c.weights = weights;
        return c;
    }
    void gradient_step(const std::vector<double>& features, int action, double td_error, double lr) {
        for (size_t i = 0; i < features.size(); i++)
            weights[action][i] += lr * td_error * features[i];
    }
};

class DoubleDQNAgent {
public:
    TinyQNetwork online, target;
    ReplayBuffer buffer;

    DoubleDQNAgent(int n_features, int n_actions, double gamma = 0.95, double epsilon = 0.1,
          double lr = 0.01, int target_sync_every = 200, uint32_t seed = 0)
        : online(n_features, n_actions), target(online.clone()), n_actions_(n_actions),
          gamma_(gamma), epsilon_(epsilon), lr_(lr),
          target_sync_every_(target_sync_every), rng_(seed) {}

    int choose_action(const std::vector<double>& features) {
        if (rng_.next() < epsilon_)
            return static_cast<int>(rng_.next() * n_actions_);
        auto q = online.q_values(features);
        return static_cast<int>(std::max_element(q.begin(), q.end()) - q.begin());
    }
    void store(const Transition& t) { buffer.push(t); }

    void train_step(size_t batch_size = 32) {
        if (buffer.size() < batch_size) return;
        for (const auto& tr : buffer.sample(batch_size, rng_)) {
            // 選択: オンラインネットワークで次状態の最善行動を選ぶ
            auto online_q_next = online.q_values(tr.s_next);
            int best_next = static_cast<int>(
                std::max_element(online_q_next.begin(), online_q_next.end()) - online_q_next.begin());
            // 評価: その行動の価値はターゲットネットワークで評価する
            double y = tr.done ? tr.r : tr.r + gamma_ * target.q_values(tr.s_next)[best_next];
            double current_q = online.q_values(tr.s)[tr.a];
            online.gradient_step(tr.s, tr.a, y - current_q, lr_);
        }
        if (++steps_ % target_sync_every_ == 0) target = online.clone();
    }

private:
    int n_actions_;
    double gamma_, epsilon_, lr_;
    int target_sync_every_, steps_ = 0;
    Rng rng_;
};
```

```rust
use std::collections::VecDeque;
// 固定シードの小さな乱数(再現できるように自前で用意する)
struct Rng { s: u32 }
impl Rng {
    fn new(seed: u32) -> Self { Rng { s: seed } }
    fn next(&mut self) -> f64 {
        self.s = self.s.wrapping_mul(1664525).wrapping_add(1013904223);
        self.s as f64 / 4294967296.0
    }
}
#[derive(Clone)]
struct Transition {
    s: Vec<f64>, a: usize, r: f64, s_next: Vec<f64>, done: bool,
}
struct ReplayBuffer {
    capacity: usize,
    buffer: VecDeque<Transition>,
}
impl ReplayBuffer {
    fn new(capacity: usize) -> Self {
        ReplayBuffer { capacity, buffer: VecDeque::new() }
    }
    fn push(&mut self, t: Transition) {
        self.buffer.push_back(t);
        if self.buffer.len() > self.capacity {
            self.buffer.pop_front();
        }
    }
    // 重複なしでbatch_size件を抽出する(Pythonのrandom.sampleと同じ)
    fn sample(&self, batch_size: usize, rng: &mut Rng) -> Vec<Transition> {
        let mut idx: Vec<usize> = (0..self.buffer.len()).collect();
        let mut out = Vec::new();
        for i in 0..batch_size {
            let j = i + (rng.next() * (idx.len() - i) as f64) as usize;
            idx.swap(i, j);
            out.push(self.buffer[idx[i]].clone());
        }
        out
    }
    fn len(&self) -> usize { self.buffer.len() }
}
// 状態を特徴ベクトルとして線形結合するだけの最小Qネットワーク(説明用)
#[derive(Clone)]
struct TinyQNetwork {
    n_actions: usize,
    weights: Vec<Vec<f64>>,
}
impl TinyQNetwork {
    fn new(n_features: usize, n_actions: usize) -> Self {
        TinyQNetwork { n_actions, weights: vec![vec![0.0; n_features]; n_actions] }
    }
    fn q_values(&self, features: &[f64]) -> Vec<f64> {
        (0..self.n_actions)
            .map(|a| self.weights[a].iter().zip(features).map(|(w, f)| w * f).sum())
            .collect()
    }
    fn gradient_step(&mut self, features: &[f64], action: usize, td_error: f64, lr: f64) {
        for (i, f) in features.iter().enumerate() {
            self.weights[action][i] += lr * td_error * f;
        }
    }
}
struct DoubleDqnAgent {
    online: TinyQNetwork,
    target: TinyQNetwork,
    buffer: ReplayBuffer,
    n_actions: usize,
    gamma: f64,
    epsilon: f64,
    lr: f64,
    target_sync_every: usize,
    steps: usize,
    rng: Rng,
}
impl DoubleDqnAgent {
    fn new(n_features: usize, n_actions: usize) -> Self {
        let online = TinyQNetwork::new(n_features, n_actions);
        DoubleDqnAgent {
            target: online.clone(), online, buffer: ReplayBuffer::new(10000),
            n_actions, gamma: 0.95, epsilon: 0.1, lr: 0.01,
            target_sync_every: 200, steps: 0, rng: Rng::new(0),
        }
    }
    fn choose_action(&mut self, features: &[f64]) -> usize {
        if self.rng.next() < self.epsilon {
            return (self.rng.next() * self.n_actions as f64) as usize;
        }
        let q = self.online.q_values(features);
        (0..self.n_actions).max_by(|&a, &b| q[a].partial_cmp(&q[b]).unwrap()).unwrap()
    }
    fn store(&mut self, t: Transition) { self.buffer.push(t); }
    fn train_step(&mut self, batch_size: usize) {
        if self.buffer.len() < batch_size {
            return;
        }
        for tr in self.buffer.sample(batch_size, &mut self.rng) {
            // 選択: オンラインネットワークで次状態の最善行動を選ぶ
            let online_q_next = self.online.q_values(&tr.s_next);
            let best_next = (0..self.n_actions)
                .max_by(|&a, &b| online_q_next[a].partial_cmp(&online_q_next[b]).unwrap())
                .unwrap();
            // 評価: その行動の価値はターゲットネットワークで評価する
            let y = if tr.done { tr.r } else { tr.r + self.gamma * self.target.q_values(&tr.s_next)[best_next] };
            let current_q = self.online.q_values(&tr.s)[tr.a];
            self.online.gradient_step(&tr.s, tr.a, y - current_q, self.lr);
        }
        self.steps += 1;
        if self.steps % self.target_sync_every == 0 {
            self.target = self.online.clone();
        }
    }
}
```

```csharp
using System;
using System.Collections.Generic;
// 固定シードの小さな乱数(再現できるように自前で用意する)
class Rng
{
    private uint _s;
    public Rng(uint seed) { _s = seed; }
    public double Next()
    {
        _s = 1664525u * _s + 1013904223u;
        return _s / 4294967296.0;
    }
}
class Transition
{
    public double[] S, SNext;
    public int A;
    public double R;
    public bool Done;
}
class ReplayBuffer
{
    private readonly int _capacity;
    private readonly List<Transition> _buffer = new();
    public ReplayBuffer(int capacity = 10000) { _capacity = capacity; }
    public int Count => _buffer.Count;
    public void Push(Transition t)
    {
        _buffer.Add(t);
        if (_buffer.Count > _capacity) _buffer.RemoveAt(0);
    }
    // 重複なしでbatchSize件を抽出する(Pythonのrandom.sampleと同じ)
    public List<Transition> Sample(int batchSize, Rng rng)
    {
        var idx = new List<int>();
        for (int i = 0; i < _buffer.Count; i++) idx.Add(i);
        var outp = new List<Transition>();
        for (int i = 0; i < batchSize; i++)
        {
            int j = i + (int)(rng.Next() * (idx.Count - i));
            (idx[i], idx[j]) = (idx[j], idx[i]);
            outp.Add(_buffer[idx[i]]);
        }
        return outp;
    }
}
// 状態を特徴ベクトルとして線形結合するだけの最小Qネットワーク(説明用)
class TinyQNetwork
{
    public int NActions;
    public double[][] Weights;
    public TinyQNetwork(int nFeatures, int nActions)
    {
        NActions = nActions;
        Weights = new double[nActions][];
        for (int a = 0; a < nActions; a++) Weights[a] = new double[nFeatures];
    }
    public double[] QValues(double[] features)
    {
        var q = new double[NActions];
        for (int a = 0; a < NActions; a++)
            for (int i = 0; i < features.Length; i++) q[a] += Weights[a][i] * features[i];
        return q;
    }
    public TinyQNetwork Clone()
    {
        var c = new TinyQNetwork(Weights[0].Length, NActions);
        for (int a = 0; a < NActions; a++) c.Weights[a] = (double[])Weights[a].Clone();
        return c;
    }
    public void GradientStep(double[] features, int action, double tdError, double lr)
    {
        for (int i = 0; i < features.Length; i++)
            Weights[action][i] += lr * tdError * features[i];
    }
}
class DoubleDqnAgent
{
    public TinyQNetwork Online, Target;
    public ReplayBuffer Buffer = new();
    private readonly int _nActions, _targetSyncEvery;
    private readonly double _gamma, _epsilon, _lr;
    private readonly Rng _rng;
    private int _steps;
    public DoubleDqnAgent(int nFeatures, int nActions, double gamma = 0.95, double epsilon = 0.1,
                 double lr = 0.01, int targetSyncEvery = 200, uint seed = 0)
    {
        Online = new TinyQNetwork(nFeatures, nActions);
        Target = Online.Clone();
        _nActions = nActions; _gamma = gamma; _epsilon = epsilon; _lr = lr;
        _targetSyncEvery = targetSyncEvery; _rng = new Rng(seed);
    }
    public int ChooseAction(double[] features)
    {
        if (_rng.Next() < _epsilon) return (int)(_rng.Next() * _nActions);
        var q = Online.QValues(features);
        int best = 0;
        for (int a = 1; a < _nActions; a++) if (q[a] > q[best]) best = a;
        return best;
    }
    public void Store(Transition t) { Buffer.Push(t); }
    public void TrainStep(int batchSize = 32)
    {
        if (Buffer.Count < batchSize) return;
        foreach (var tr in Buffer.Sample(batchSize, _rng))
        {
            // 選択: オンラインネットワークで次状態の最善行動を選ぶ
            var onlineQNext = Online.QValues(tr.SNext);
            int bestNext = 0;
            for (int a = 1; a < _nActions; a++) if (onlineQNext[a] > onlineQNext[bestNext]) bestNext = a;
            // 評価: その行動の価値はターゲットネットワークで評価する
            double y = tr.Done ? tr.R : tr.R + _gamma * Target.QValues(tr.SNext)[bestNext];
            double currentQ = Online.QValues(tr.S)[tr.A];
            Online.GradientStep(tr.S, tr.A, y - currentQ, _lr);
        }
        if (++_steps % _targetSyncEvery == 0) Target = Online.Clone();
    }
}
```
