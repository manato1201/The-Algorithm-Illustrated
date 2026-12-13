---
name: Deep Deterministic Policy Gradient(DDPG)
category: 強化学習
subcategory: 方策勾配法
complexity: O(1)(1ステップの勾配更新あたり、ネットワークの順伝播・逆伝播コストは別途)
summary: 連続行動空間向けに、決定論的な方策をActor、その価値を評価するCriticをQ学習型に学習させ、経験再生とターゲットネットワークを組み合わせて安定化させたoff-policy Actor-Critic手法。
---

## 概要

[DQN](/algorithms/dqn-deep-q-network)は`max_a' Q(s',a')`という「全ての行動候補を列挙して最大値を取る」操作に依存しており、ロボットの関節角度のような**連続値の行動空間**にはそのままでは適用できない(行動が無限に存在し列挙できないため)。一方[REINFORCE](/algorithms/reinforce-algorithm)や[A2C](/algorithms/a2c)のような方策勾配法は連続行動を扱えるが、多くは確率的な方策(行動の確率分布)を学習し、on-policy的にサンプル効率が低い。Deep Deterministic Policy Gradient(DDPG)は、Lillicrapらが2015年に提案した手法で、**決定論的な方策**`μ(s;θ)`(状態を受け取ると1つの行動を直接出力する関数)を、DQNで培われた安定化の技法(経験再生・ターゲットネットワーク)と組み合わせることで、連続行動空間でもoff-policyでサンプル効率よく学習できるようにした。Actor(方策)とCritic(価値関数)を同時に学習するActor-Critic構造を取り、Criticが「Actorの出力する行動が良いか」を評価し、その評価の勾配を使ってActorを直接改善するという、決定論的方策勾配定理に基づく更新を行う。

## 仕組み

1. **Actor**(決定論的方策)`μ(s;θ^μ)`と**Critic**(行動価値関数)`Q(s,a;θ^Q)`という2つのネットワーク、およびそれぞれのターゲットネットワーク`μ'(s;θ^μ')`・`Q'(s,a;θ^Q')`を用意する(ターゲットネットワークは最初オンライン側と同じ重みで初期化する)
2. リプレイバッファ`D`を用意する
3. 現在の状態`s`で、Actorの出力に**探索ノイズ**`N`を加えた行動を実行する: `a = μ(s;θ^μ) + N`(ノイズにはOrnstein-Uhlenbeck過程や単純なガウスノイズが使われる。決定論的方策は放っておくと同じ行動しか出さないため、探索のためにこの加算ノイズが不可欠)
4. 経験`(s, a, r, s', done)`をリプレイバッファ`D`に追加する
5. `D`からミニバッチをランダムにサンプルし、**Criticのターゲット値**を計算する。次状態の行動選択には**ターゲットActor**`μ'`を使う点がDQNのmaxと対応する:
   `y = r + γ・(1 - done)・Q'(s', μ'(s';θ^μ');θ^Q')`
6. **Criticの更新**: ターゲット`y`とCriticの現在の予測との平均二乗誤差を最小化するように`θ^Q`を勾配降下で更新する:
   `L(θ^Q) = E[(y - Q(s,a;θ^Q))^2]`
7. **Actorの更新(決定論的方策勾配)**: Criticを使って、Actorが出力する行動の価値をできるだけ高くする方向にActorを更新する。連鎖律により、Criticの出力を行動`a`について微分し、さらに行動をActorのパラメータについて微分したものを掛け合わせる:
   `∇_θ^μ J ≈ E[ ∇_a Q(s,a;θ^Q)|_{a=μ(s)} ・ ∇_θ^μ μ(s;θ^μ) ]`
   これは「Criticが評価する価値が高くなる方向に、Actorの出力する行動をずらす」という更新であり、方策勾配法にあるような対数尤度や確率比は登場しない(方策が決定論的で、行動を直接出力するため)
8. **ターゲットネットワークのソフト更新**: DQNの「一定間隔で丸ごとコピー」とは異なり、DDPGでは毎ステップ小さな割合`τ`(例: 0.001〜0.01)だけターゲットを追従させる:
   `θ^Q' ← τθ^Q + (1-τ)θ^Q'`、 `θ^μ' ← τθ^μ + (1-τ)θ^μ'`
   これにより「教師信号が急に動く」ことをさらに抑え、学習を滑らかにする
9. `s ← s'`として3〜8を繰り返す

## 特性・トレードオフ

- **連続行動空間への対応**: `max_a Q(s,a)`という列挙操作を、Actorという別のネットワークで「今のCriticのもとで最良に見える行動を直接出力する」ことに置き換えており、行動が連続値でも(離散化を経ずに)扱える。この設計は後続の連続制御向け深層強化学習の標準パターンになった
- **off-policyによるサンプル効率**: DQNと同じく経験再生を使うため、過去の(古い方策で集めた)データを再利用でき、on-policyな方策勾配法([PPO](/algorithms/ppo)や[A2C](/algorithms/a2c)など、データを1回使ったら捨てる)よりサンプル効率が高くなりやすい
- **ハイパーパラメータへの敏感さ**: 探索ノイズの大きさ、ソフト更新の`τ`、学習率など多くのハイパーパラメータが学習の安定性に強く影響し、シード(乱数の初期値)によって学習曲線が大きくばらつくことが知られている。決定論的方策ゆえにCriticの過大評価バイアスの影響を受けやすく、これがDDPGの実務上の弱点としてしばしば指摘される
- **後継手法による改善**: DDPGのCriticの過大評価バイアス問題は、[Double Q学習](/algorithms/double-q-learning)の発想を取り入れた2つのCriticを使うTD3(Twin Delayed DDPG)によって緩和された。さらに、方策の探索をエントロピー正則化によって内在的に促す[Soft Actor-Critic(SAC)](/algorithms/sac-soft-actor-critic)は、DDPGより安定した学習を実現する後継として広く使われている
- **使いどころ**: ロボットの関節制御・自動運転のステアリングなど連続行動空間の制御タスク、[DQN](/algorithms/dqn-deep-q-network)の考え方を連続行動に拡張する教材、TD3やSACのようなより発展的な連続制御向けActor-Critic手法を理解する土台

## 実装例

```python
import random

class TinyLinearNet:
    """状態(特徴ベクトル)を線形変換するだけの最小ネットワーク(説明用)。"""

    def __init__(self, n_in: int, n_out: int):
        self.weights = [[0.0] * n_in for _ in range(n_out)]

    def forward(self, x: list[float]) -> list[float]:
        return [sum(w * xi for w, xi in zip(row, x)) for row in self.weights]

    def clone(self) -> "TinyLinearNet":
        c = TinyLinearNet(len(self.weights[0]), len(self.weights))
        c.weights = [row[:] for row in self.weights]
        return c

    def soft_update_from(self, source: "TinyLinearNet", tau: float) -> None:
        for i in range(len(self.weights)):
            for j in range(len(self.weights[i])):
                self.weights[i][j] = tau * source.weights[i][j] + (1 - tau) * self.weights[i][j]


class DDPGAgent:
    def __init__(self, state_dim: int, action_dim: int,
                 actor_lr: float = 0.001, critic_lr: float = 0.001,
                 gamma: float = 0.99, tau: float = 0.005, noise_std: float = 0.1):
        self.actor = TinyLinearNet(state_dim, action_dim)
        self.actor_target = self.actor.clone()
        # Criticは状態+行動を連結した特徴を1つのQ値に線形写像する
        self.critic = TinyLinearNet(state_dim + action_dim, 1)
        self.critic_target = self.critic.clone()

        self.gamma = gamma
        self.tau = tau
        self.noise_std = noise_std
        self.actor_lr = actor_lr
        self.critic_lr = critic_lr

    def select_action(self, state: list[float], explore: bool = True) -> list[float]:
        action = self.actor.forward(state)
        if explore:
            action = [a + random.gauss(0, self.noise_std) for a in action]
        return action

    def _critic_forward(self, net: TinyLinearNet, state: list[float], action: list[float]) -> float:
        return net.forward(state + action)[0]

    def update(self, batch: list[tuple]) -> None:
        for s, a, r, s_next, done in batch:
            a_next_target = self.actor_target.forward(s_next)
            q_next_target = self._critic_forward(self.critic_target, s_next, a_next_target)
            y = r if done else r + self.gamma * q_next_target

            q_pred = self._critic_forward(self.critic, s, a)
            td_error = y - q_pred
            features = s + a
            for i, f in enumerate(features):
                self.critic.weights[0][i] += self.critic_lr * td_error * f

            # Actor更新: Criticの評価を高める方向に行動出力をずらす(簡略化した勾配近似)
            a_pred = self.actor.forward(s)
            q_at_pred = self._critic_forward(self.critic, s, a_pred)
            h = 1e-3
            for out_idx in range(len(self.actor.weights)):
                for in_idx in range(len(self.actor.weights[out_idx])):
                    perturbed = [row[:] for row in self.actor.weights]
                    perturbed[out_idx][in_idx] += h
                    a_perturbed = [sum(w * xi for w, xi in zip(row, s)) for row in perturbed]
                    q_perturbed = self._critic_forward(self.critic, s, a_perturbed)
                    grad = (q_perturbed - q_at_pred) / h
                    self.actor.weights[out_idx][in_idx] += self.actor_lr * grad

        self.actor_target.soft_update_from(self.actor, self.tau)
        self.critic_target.soft_update_from(self.critic, self.tau)
```

```typescript
class TinyLinearNet {
  weights: number[][];
  constructor(nIn: number, nOut: number) {
    this.weights = Array.from({ length: nOut }, () => new Array(nIn).fill(0));
  }

  forward(x: number[]): number[] {
    return this.weights.map((row) => row.reduce((sum, w, i) => sum + w * x[i], 0));
  }

  clone(): TinyLinearNet {
    const c = new TinyLinearNet(this.weights[0].length, this.weights.length);
    c.weights = this.weights.map((row) => [...row]);
    return c;
  }

  softUpdateFrom(source: TinyLinearNet, tau: number): void {
    for (let i = 0; i < this.weights.length; i++) {
      for (let j = 0; j < this.weights[i].length; j++) {
        this.weights[i][j] = tau * source.weights[i][j] + (1 - tau) * this.weights[i][j];
      }
    }
  }
}

type Transition = { s: number[]; a: number[]; r: number; sNext: number[]; done: boolean };

class DDPGAgent {
  actor: TinyLinearNet;
  actorTarget: TinyLinearNet;
  critic: TinyLinearNet;
  criticTarget: TinyLinearNet;

  constructor(
    stateDim: number,
    actionDim: number,
    private actorLr = 0.001,
    private criticLr = 0.001,
    private gamma = 0.99,
    private tau = 0.005,
    private noiseStd = 0.1,
  ) {
    this.actor = new TinyLinearNet(stateDim, actionDim);
    this.actorTarget = this.actor.clone();
    this.critic = new TinyLinearNet(stateDim + actionDim, 1);
    this.criticTarget = this.critic.clone();
  }

  selectAction(state: number[], explore = true, gauss: () => number = () => (Math.random() - 0.5) * 2): number[] {
    const action = this.actor.forward(state);
    if (explore) return action.map((a) => a + gauss() * this.noiseStd);
    return action;
  }

  private criticForward(net: TinyLinearNet, state: number[], action: number[]): number {
    return net.forward([...state, ...action])[0];
  }

  update(batch: Transition[]): void {
    for (const { s, a, r, sNext, done } of batch) {
      const aNextTarget = this.actorTarget.forward(sNext);
      const qNextTarget = this.criticForward(this.criticTarget, sNext, aNextTarget);
      const y = done ? r : r + this.gamma * qNextTarget;

      const qPred = this.criticForward(this.critic, s, a);
      const tdError = y - qPred;
      const features = [...s, ...a];
      for (let i = 0; i < features.length; i++) {
        this.critic.weights[0][i] += this.criticLr * tdError * features[i];
      }

      // Actor更新: Criticの評価を高める方向に行動出力をずらす(簡略化した数値勾配)
      const aPred = this.actor.forward(s);
      const qAtPred = this.criticForward(this.critic, s, aPred);
      const h = 1e-3;
      for (let outIdx = 0; outIdx < this.actor.weights.length; outIdx++) {
        for (let inIdx = 0; inIdx < this.actor.weights[outIdx].length; inIdx++) {
          const perturbed = this.actor.weights.map((row) => [...row]);
          perturbed[outIdx][inIdx] += h;
          const aPerturbed = perturbed.map((row) => row.reduce((sum, w, i) => sum + w * s[i], 0));
          const qPerturbed = this.criticForward(this.critic, s, aPerturbed);
          const grad = (qPerturbed - qAtPred) / h;
          this.actor.weights[outIdx][inIdx] += this.actorLr * grad;
        }
      }
    }

    this.actorTarget.softUpdateFrom(this.actor, this.tau);
    this.criticTarget.softUpdateFrom(this.critic, this.tau);
  }
}
```

```cpp
#include <cmath>
#include <cstdint>
#include <vector>

// 固定シードの小さな乱数(再現できるように自前で用意する)
struct Rng {
    uint32_t s;
    explicit Rng(uint32_t seed) : s(seed) {}
    double next() {
        s = 1664525u * s + 1013904223u;
        return s / 4294967296.0;
    }
    double gauss() {  // Box-Muller法で標準正規分布にする
        double u = 1.0 - next(), v = next();
        return std::sqrt(-2.0 * std::log(u)) * std::cos(6.283185307179586 * v);
    }
};

// 状態(特徴ベクトル)を線形変換するだけの最小ネットワーク(説明用)
struct TinyLinearNet {
    std::vector<std::vector<double>> weights;
    TinyLinearNet(int n_in, int n_out) : weights(n_out, std::vector<double>(n_in, 0.0)) {}

    std::vector<double> forward(const std::vector<double>& x) const {
        std::vector<double> out(weights.size(), 0.0);
        for (size_t i = 0; i < weights.size(); i++)
            for (size_t j = 0; j < x.size(); j++) out[i] += weights[i][j] * x[j];
        return out;
    }
    TinyLinearNet clone() const {
        TinyLinearNet c(static_cast<int>(weights[0].size()), static_cast<int>(weights.size()));
        c.weights = weights;
        return c;
    }
    void soft_update_from(const TinyLinearNet& source, double tau) {
        for (size_t i = 0; i < weights.size(); i++)
            for (size_t j = 0; j < weights[i].size(); j++)
                weights[i][j] = tau * source.weights[i][j] + (1 - tau) * weights[i][j];
    }
};

struct Transition {
    std::vector<double> s, a;
    double r;
    std::vector<double> s_next;
    bool done;
};

class DDPGAgent {
public:
    TinyLinearNet actor, actor_target, critic, critic_target;

    DDPGAgent(int state_dim, int action_dim, double actor_lr = 0.001, double critic_lr = 0.001,
              double gamma = 0.99, double tau = 0.005, double noise_std = 0.1, uint32_t seed = 0)
        : actor(state_dim, action_dim), actor_target(actor.clone()),
          // Criticは状態+行動を連結した特徴を1つのQ値に線形写像する
          critic(state_dim + action_dim, 1), critic_target(critic.clone()),
          gamma_(gamma), tau_(tau), noise_std_(noise_std),
          actor_lr_(actor_lr), critic_lr_(critic_lr), rng_(seed) {}

    std::vector<double> select_action(const std::vector<double>& state, bool explore = true) {
        auto action = actor.forward(state);
        if (explore)
            for (auto& a : action) a += rng_.gauss() * noise_std_;
        return action;
    }

    void update(const std::vector<Transition>& batch) {
        for (const auto& tr : batch) {
            auto a_next_target = actor_target.forward(tr.s_next);
            double q_next_target = critic_forward(critic_target, tr.s_next, a_next_target);
            double y = tr.done ? tr.r : tr.r + gamma_ * q_next_target;

            double td_error = y - critic_forward(critic, tr.s, tr.a);
            std::vector<double> features = tr.s;
            features.insert(features.end(), tr.a.begin(), tr.a.end());
            for (size_t i = 0; i < features.size(); i++)
                critic.weights[0][i] += critic_lr_ * td_error * features[i];

            // Actor更新: Criticの評価を高める方向に行動出力をずらす(簡略化した勾配近似)
            auto a_pred = actor.forward(tr.s);
            double q_at_pred = critic_forward(critic, tr.s, a_pred);
            const double h = 1e-3;
            for (size_t out = 0; out < actor.weights.size(); out++)
                for (size_t in = 0; in < actor.weights[out].size(); in++) {
                    auto perturbed = actor.weights;
                    perturbed[out][in] += h;
                    std::vector<double> a_perturbed(perturbed.size(), 0.0);
                    for (size_t i = 0; i < perturbed.size(); i++)
                        for (size_t j = 0; j < tr.s.size(); j++)
                            a_perturbed[i] += perturbed[i][j] * tr.s[j];
                    double grad = (critic_forward(critic, tr.s, a_perturbed) - q_at_pred) / h;
                    actor.weights[out][in] += actor_lr_ * grad;
                }
        }
        actor_target.soft_update_from(actor, tau_);
        critic_target.soft_update_from(critic, tau_);
    }

private:
    double gamma_, tau_, noise_std_, actor_lr_, critic_lr_;
    Rng rng_;
    static double critic_forward(const TinyLinearNet& net, const std::vector<double>& state,
                                 const std::vector<double>& action) {
        std::vector<double> features = state;
        features.insert(features.end(), action.begin(), action.end());
        return net.forward(features)[0];
    }
};
```

```rust
// 固定シードの小さな乱数(再現できるように自前で用意する)
struct Rng { s: u32 }
impl Rng {
    fn new(seed: u32) -> Self {
        Rng { s: seed }
    }
    fn next(&mut self) -> f64 {
        self.s = self.s.wrapping_mul(1664525).wrapping_add(1013904223);
        self.s as f64 / 4294967296.0
    }
    fn gauss(&mut self) -> f64 {
        // Box-Muller法で標準正規分布にする
        let u = 1.0 - self.next();
        let v = self.next();
        (-2.0 * u.ln()).sqrt() * (6.283185307179586 * v).cos()
    }
}
// 状態(特徴ベクトル)を線形変換するだけの最小ネットワーク(説明用)
#[derive(Clone)]
struct TinyLinearNet {
    weights: Vec<Vec<f64>>,
}
impl TinyLinearNet {
    fn new(n_in: usize, n_out: usize) -> Self {
        TinyLinearNet { weights: vec![vec![0.0; n_in]; n_out] }
    }
    fn forward(&self, x: &[f64]) -> Vec<f64> {
        self.weights
            .iter()
            .map(|row| row.iter().zip(x).map(|(w, xi)| w * xi).sum())
            .collect()
    }
    fn soft_update_from(&mut self, source: &TinyLinearNet, tau: f64) {
        for i in 0..self.weights.len() {
            for j in 0..self.weights[i].len() {
                self.weights[i][j] = tau * source.weights[i][j] + (1.0 - tau) * self.weights[i][j];
            }
        }
    }
}
struct Transition {
    s: Vec<f64>, a: Vec<f64>, r: f64, s_next: Vec<f64>, done: bool,
}
struct DdpgAgent {
    actor: TinyLinearNet, actor_target: TinyLinearNet,
    critic: TinyLinearNet, critic_target: TinyLinearNet,
    gamma: f64, tau: f64, noise_std: f64, actor_lr: f64, critic_lr: f64,
    rng: Rng,
}
impl DdpgAgent {
    fn new(state_dim: usize, action_dim: usize) -> Self {
        let actor = TinyLinearNet::new(state_dim, action_dim);
        // Criticは状態+行動を連結した特徴を1つのQ値に線形写像する
        let critic = TinyLinearNet::new(state_dim + action_dim, 1);
        DdpgAgent {
            actor_target: actor.clone(),
            actor,
            critic_target: critic.clone(),
            critic,
            gamma: 0.99, tau: 0.005, noise_std: 0.1,
            actor_lr: 0.001, critic_lr: 0.001, rng: Rng::new(0),
        }
    }
    fn select_action(&mut self, state: &[f64], explore: bool) -> Vec<f64> {
        let mut action = self.actor.forward(state);
        if explore {
            for a in action.iter_mut() {
                *a += self.rng.gauss() * self.noise_std;
            }
        }
        action
    }
    fn critic_forward(net: &TinyLinearNet, state: &[f64], action: &[f64]) -> f64 {
        let features: Vec<f64> = state.iter().chain(action).cloned().collect();
        net.forward(&features)[0]
    }
    fn update(&mut self, batch: &[Transition]) {
        for tr in batch {
            let a_next_target = self.actor_target.forward(&tr.s_next);
            let q_next_target = Self::critic_forward(&self.critic_target, &tr.s_next, &a_next_target);
            let y = if tr.done { tr.r } else { tr.r + self.gamma * q_next_target };
            let td_error = y - Self::critic_forward(&self.critic, &tr.s, &tr.a);
            let features: Vec<f64> = tr.s.iter().chain(&tr.a).cloned().collect();
            for (i, f) in features.iter().enumerate() {
                self.critic.weights[0][i] += self.critic_lr * td_error * f;
            }
            // Actor更新: Criticの評価を高める方向に行動出力をずらす(簡略化した勾配近似)
            let a_pred = self.actor.forward(&tr.s);
            let q_at_pred = Self::critic_forward(&self.critic, &tr.s, &a_pred);
            let h = 1e-3;
            for out_idx in 0..self.actor.weights.len() {
                for in_idx in 0..self.actor.weights[out_idx].len() {
                    let mut perturbed = self.actor.weights.clone();
                    perturbed[out_idx][in_idx] += h;
                    let a_perturbed: Vec<f64> = perturbed
                        .iter()
                        .map(|row| row.iter().zip(&tr.s).map(|(w, xi)| w * xi).sum())
                        .collect();
                    let grad = (Self::critic_forward(&self.critic, &tr.s, &a_perturbed) - q_at_pred) / h;
                    self.actor.weights[out_idx][in_idx] += self.actor_lr * grad;
                }
            }
        }
        self.actor_target.soft_update_from(&self.actor.clone(), self.tau);
        self.critic_target.soft_update_from(&self.critic.clone(), self.tau);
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
    public double Gauss()  // Box-Muller法で標準正規分布にする
    {
        double u = 1.0 - Next(), v = Next();
        return Math.Sqrt(-2.0 * Math.Log(u)) * Math.Cos(6.283185307179586 * v);
    }
}
// 状態(特徴ベクトル)を線形変換するだけの最小ネットワーク(説明用)
class TinyLinearNet
{
    public double[][] Weights;
    public TinyLinearNet(int nIn, int nOut)
    {
        Weights = new double[nOut][];
        for (int i = 0; i < nOut; i++) Weights[i] = new double[nIn];
    }
    public double[] Forward(double[] x)
    {
        var outp = new double[Weights.Length];
        for (int i = 0; i < Weights.Length; i++)
            for (int j = 0; j < x.Length; j++) outp[i] += Weights[i][j] * x[j];
        return outp;
    }
    public TinyLinearNet Clone()
    {
        var c = new TinyLinearNet(Weights[0].Length, Weights.Length);
        for (int i = 0; i < Weights.Length; i++) c.Weights[i] = (double[])Weights[i].Clone();
        return c;
    }
    public void SoftUpdateFrom(TinyLinearNet source, double tau)
    {
        for (int i = 0; i < Weights.Length; i++)
            for (int j = 0; j < Weights[i].Length; j++)
                Weights[i][j] = tau * source.Weights[i][j] + (1 - tau) * Weights[i][j];
    }
}
class Transition
{
    public double[] S, A, SNext;
    public double R;
    public bool Done;
}
class DdpgAgent
{
    public TinyLinearNet Actor, ActorTarget, Critic, CriticTarget;
    private readonly double _actorLr, _criticLr, _gamma, _tau, _noiseStd;
    private readonly Rng _rng;
    public DdpgAgent(int stateDim, int actionDim, double actorLr = 0.001, double criticLr = 0.001,
                     double gamma = 0.99, double tau = 0.005, double noiseStd = 0.1, uint seed = 0)
    {
        Actor = new TinyLinearNet(stateDim, actionDim);
        ActorTarget = Actor.Clone();
        // Criticは状態+行動を連結した特徴を1つのQ値に線形写像する
        Critic = new TinyLinearNet(stateDim + actionDim, 1);
        CriticTarget = Critic.Clone();
        _actorLr = actorLr; _criticLr = criticLr; _gamma = gamma; _tau = tau;
        _noiseStd = noiseStd; _rng = new Rng(seed);
    }
    public double[] SelectAction(double[] state, bool explore = true)
    {
        var action = Actor.Forward(state);
        if (explore)
            for (int i = 0; i < action.Length; i++) action[i] += _rng.Gauss() * _noiseStd;
        return action;
    }
    static double CriticForward(TinyLinearNet net, double[] state, double[] action)
    {
        var features = new double[state.Length + action.Length];
        state.CopyTo(features, 0);
        action.CopyTo(features, state.Length);
        return net.Forward(features)[0];
    }
    public void Update(List<Transition> batch)
    {
        foreach (var tr in batch)
        {
            var aNextTarget = ActorTarget.Forward(tr.SNext);
            double qNextTarget = CriticForward(CriticTarget, tr.SNext, aNextTarget);
            double y = tr.Done ? tr.R : tr.R + _gamma * qNextTarget;
            double tdError = y - CriticForward(Critic, tr.S, tr.A);
            var features = new double[tr.S.Length + tr.A.Length];
            tr.S.CopyTo(features, 0);
            tr.A.CopyTo(features, tr.S.Length);
            for (int i = 0; i < features.Length; i++)
                Critic.Weights[0][i] += _criticLr * tdError * features[i];
            // Actor更新: Criticの評価を高める方向に行動出力をずらす(簡略化した勾配近似)
            var aPred = Actor.Forward(tr.S);
            double qAtPred = CriticForward(Critic, tr.S, aPred);
            const double h = 1e-3;
            for (int outIdx = 0; outIdx < Actor.Weights.Length; outIdx++)
                for (int inIdx = 0; inIdx < Actor.Weights[outIdx].Length; inIdx++)
                {
                    var perturbed = new double[Actor.Weights.Length][];
                    for (int i = 0; i < perturbed.Length; i++) perturbed[i] = (double[])Actor.Weights[i].Clone();
                    perturbed[outIdx][inIdx] += h;
                    var aPerturbed = new double[perturbed.Length];
                    for (int i = 0; i < perturbed.Length; i++)
                        for (int j = 0; j < tr.S.Length; j++)
                            aPerturbed[i] += perturbed[i][j] * tr.S[j];
                    double grad = (CriticForward(Critic, tr.S, aPerturbed) - qAtPred) / h;
                    Actor.Weights[outIdx][inIdx] += _actorLr * grad;
                }
        }
        ActorTarget.SoftUpdateFrom(Actor, _tau);
        CriticTarget.SoftUpdateFrom(Critic, _tau);
    }
}
```
