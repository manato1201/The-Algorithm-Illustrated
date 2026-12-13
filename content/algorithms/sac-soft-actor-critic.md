---
name: Soft Actor-Critic(SAC)
category: 強化学習
subcategory: 方策勾配法
complexity: O(1)(1ステップの勾配更新あたり、ネットワークの順伝播・逆伝播コストは別途)
summary: 報酬の最大化に加えて方策のエントロピーも同時に最大化する目的関数を導入し、探索と活用のバランスを自動調整しながら、off-policyで高いサンプル効率と学習の安定性を両立する連続行動空間向けActor-Critic手法。
---

## 概要

[DDPG](/algorithms/ddpg)は連続行動空間でoff-policyかつサンプル効率よく学習できる一方、決定論的な方策ゆえに探索が外部から加えるノイズに依存し、ハイパーパラメータへの敏感さや学習の不安定さが実務上の課題として指摘されてきた。Soft Actor-Critic(SAC)は、Haarnojaらが2018年に提案した手法で、通常の「期待報酬の最大化」という目的に、**方策のエントロピー(行動選択のランダムさ)を最大化する項を加えた「最大エントロピー強化学習」**の枠組みに基づく。方策は「高い報酬を得つつ、できるだけランダムであり続けよ」という2つの目的を同時に追求するように学習され、この結果、探索のために手作業でノイズの大きさを調整する必要がなくなり、**探索と活用のバランスがエントロピー項の重みを通じて自動的に(理想的には自動調整さえされて)決まる**。DDPGの安定化技法(経験再生、ターゲットネットワーク)を引き継ぎつつ、確率的な方策とエントロピー正則化によって、多くの連続制御ベンチマークでDDPGより高い性能と安定性を示すことが報告されている。

## 仕組み

1. **最大エントロピー目的関数**を定義する。通常の期待累積報酬に、各状態での方策のエントロピー`H(π(・|s))`を重み`α`(温度パラメータ)倍して加えたものを最大化する:
   `J(π) = E[ Σ_t γ^t ( r_t + α・H(π(・|s_t)) ) ]`
   `α`が大きいほど「ランダムであること」自体の価値が高くなり、方策はより広く探索するようになる
2. **ソフトQ関数**(2つのCriticネットワーク`Q_1`, `Q_2`、[Double Q学習](/algorithms/double-q-learning)と同様に過大評価バイアスを緩和するため2つ用意する)のターゲットを、エントロピー項を含めた形で計算する:
   `y = r + γ・(1-done)・( min(Q_1'(s',a'), Q_2'(s',a')) - α・log π(a'|s') )`
   ここで`a'`は次状態`s'`で現在の方策`π`からサンプルした行動。`-α・log π(a'|s')`が「その行動を選ぶことの意外性(エントロピー由来の報酬)」を表す
3. **Criticの更新**: 2つのQネットワークそれぞれについて、ターゲット`y`との平均二乗誤差を最小化するように更新する: `L(θ_i) = E[(y - Q_i(s,a;θ_i))^2]`(i=1,2)
4. **Actor(方策)の更新**: 方策`π(・|s;φ)`から**再パラメータ化トリック**(`a = tanh(μ_φ(s) + σ_φ(s)・ε)`、`ε`は標準正規分布からのノイズ)を使って行動をサンプルし、以下を最大化するように方策パラメータ`φ`を更新する:
   `J(φ) = E[ min(Q_1(s,a), Q_2(s,a)) - α・log π(a|s;φ) ]`
   これは「2つのCriticのうち小さい方の評価を高く保ちつつ、方策のエントロピー(ランダムさ)も高く保つ」という2つの力のバランスを取る更新であり、再パラメータ化トリックによって行動のサンプリングを通しても勾配を逆伝播できる
5. **温度パラメータ`α`の自動調整(オプションだが実務ではほぼ標準)**: 目標エントロピー`H_target`(典型的には行動次元数にマイナスを付けた値)を設定し、実際の方策のエントロピーがこの目標に近づくように`α`自体を勾配降下で調整する:
   `L(α) = E[ -α・(log π(a|s) + H_target) ]`
   これにより学習の進行に応じて探索の強さ(エントロピーの重み)が自動的に増減し、`α`を手動でチューニングする必要がなくなる
6. **ターゲットネットワークのソフト更新**: DDPGと同様、`Q_1'`・`Q_2'`を毎ステップ小さな割合`τ`だけオンラインのCriticに追従させる: `θ_i' ← τθ_i + (1-τ)θ_i'`
7. リプレイバッファからミニバッチをサンプルしながら2〜6を繰り返す

## 特性・トレードオフ

- **確率的方策による探索の自動化**: DDPGは決定論的方策に外部ノイズを加えて探索するが、SACは方策自体が確率分布であり、エントロピー最大化という目的関数の一部として探索の強さが学習過程に組み込まれている。探索率やノイズの大きさを手作業で減衰させるスケジュールを設計する必要が(温度自動調整を使えば)ほぼなくなる
- **2つのCriticによる過大評価バイアスの緩和**: [Double Q学習](/algorithms/double-q-learning)や[DQN](/algorithms/dqn-deep-q-network)系の発展形(TD3)と同じ発想で、2つの独立したQネットワークの最小値をターゲット計算に使うことで、単一のCriticを使う場合に生じやすい価値の過大評価を抑える
- **off-policyによる高いサンプル効率**: リプレイバッファに蓄積した過去のデータを繰り返し使って学習できるため、[PPO](/algorithms/ppo)や[TRPO](/algorithms/trpo)のようなon-policy手法に比べて、同じ性能に到達するまでに必要な環境とのやり取り(サンプル数)が少なくて済むことが多い
- **エントロピー項の設計とタスク依存性**: 温度`α`の自動調整によって多くのタスクでロバストに機能するが、報酬のスケールが極端なタスクや、報酬が非常に疎なタスクでは目標エントロピーの設定や報酬のスケーリングに注意が必要になる場合がある
- **使いどころ**: ロボット制御・連続行動空間のシミュレーション環境における深層強化学習の事実上の標準的選択肢の一つ、探索の自動調整が重要な実世界に近いタスク、[DDPG](/algorithms/ddpg)や[TD3]の弱点(探索の手動調整、過大評価バイアス)を克服した発展形としての位置づけを学ぶ教材

## 実装例

```python
import math
import random

class TinyLinearNet:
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


class SACAgent:
    """ガウス方策 + 2つのCritic + 自動温度調整を単純化した最小実装(1次元行動を想定)。"""

    def __init__(self, state_dim: int, gamma: float = 0.99, tau: float = 0.005,
                 actor_lr: float = 0.001, critic_lr: float = 0.001, alpha_lr: float = 0.001,
                 target_entropy: float = -1.0):
        self.mean_net = TinyLinearNet(state_dim, 1)
        self.log_std_net = TinyLinearNet(state_dim, 1)

        self.critic1 = TinyLinearNet(state_dim + 1, 1)
        self.critic2 = TinyLinearNet(state_dim + 1, 1)
        self.critic1_target = self.critic1.clone()
        self.critic2_target = self.critic2.clone()

        self.log_alpha = 0.0  # alpha = exp(log_alpha)
        self.target_entropy = target_entropy

        self.gamma, self.tau = gamma, tau
        self.actor_lr, self.critic_lr, self.alpha_lr = actor_lr, critic_lr, alpha_lr

    @property
    def alpha(self) -> float:
        return math.exp(self.log_alpha)

    def sample_action(self, state: list[float]) -> tuple[float, float]:
        """再パラメータ化トリックで行動とlog確率をサンプルする。"""
        mean = self.mean_net.forward(state)[0]
        log_std = self.log_std_net.forward(state)[0]
        std = math.exp(max(min(log_std, 2.0), -5.0))

        eps = random.gauss(0, 1)
        pre_tanh = mean + std * eps
        action = math.tanh(pre_tanh)

        # tanh変換を含むガウス分布のlog確率(ヤコビアン補正込み)
        log_prob = -0.5 * (eps ** 2 + math.log(2 * math.pi)) - math.log(std)
        log_prob -= math.log(max(1 - action ** 2, 1e-6))
        return action, log_prob

    def update(self, batch: list[tuple]) -> None:
        for s, a, r, s_next, done in batch:
            a_next, log_pi_next = self.sample_action(s_next)
            q1_next = self.critic1_target.forward(s_next + [a_next])[0]
            q2_next = self.critic2_target.forward(s_next + [a_next])[0]
            min_q_next = min(q1_next, q2_next) - self.alpha * log_pi_next
            y = r if done else r + self.gamma * min_q_next

            for critic in (self.critic1, self.critic2):
                q_pred = critic.forward(s + [a])[0]
                td_error = y - q_pred
                for i, f in enumerate(s + [a]):
                    critic.weights[0][i] += self.critic_lr * td_error * f

            # Actor更新: min(Q1,Q2) - alpha*log_pi を高める方向へ(数値勾配による簡略化)
            a_new, log_pi_new = self.sample_action(s)
            q1_new = self.critic1.forward(s + [a_new])[0]
            q2_new = self.critic2.forward(s + [a_new])[0]
            objective = min(q1_new, q2_new) - self.alpha * log_pi_new

            h = 1e-3
            for i in range(len(self.mean_net.weights[0])):
                perturbed = [row[:] for row in self.mean_net.weights]
                perturbed[0][i] += h
                mean_p = sum(w * xi for w, xi in zip(perturbed[0], s))
                a_p = math.tanh(mean_p)
                q_p = min(self.critic1.forward(s + [a_p])[0], self.critic2.forward(s + [a_p])[0])
                grad = (q_p - objective) / h
                self.mean_net.weights[0][i] += self.actor_lr * grad

            # 温度alphaの自動調整
            alpha_loss_grad = -(log_pi_new + self.target_entropy)
            self.log_alpha += self.alpha_lr * alpha_loss_grad

        self.critic1_target.soft_update_from(self.critic1, self.tau)
        self.critic2_target.soft_update_from(self.critic2, self.tau)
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

type Transition = { s: number[]; a: number; r: number; sNext: number[]; done: boolean };

class SACAgent {
  meanNet: TinyLinearNet;
  logStdNet: TinyLinearNet;
  critic1: TinyLinearNet;
  critic2: TinyLinearNet;
  critic1Target: TinyLinearNet;
  critic2Target: TinyLinearNet;
  logAlpha = 0;

  constructor(
    stateDim: number,
    private gamma = 0.99,
    private tau = 0.005,
    private actorLr = 0.001,
    private criticLr = 0.001,
    private alphaLr = 0.001,
    private targetEntropy = -1.0,
  ) {
    this.meanNet = new TinyLinearNet(stateDim, 1);
    this.logStdNet = new TinyLinearNet(stateDim, 1);
    this.critic1 = new TinyLinearNet(stateDim + 1, 1);
    this.critic2 = new TinyLinearNet(stateDim + 1, 1);
    this.critic1Target = this.critic1.clone();
    this.critic2Target = this.critic2.clone();
  }

  get alpha(): number {
    return Math.exp(this.logAlpha);
  }

  sampleAction(state: number[], gauss: () => number = () => (Math.random() - 0.5) * 2): [number, number] {
    const mean = this.meanNet.forward(state)[0];
    const logStd = this.logStdNet.forward(state)[0];
    const std = Math.exp(Math.max(Math.min(logStd, 2), -5));

    const eps = gauss();
    const preTanh = mean + std * eps;
    const action = Math.tanh(preTanh);

    let logProb = -0.5 * (eps * eps + Math.log(2 * Math.PI)) - Math.log(std);
    logProb -= Math.log(Math.max(1 - action * action, 1e-6));
    return [action, logProb];
  }

  update(batch: Transition[]): void {
    for (const { s, a, r, sNext, done } of batch) {
      const [aNext, logPiNext] = this.sampleAction(sNext);
      const q1Next = this.critic1Target.forward([...sNext, aNext])[0];
      const q2Next = this.critic2Target.forward([...sNext, aNext])[0];
      const minQNext = Math.min(q1Next, q2Next) - this.alpha * logPiNext;
      const y = done ? r : r + this.gamma * minQNext;

      for (const critic of [this.critic1, this.critic2]) {
        const features = [...s, a];
        const qPred = critic.forward(features)[0];
        const tdError = y - qPred;
        for (let i = 0; i < features.length; i++) {
          critic.weights[0][i] += this.criticLr * tdError * features[i];
        }
      }

      // Actor更新: min(Q1,Q2) - alpha*log_pi を高める方向へ(数値勾配による簡略化)
      const [aNew, logPiNew] = this.sampleAction(s);
      const q1New = this.critic1.forward([...s, aNew])[0];
      const q2New = this.critic2.forward([...s, aNew])[0];
      const objective = Math.min(q1New, q2New) - this.alpha * logPiNew;

      const h = 1e-3;
      for (let i = 0; i < this.meanNet.weights[0].length; i++) {
        const perturbed = this.meanNet.weights.map((row) => [...row]);
        perturbed[0][i] += h;
        const meanP = perturbed[0].reduce((sum, w, k) => sum + w * s[k], 0);
        const aP = Math.tanh(meanP);
        const qP = Math.min(
          this.critic1.forward([...s, aP])[0],
          this.critic2.forward([...s, aP])[0],
        );
        const grad = (qP - objective) / h;
        this.meanNet.weights[0][i] += this.actorLr * grad;
      }

      // 温度alphaの自動調整
      const alphaLossGrad = -(logPiNew + this.targetEntropy);
      this.logAlpha += this.alphaLr * alphaLossGrad;
    }

    this.critic1Target.softUpdateFrom(this.critic1, this.tau);
    this.critic2Target.softUpdateFrom(this.critic2, this.tau);
  }
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <utility>
#include <vector>
struct TinyLinearNet {
    std::vector<std::vector<double>> weights;
    TinyLinearNet(int n_in, int n_out) : weights(n_out, std::vector<double>(n_in, 0.0)) {}
    std::vector<double> forward(const std::vector<double>& x) const {
        std::vector<double> out;
        for (const auto& row : weights) {
            double sum = 0.0;
            for (size_t i = 0; i < row.size(); i++) sum += row[i] * x[i];
            out.push_back(sum);
        }
        return out;
    }
    TinyLinearNet clone() const {
        TinyLinearNet c((int)weights[0].size(), (int)weights.size());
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
    std::vector<double> s;
    double a, r;
    std::vector<double> s_next;
    bool done;
};
// ガウス方策 + 2つのCritic + 自動温度調整を単純化した最小実装(1次元行動を想定)
struct SACAgent {
    TinyLinearNet mean_net, log_std_net, critic1, critic2, critic1_target, critic2_target;
    double log_alpha = 0.0;  // alpha = exp(log_alpha)
    double gamma, tau, actor_lr, critic_lr, alpha_lr, target_entropy;
    uint32_t rng_state;  // 固定シードの自前乱数(LCG)で再現できるようにする
    SACAgent(int state_dim, double gamma_ = 0.99, double tau_ = 0.005,
             double actor_lr_ = 0.001, double critic_lr_ = 0.001, double alpha_lr_ = 0.001,
             double target_entropy_ = -1.0, uint32_t seed = 0)
        : mean_net(state_dim, 1), log_std_net(state_dim, 1),
          critic1(state_dim + 1, 1), critic2(state_dim + 1, 1),
          critic1_target(critic1.clone()), critic2_target(critic2.clone()),
          gamma(gamma_), tau(tau_), actor_lr(actor_lr_), critic_lr(critic_lr_),
          alpha_lr(alpha_lr_), target_entropy(target_entropy_), rng_state(seed) {}
    double alpha() const { return std::exp(log_alpha); }
    double uniform() {
        rng_state = rng_state * 1664525u + 1013904223u;
        return rng_state / 4294967296.0;
    }
    double gauss() {  // Box-Muller法で標準正規乱数を作る
        return std::sqrt(-2 * std::log(uniform() + 1e-12)) *
               std::cos(2 * 3.141592653589793 * uniform());
    }
    // 再パラメータ化トリックで行動とlog確率をサンプルする
    std::pair<double, double> sample_action(const std::vector<double>& state) {
        double mean = mean_net.forward(state)[0];
        double log_std = log_std_net.forward(state)[0];
        double std_dev = std::exp(std::max(std::min(log_std, 2.0), -5.0));
        double eps = gauss();
        double action = std::tanh(mean + std_dev * eps);
        // tanh変換を含むガウス分布のlog確率(ヤコビアン補正込み)
        double log_prob = -0.5 * (eps * eps + std::log(2 * 3.141592653589793)) - std::log(std_dev);
        log_prob -= std::log(std::max(1 - action * action, 1e-6));
        return {action, log_prob};
    }
    void update(const std::vector<Transition>& batch) {
        for (const auto& tr : batch) {
            auto [a_next, log_pi_next] = sample_action(tr.s_next);
            std::vector<double> next_feat = tr.s_next;
            next_feat.push_back(a_next);
            double min_q_next = std::min(critic1_target.forward(next_feat)[0],
                                         critic2_target.forward(next_feat)[0]) -
                                alpha() * log_pi_next;
            double y = tr.done ? tr.r : tr.r + gamma * min_q_next;
            std::vector<double> feat = tr.s;
            feat.push_back(tr.a);
            for (TinyLinearNet* critic : {&critic1, &critic2}) {
                double td_error = y - critic->forward(feat)[0];
                for (size_t i = 0; i < feat.size(); i++)
                    critic->weights[0][i] += critic_lr * td_error * feat[i];
            }
            // Actor更新: min(Q1,Q2) - alpha*log_pi を高める方向へ(数値勾配による簡略化)
            auto [a_new, log_pi_new] = sample_action(tr.s);
            std::vector<double> new_feat = tr.s;
            new_feat.push_back(a_new);
            double objective = std::min(critic1.forward(new_feat)[0],
                                        critic2.forward(new_feat)[0]) -
                               alpha() * log_pi_new;
            const double h = 1e-3;
            for (size_t i = 0; i < mean_net.weights[0].size(); i++) {
                auto perturbed = mean_net.weights;
                perturbed[0][i] += h;
                double mean_p = 0.0;
                for (size_t k = 0; k < tr.s.size(); k++) mean_p += perturbed[0][k] * tr.s[k];
                std::vector<double> p_feat = tr.s;
                p_feat.push_back(std::tanh(mean_p));
                double q_p = std::min(critic1.forward(p_feat)[0], critic2.forward(p_feat)[0]);
                mean_net.weights[0][i] += actor_lr * (q_p - objective) / h;
            }
            // 温度alphaの自動調整
            log_alpha += alpha_lr * (-(log_pi_new + target_entropy));
        }
        critic1_target.soft_update_from(critic1, tau);
        critic2_target.soft_update_from(critic2, tau);
    }
};
```

```rust
struct TinyLinearNet { weights: Vec<Vec<f64>> }
impl TinyLinearNet {
    fn new(n_in: usize, n_out: usize) -> Self {
        TinyLinearNet { weights: vec![vec![0.0; n_in]; n_out] }
    }
    fn forward(&self, x: &[f64]) -> Vec<f64> {
        self.weights.iter().map(|row| row.iter().zip(x).map(|(w, xi)| w * xi).sum()).collect()
    }
    fn clone_net(&self) -> TinyLinearNet {
        TinyLinearNet { weights: self.weights.clone() }
    }
    fn soft_update_from(&mut self, source: &TinyLinearNet, tau: f64) {
        for i in 0..self.weights.len() {
            for j in 0..self.weights[i].len() {
                self.weights[i][j] = tau * source.weights[i][j] + (1.0 - tau) * self.weights[i][j];
            }
        }
    }
}
struct Transition { s: Vec<f64>, a: f64, r: f64, s_next: Vec<f64>, done: bool }
// ガウス方策 + 2つのCritic + 自動温度調整を単純化した最小実装(1次元行動を想定)
struct SacAgent {
    mean_net: TinyLinearNet, log_std_net: TinyLinearNet,
    critic1: TinyLinearNet, critic2: TinyLinearNet,
    critic1_target: TinyLinearNet, critic2_target: TinyLinearNet,
    log_alpha: f64, // alpha = exp(log_alpha)
    gamma: f64, tau: f64,
    actor_lr: f64, critic_lr: f64, alpha_lr: f64,
    target_entropy: f64,
    rng_state: u32, // 固定シードの自前乱数(LCG)
}
impl SacAgent {
    fn new(state_dim: usize) -> Self {
        let critic1 = TinyLinearNet::new(state_dim + 1, 1);
        let critic2 = TinyLinearNet::new(state_dim + 1, 1);
        SacAgent {
            mean_net: TinyLinearNet::new(state_dim, 1),
            log_std_net: TinyLinearNet::new(state_dim, 1),
            critic1_target: critic1.clone_net(),
            critic2_target: critic2.clone_net(),
            critic1, critic2,
            log_alpha: 0.0, gamma: 0.99, tau: 0.005,
            actor_lr: 0.001, critic_lr: 0.001, alpha_lr: 0.001,
            target_entropy: -1.0, rng_state: 0,
        }
    }
    fn alpha(&self) -> f64 { self.log_alpha.exp() }
    fn uniform(&mut self) -> f64 {
        self.rng_state = self.rng_state.wrapping_mul(1664525).wrapping_add(1013904223);
        self.rng_state as f64 / 4294967296.0
    }
    fn gauss(&mut self) -> f64 {
        // Box-Muller法で標準正規乱数を作る
        (-2.0 * (self.uniform() + 1e-12).ln()).sqrt()
            * (2.0 * std::f64::consts::PI * self.uniform()).cos()
    }
    // 再パラメータ化トリックで行動とlog確率をサンプルする
    fn sample_action(&mut self, state: &[f64]) -> (f64, f64) {
        let mean = self.mean_net.forward(state)[0];
        let log_std = self.log_std_net.forward(state)[0];
        let std_dev = log_std.min(2.0).max(-5.0).exp();
        let eps = self.gauss();
        let action = (mean + std_dev * eps).tanh();
        // tanh変換を含むガウス分布のlog確率(ヤコビアン補正込み)
        let mut log_prob = -0.5 * (eps * eps + (2.0 * std::f64::consts::PI).ln()) - std_dev.ln();
        log_prob -= (1.0 - action * action).max(1e-6).ln();
        (action, log_prob)
    }
    fn update(&mut self, batch: &[Transition]) {
        for tr in batch {
            let (a_next, log_pi_next) = self.sample_action(&tr.s_next);
            let mut next_feat = tr.s_next.clone();
            next_feat.push(a_next);
            let min_q_next = self.critic1_target.forward(&next_feat)[0]
                .min(self.critic2_target.forward(&next_feat)[0]) - self.alpha() * log_pi_next;
            let y = if tr.done { tr.r } else { tr.r + self.gamma * min_q_next };
            let mut feat = tr.s.clone();
            feat.push(tr.a);
            for critic in [&mut self.critic1, &mut self.critic2] {
                let td_error = y - critic.forward(&feat)[0];
                for i in 0..feat.len() {
                    critic.weights[0][i] += self.critic_lr * td_error * feat[i];
                }
            }
            // Actor更新: min(Q1,Q2) - alpha*log_pi を高める方向へ(数値勾配による簡略化)
            let (a_new, log_pi_new) = self.sample_action(&tr.s);
            let mut new_feat = tr.s.clone();
            new_feat.push(a_new);
            let objective = self.critic1.forward(&new_feat)[0]
                .min(self.critic2.forward(&new_feat)[0]) - self.alpha() * log_pi_new;
            let h = 1e-3;
            for i in 0..self.mean_net.weights[0].len() {
                let mut perturbed = self.mean_net.weights.clone();
                perturbed[0][i] += h;
                let mean_p: f64 = perturbed[0].iter().zip(&tr.s).map(|(w, xi)| w * xi).sum();
                let mut p_feat = tr.s.clone();
                p_feat.push(mean_p.tanh());
                let q_p = self.critic1.forward(&p_feat)[0].min(self.critic2.forward(&p_feat)[0]);
                self.mean_net.weights[0][i] += self.actor_lr * (q_p - objective) / h;
            }
            // 温度alphaの自動調整
            self.log_alpha += self.alpha_lr * (-(log_pi_new + self.target_entropy));
        }
        let (c1, c2, tau) = (self.critic1.clone_net(), self.critic2.clone_net(), self.tau);
        self.critic1_target.soft_update_from(&c1, tau);
        self.critic2_target.soft_update_from(&c2, tau);
    }
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;
class TinyLinearNet
{
    public double[][] Weights;
    public TinyLinearNet(int nIn, int nOut)
    {
        Weights = Enumerable.Range(0, nOut).Select(_ => new double[nIn]).ToArray();
    }
    public double[] Forward(double[] x) =>
        Weights.Select(row => row.Zip(x, (w, xi) => w * xi).Sum()).ToArray();
    public TinyLinearNet Clone()
    {
        var c = new TinyLinearNet(Weights[0].Length, Weights.Length);
        c.Weights = Weights.Select(row => (double[])row.Clone()).ToArray();
        return c;
    }
    public void SoftUpdateFrom(TinyLinearNet source, double tau)
    {
        for (int i = 0; i < Weights.Length; i++)
            for (int j = 0; j < Weights[i].Length; j++)
                Weights[i][j] = tau * source.Weights[i][j] + (1 - tau) * Weights[i][j];
    }
}
// ガウス方策 + 2つのCritic + 自動温度調整を単純化した最小実装(1次元行動を想定)
class SACAgent
{
    public TinyLinearNet MeanNet, LogStdNet, Critic1, Critic2, Critic1Target, Critic2Target;
    public double LogAlpha = 0.0; // alpha = exp(LogAlpha)
    private readonly double _gamma, _tau, _actorLr, _criticLr, _alphaLr, _targetEntropy;
    private uint _rngState; // 固定シードの自前乱数(LCG)で再現できるようにする
    public SACAgent(int stateDim, double gamma = 0.99, double tau = 0.005,
        double actorLr = 0.001, double criticLr = 0.001, double alphaLr = 0.001,
        double targetEntropy = -1.0, uint seed = 0)
    {
        MeanNet = new TinyLinearNet(stateDim, 1);
        LogStdNet = new TinyLinearNet(stateDim, 1);
        Critic1 = new TinyLinearNet(stateDim + 1, 1);
        Critic2 = new TinyLinearNet(stateDim + 1, 1);
        Critic1Target = Critic1.Clone();
        Critic2Target = Critic2.Clone();
        _gamma = gamma; _tau = tau; _actorLr = actorLr;
        _criticLr = criticLr; _alphaLr = alphaLr; _targetEntropy = targetEntropy;
        _rngState = seed;
    }
    public double Alpha => Math.Exp(LogAlpha);
    private double Uniform()
    {
        _rngState = _rngState * 1664525u + 1013904223u;
        return _rngState / 4294967296.0;
    }
    private double Gauss() => // Box-Muller法で標準正規乱数を作る
        Math.Sqrt(-2 * Math.Log(Uniform() + 1e-12)) * Math.Cos(2 * Math.PI * Uniform());
    // 再パラメータ化トリックで行動とlog確率をサンプルする
    public (double action, double logProb) SampleAction(double[] state)
    {
        double mean = MeanNet.Forward(state)[0];
        double logStd = LogStdNet.Forward(state)[0];
        double std = Math.Exp(Math.Max(Math.Min(logStd, 2.0), -5.0));
        double eps = Gauss();
        double action = Math.Tanh(mean + std * eps);
        // tanh変換を含むガウス分布のlog確率(ヤコビアン補正込み)
        double logProb = -0.5 * (eps * eps + Math.Log(2 * Math.PI)) - Math.Log(std);
        logProb -= Math.Log(Math.Max(1 - action * action, 1e-6));
        return (action, logProb);
    }
    public void Update(List<(double[] s, double a, double r, double[] sNext, bool done)> batch)
    {
        foreach (var (s, a, r, sNext, done) in batch)
        {
            var (aNext, logPiNext) = SampleAction(sNext);
            double[] nextFeat = sNext.Append(aNext).ToArray();
            double minQNext = Math.Min(Critic1Target.Forward(nextFeat)[0],
                                       Critic2Target.Forward(nextFeat)[0]) - Alpha * logPiNext;
            double y = done ? r : r + _gamma * minQNext;
            double[] feat = s.Append(a).ToArray();
            foreach (var critic in new[] { Critic1, Critic2 })
            {
                double tdError = y - critic.Forward(feat)[0];
                for (int i = 0; i < feat.Length; i++)
                    critic.Weights[0][i] += _criticLr * tdError * feat[i];
            }
            // Actor更新: min(Q1,Q2) - alpha*log_pi を高める方向へ(数値勾配による簡略化)
            var (aNew, logPiNew) = SampleAction(s);
            double[] newFeat = s.Append(aNew).ToArray();
            double objective = Math.Min(Critic1.Forward(newFeat)[0],
                                        Critic2.Forward(newFeat)[0]) - Alpha * logPiNew;
            const double h = 1e-3;
            for (int i = 0; i < MeanNet.Weights[0].Length; i++)
            {
                double[][] perturbed = MeanNet.Weights.Select(row => (double[])row.Clone()).ToArray();
                perturbed[0][i] += h;
                double meanP = perturbed[0].Zip(s, (w, xi) => w * xi).Sum();
                double[] pFeat = s.Append(Math.Tanh(meanP)).ToArray();
                double qP = Math.Min(Critic1.Forward(pFeat)[0], Critic2.Forward(pFeat)[0]);
                MeanNet.Weights[0][i] += _actorLr * (qP - objective) / h;
            }
            // 温度alphaの自動調整
            LogAlpha += _alphaLr * (-(logPiNew + _targetEntropy));
        }
        Critic1Target.SoftUpdateFrom(Critic1, _tau);
        Critic2Target.SoftUpdateFrom(Critic2, _tau);
    }
}
```
