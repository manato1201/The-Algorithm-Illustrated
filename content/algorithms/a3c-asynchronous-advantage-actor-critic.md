---
name: A3C(Asynchronous Advantage Actor-Critic)
category: 強化学習
subcategory: 方策勾配法
complexity: O(1)(ワーカー1体・1ステップの更新あたり、ワーカー数分だけ並列に発生)
summary: 複数のワーカーが並列に異なる環境のコピーで経験を集め、非同期にグローバルなネットワークを更新することで、リプレイバッファなしにオンポリシーのデータ相関を解消するActor-Critic手法。
---

## 概要

[DQN](/algorithms/dqn-deep-q-network)が経験再生によって時系列データの相関を断ち切ったのに対し、方策勾配法は本質的にオンポリシー([SARSA](/algorithms/sarsa)と同様、集めたデータをそのまま使わないと理論的な整合性が崩れやすい)であるため、同じ発想のリプレイバッファをそのまま使いにくいという課題があった。A3C(Asynchronous Advantage Actor-Critic)は、2016年にDeepMindが提案した手法で、この課題に別の角度から取り組む——**単一の環境で経験を貯めるのではなく、複数のワーカー(スレッド)がそれぞれ独立した環境のコピーの中で並行してエピソードを進め、非同期にグローバルなネットワークのパラメータを更新する**。同時に多数の異なる状況を経験することで、1本の軌跡だけでは避けられない時系列相関を、複数の独立した軌跡を混ぜ合わせることで解消する。各ワーカーは[Actor-Critic法](/algorithms/actor-critic)と同様にActor(方策)とCriticの両方を持ち、アドバンテージ`A(s,a) = Q(s,a) - V(s)`を学習信号として使う点は、後に同期版として整理される[A2C](/algorithms/a2c)と共通している。

## 仕組み

1. パラメータ`θ`(Actor)・`w`(Critic、あるいは共有ネットワークとして`θ`に統合されることも多い)を持つ**グローバルなネットワーク**を1つ用意する
2. グローバルネットワークのパラメータをコピーした**ローカルネットワーク**を持つワーカーを複数(CPUコア数程度)並列に起動し、それぞれ独立した環境のインスタンスと相互作用させる
3. 各ワーカーは、現在のローカルネットワークのパラメータを使って一定ステップ数(`t_max`、例えば5〜20ステップ)分だけ環境を進め、軌跡`(s_t,a_t,r_t)`を集める(エピソードの途中で打ち切ってよい)
4. 集めた軌跡について、[A2C](/algorithms/a2c)と同様に各時刻の**アドバンテージ**を計算する。1ステップのTD誤差ではなく、`t_max`ステップ分の割引報酬和とCriticのブートストラップを組み合わせたN-step収益を使うのが典型的:
   `A_t = (Σ_{k=0}^{n-1} γ^k r_{t+k}) + γ^n・V_w(s_{t+n}) - V_w(s_t)`
5. アドバンテージを使ってActorとCriticそれぞれの**勾配をローカルネットワーク上で計算する**(グローバルネットワークのパラメータではなく、その時点でワーカーが使っていたローカルのパラメータに対する勾配であることに注意)
6. 計算した勾配を**グローバルネットワークに非同期に(ロックなしで)適用する**。複数のワーカーがほぼ同時にグローバルパラメータを更新することがあり、他のワーカーの更新を待たない(ここが「非同期」と呼ばれる所以)
7. 更新後、ワーカーは最新のグローバルパラメータを自分のローカルネットワークに再度コピーし、3に戻って次のロールアウトを開始する。全ワーカーがこれを独立に繰り返す

## 特性・トレードオフ

- **非同期更新によるデータ相関の解消**: 複数の環境インスタンスが同時に異なる状況を経験しているため、グローバルネットワークに届く勾配は、単一の環境の時系列相関に強く依存しない。これはDQNの経験再生と同じ問題を、リプレイバッファを使わずに解決する別解であり、オンポリシーの方策勾配法とリプレイバッファの相性の悪さを回避できる
- **「非同期」であることの功罪**: 複数のワーカーが古いパラメータに基づいて計算した勾配を、ロックなしでグローバルネットワークに適用する(Hogwild!スタイルの更新)ため、ある勾配が計算された時点と適用される時点でグローバルパラメータが他のワーカーによって既に変わっている「非同一性(staleness)」が生じる。実用上はこれが大きな問題になることは少ないとされるが、更新の再現性やデバッグのしやすさという点ではGPUでの同期バッチ処理に劣る
- **A2Cへの整理**: 後にOpenAIの実装・報告により、非同期性そのものは性能向上に本質的な寄与をしておらず、複数環境のロールアウトを**同期的に**まとめてバッチ更新する[A2C](/algorithms/a2c)でも同等以上の性能が得られることが示された。A2CはGPU上でのバッチ処理と相性が良く実装も単純なため、以後はA3Cよりも同期版のA2Cが標準的な実装として選ばれることが多くなった
- **使いどころ**: CPUコアを多数使える環境でGPUバッチ処理よりもCPU並列のスループットを活かしたい場合、経験再生を使いにくいオンポリシー手法において多様なデータを確保したい場合。教育的には、[A2C](/algorithms/a2c)がなぜ「Aが2つ(Advantage, Actor-Critic)」の名前で同期版として整理されたのかを理解するための歴史的な前提として位置づけられる

## 使うときの注意

- t_maxで打ち切った先はCriticの推定値で補うため、Criticが未熟だとN-step収益ごとぶれる
- ワーカーはCPUコア数程度が前提の設計で、GPUバッチ処理が主の環境では非同期更新の利点が出にくい
- ロックなし更新のため、同じ条件で再実行しても更新の順序が変わり、学習結果を再現しにくい

## 実装例

グローバルパラメータを共有し、各ワーカーがロールアウトを集めてアドバンテージで勾配を計算し、ロックなしで直接グローバルパラメータへ加算する非同期更新の骨格を示す(実運用ではマルチプロセス・共有メモリでの実装が必要だが、ここでは非同期更新の考え方が伝わる単純化した形にしている)。

```python
import math
import random
import threading

def softmax(scores: list[float]) -> list[float]:
    m = max(scores)
    exps = [math.exp(s - m) for s in scores]
    total = sum(exps)
    return [e / total for e in exps]


class GlobalNetwork:
    """Actor(theta)とCritic(v)のグローバルパラメータ。複数ワーカーから非同期に更新される。"""

    def __init__(self, n_states: int, n_actions: int):
        self.theta = [[0.0] * n_actions for _ in range(n_states)]
        self.v = [0.0] * n_states
        self.lock = threading.Lock()  # 実運用では省略/緩和されることもある「非同期」の名の通り

    def snapshot(self) -> tuple[list[list[float]], list[float]]:
        with self.lock:
            return [row[:] for row in self.theta], self.v[:]

    def apply_gradients(
        self,
        theta_grad: list[list[float]],
        v_grad: list[float],
        alpha: float,
        beta: float,
    ) -> None:
        # ロックの粒度を最小限にし、他のワーカーの更新をブロックしないようにする
        with self.lock:
            for s, row in enumerate(theta_grad):
                for a, g in enumerate(row):
                    self.theta[s][a] += alpha * g
            for s, g in enumerate(v_grad):
                self.v[s] += beta * g


def worker_rollout(
    global_net: GlobalNetwork,
    env_step,  # (state, action) -> (reward, next_state, done) を返す環境シミュレータ
    start_state: int,
    n_actions: int,
    t_max: int = 5,
    gamma: float = 0.99,
) -> None:
    theta, v = global_net.snapshot()  # ローカルネットワークとしてグローバルパラメータをコピー
    state = start_state
    trajectory: list[tuple[int, int, float]] = []

    for _ in range(t_max):
        probs = softmax(theta[state])
        action = random.choices(range(n_actions), weights=probs)[0]
        reward, next_state, done = env_step(state, action)
        trajectory.append((state, action, reward))
        state = next_state
        if done:
            break

    bootstrap = 0.0 if done else v[state]
    theta_grad = [[0.0] * n_actions for _ in range(len(theta))]
    v_grad = [0.0] * len(v)

    g = bootstrap
    for s, a, r in reversed(trajectory):
        g = r + gamma * g
        advantage = g - v[s]
        v_grad[s] += advantage
        probs = softmax(theta[s])
        for act in range(n_actions):
            grad_log_pi = (1.0 if act == a else 0.0) - probs[act]
            theta_grad[s][act] += advantage * grad_log_pi

    global_net.apply_gradients(theta_grad, v_grad, alpha=0.1, beta=0.1)
```

```typescript
function softmax(scores: number[]): number[] {
  const m = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - m));
  const total = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / total);
}

function sampleFromProbs(probs: number[], rand: () => number = Math.random): number {
  const r = rand();
  let cumulative = 0;
  for (let i = 0; i < probs.length; i++) {
    cumulative += probs[i];
    if (r < cumulative) return i;
  }
  return probs.length - 1;
}

class GlobalNetwork {
  // Actor(theta)とCritic(v)のグローバルパラメータ。複数ワーカーから非同期に更新される想定。
  theta: number[][];
  v: number[];

  constructor(nStates: number, nActions: number) {
    this.theta = Array.from({ length: nStates }, () => new Array(nActions).fill(0));
    this.v = new Array(nStates).fill(0);
  }

  snapshot(): { theta: number[][]; v: number[] } {
    return { theta: this.theta.map((row) => [...row]), v: [...this.v] };
  }

  applyGradients(thetaGrad: number[][], vGrad: number[], alpha: number, beta: number): void {
    for (let s = 0; s < thetaGrad.length; s++) {
      for (let a = 0; a < thetaGrad[s].length; a++) {
        this.theta[s][a] += alpha * thetaGrad[s][a];
      }
    }
    for (let s = 0; s < vGrad.length; s++) {
      this.v[s] += beta * vGrad[s];
    }
  }
}

type EnvStep = (state: number, action: number) => { reward: number; nextState: number; done: boolean };

function workerRollout(
  globalNet: GlobalNetwork,
  envStep: EnvStep,
  startState: number,
  nActions: number,
  tMax = 5,
  gamma = 0.99,
): void {
  const { theta, v } = globalNet.snapshot(); // ローカルネットワークとしてグローバルパラメータをコピー
  let state = startState;
  const trajectory: [number, number, number][] = [];
  let done = false;

  for (let i = 0; i < tMax; i++) {
    const probs = softmax(theta[state]);
    const action = sampleFromProbs(probs);
    const step = envStep(state, action);
    trajectory.push([state, action, step.reward]);
    state = step.nextState;
    done = step.done;
    if (done) break;
  }

  const bootstrap = done ? 0 : v[state];
  const thetaGrad = theta.map((row) => new Array(row.length).fill(0));
  const vGrad = new Array(v.length).fill(0);

  let g = bootstrap;
  for (let i = trajectory.length - 1; i >= 0; i--) {
    const [s, a, r] = trajectory[i];
    g = r + gamma * g;
    const advantage = g - v[s];
    vGrad[s] += advantage;
    const probs = softmax(theta[s]);
    for (let act = 0; act < nActions; act++) {
      const gradLogPi = (act === a ? 1 : 0) - probs[act];
      thetaGrad[s][act] += advantage * gradLogPi;
    }
  }

  globalNet.applyGradients(thetaGrad, vGrad, 0.1, 0.1);
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <functional>
#include <mutex>
#include <tuple>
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

std::vector<double> softmax(const std::vector<double>& scores) {
    double m = *std::max_element(scores.begin(), scores.end());
    std::vector<double> exps(scores.size());
    double total = 0.0;
    for (size_t i = 0; i < scores.size(); i++) {
        exps[i] = std::exp(scores[i] - m);
        total += exps[i];
    }
    for (auto& e : exps) e /= total;
    return exps;
}

// Actor(theta)とCritic(v)のグローバルパラメータ。複数ワーカーから非同期に更新される
class GlobalNetwork {
public:
    std::vector<std::vector<double>> theta;
    std::vector<double> v;

    GlobalNetwork(int n_states, int n_actions)
        : theta(n_states, std::vector<double>(n_actions, 0.0)), v(n_states, 0.0) {}

    std::pair<std::vector<std::vector<double>>, std::vector<double>> snapshot() const {
        std::lock_guard<std::mutex> guard(lock_);
        return {theta, v};
    }

    void apply_gradients(const std::vector<std::vector<double>>& theta_grad,
                         const std::vector<double>& v_grad, double alpha, double beta) {
        // ロックの粒度を最小限にし、他のワーカーの更新をブロックしないようにする
        std::lock_guard<std::mutex> guard(lock_);
        for (size_t s = 0; s < theta_grad.size(); s++)
            for (size_t a = 0; a < theta_grad[s].size(); a++)
                theta[s][a] += alpha * theta_grad[s][a];
        for (size_t s = 0; s < v_grad.size(); s++) v[s] += beta * v_grad[s];
    }

private:
    mutable std::mutex lock_;  // 実運用では省略/緩和されることもある「非同期」の名の通り
};

// env_step: (state, action) -> (reward, next_state, done) を返す環境シミュレータ
void worker_rollout(GlobalNetwork& global_net,
                    const std::function<std::tuple<double, int, bool>(int, int)>& env_step,
                    int start_state, int n_actions, Rng& rng,
                    int t_max = 5, double gamma = 0.99) {
    auto [theta, v] = global_net.snapshot();  // ローカルネットワークとしてコピー
    int state = start_state;
    bool done = false;
    std::vector<std::tuple<int, int, double>> trajectory;

    for (int t = 0; t < t_max; t++) {
        auto probs = softmax(theta[state]);
        double r = rng.next(), cumulative = 0.0;
        int action = n_actions - 1;
        for (int a = 0; a < n_actions; a++) {
            cumulative += probs[a];
            if (r < cumulative) { action = a; break; }
        }
        auto [reward, next_state, d] = env_step(state, action);
        trajectory.emplace_back(state, action, reward);
        state = next_state;
        done = d;
        if (done) break;
    }

    double bootstrap = done ? 0.0 : v[state];
    std::vector<std::vector<double>> theta_grad(theta.size(), std::vector<double>(n_actions, 0.0));
    std::vector<double> v_grad(v.size(), 0.0);

    double g = bootstrap;
    for (int i = static_cast<int>(trajectory.size()) - 1; i >= 0; i--) {
        auto [s, a, r] = trajectory[i];
        g = r + gamma * g;
        double advantage = g - v[s];
        v_grad[s] += advantage;
        auto probs = softmax(theta[s]);
        for (int act = 0; act < n_actions; act++) {
            double grad_log_pi = (act == a ? 1.0 : 0.0) - probs[act];
            theta_grad[s][act] += advantage * grad_log_pi;
        }
    }
    global_net.apply_gradients(theta_grad, v_grad, 0.1, 0.1);
}
```

```rust
use std::sync::Mutex;

// 固定シードの小さな乱数(再現できるように自前で用意する)
struct Rng {
    s: u32,
}

impl Rng {
    fn new(seed: u32) -> Self {
        Rng { s: seed }
    }
    fn next(&mut self) -> f64 {
        self.s = self.s.wrapping_mul(1664525).wrapping_add(1013904223);
        self.s as f64 / 4294967296.0
    }
}

fn softmax(scores: &[f64]) -> Vec<f64> {
    let m = scores.iter().cloned().fold(f64::MIN, f64::max);
    let exps: Vec<f64> = scores.iter().map(|s| (s - m).exp()).collect();
    let total: f64 = exps.iter().sum();
    exps.iter().map(|e| e / total).collect()
}

struct Inner {
    theta: Vec<Vec<f64>>,
    v: Vec<f64>,
}

// Actor(theta)とCritic(v)のグローバルパラメータ。複数ワーカーから非同期に更新される
struct GlobalNetwork {
    inner: Mutex<Inner>, // 実運用では省略/緩和されることもある「非同期」の名の通り
}

impl GlobalNetwork {
    fn new(n_states: usize, n_actions: usize) -> Self {
        GlobalNetwork {
            inner: Mutex::new(Inner {
                theta: vec![vec![0.0; n_actions]; n_states],
                v: vec![0.0; n_states],
            }),
        }
    }

    fn snapshot(&self) -> (Vec<Vec<f64>>, Vec<f64>) {
        let inner = self.inner.lock().unwrap();
        (inner.theta.clone(), inner.v.clone())
    }

    fn apply_gradients(&self, theta_grad: &[Vec<f64>], v_grad: &[f64], alpha: f64, beta: f64) {
        // ロックの粒度を最小限にし、他のワーカーの更新をブロックしないようにする
        let mut inner = self.inner.lock().unwrap();
        for (s, row) in theta_grad.iter().enumerate() {
            for (a, g) in row.iter().enumerate() {
                inner.theta[s][a] += alpha * g;
            }
        }
        for (s, g) in v_grad.iter().enumerate() {
            inner.v[s] += beta * g;
        }
    }
}

// env_step: (state, action) -> (reward, next_state, done) を返す環境シミュレータ
fn worker_rollout<F: FnMut(usize, usize) -> (f64, usize, bool)>(
    global_net: &GlobalNetwork,
    mut env_step: F,
    start_state: usize,
    n_actions: usize,
    rng: &mut Rng,
    t_max: usize,
    gamma: f64,
) {
    let (theta, v) = global_net.snapshot(); // ローカルネットワークとしてコピー
    let mut state = start_state;
    let mut done = false;
    let mut trajectory: Vec<(usize, usize, f64)> = Vec::new();

    for _ in 0..t_max {
        let probs = softmax(&theta[state]);
        let r = rng.next();
        let mut cumulative = 0.0;
        let mut action = n_actions - 1;
        for (a, p) in probs.iter().enumerate() {
            cumulative += p;
            if r < cumulative {
                action = a;
                break;
            }
        }
        let (reward, next_state, d) = env_step(state, action);
        trajectory.push((state, action, reward));
        state = next_state;
        done = d;
        if done {
            break;
        }
    }

    let bootstrap = if done { 0.0 } else { v[state] };
    let mut theta_grad = vec![vec![0.0; n_actions]; theta.len()];
    let mut v_grad = vec![0.0; v.len()];

    let mut g = bootstrap;
    for &(s, a, r) in trajectory.iter().rev() {
        g = r + gamma * g;
        let advantage = g - v[s];
        v_grad[s] += advantage;
        let probs = softmax(&theta[s]);
        for act in 0..n_actions {
            let grad_log_pi = (if act == a { 1.0 } else { 0.0 }) - probs[act];
            theta_grad[s][act] += advantage * grad_log_pi;
        }
    }
    global_net.apply_gradients(&theta_grad, &v_grad, 0.1, 0.1);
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

// Actor(theta)とCritic(v)のグローバルパラメータ。複数ワーカーから非同期に更新される
class GlobalNetwork
{
    public double[][] Theta;
    public double[] V;
    private readonly object _lock = new();  // 実運用では省略/緩和されることもある「非同期」の名の通り

    public GlobalNetwork(int nStates, int nActions)
    {
        Theta = new double[nStates][];
        for (int s = 0; s < nStates; s++) Theta[s] = new double[nActions];
        V = new double[nStates];
    }

    public (double[][] theta, double[] v) Snapshot()
    {
        lock (_lock)
        {
            var theta = new double[Theta.Length][];
            for (int s = 0; s < Theta.Length; s++) theta[s] = (double[])Theta[s].Clone();
            return (theta, (double[])V.Clone());
        }
    }

    public void ApplyGradients(double[][] thetaGrad, double[] vGrad, double alpha, double beta)
    {
        // ロックの粒度を最小限にし、他のワーカーの更新をブロックしないようにする
        lock (_lock)
        {
            for (int s = 0; s < thetaGrad.Length; s++)
                for (int a = 0; a < thetaGrad[s].Length; a++)
                    Theta[s][a] += alpha * thetaGrad[s][a];
            for (int s = 0; s < vGrad.Length; s++) V[s] += beta * vGrad[s];
        }
    }
}

static class A3c
{
    public static double[] Softmax(double[] scores)
    {
        double m = scores[0];
        foreach (var s in scores) m = Math.Max(m, s);
        var exps = new double[scores.Length];
        double total = 0;
        for (int i = 0; i < scores.Length; i++) { exps[i] = Math.Exp(scores[i] - m); total += exps[i]; }
        for (int i = 0; i < exps.Length; i++) exps[i] /= total;
        return exps;
    }

    // envStep: (state, action) -> (reward, nextState, done) を返す環境シミュレータ
    public static void WorkerRollout(
        GlobalNetwork globalNet,
        Func<int, int, (double reward, int nextState, bool done)> envStep,
        int startState, int nActions, Rng rng, int tMax = 5, double gamma = 0.99)
    {
        var (theta, v) = globalNet.Snapshot();  // ローカルネットワークとしてコピー
        int state = startState;
        bool done = false;
        var trajectory = new List<(int s, int a, double r)>();

        for (int t = 0; t < tMax; t++)
        {
            var probs = Softmax(theta[state]);
            double r = rng.Next(), cumulative = 0;
            int action = nActions - 1;
            for (int a = 0; a < nActions; a++)
            {
                cumulative += probs[a];
                if (r < cumulative) { action = a; break; }
            }
            var step = envStep(state, action);
            trajectory.Add((state, action, step.reward));
            state = step.nextState;
            done = step.done;
            if (done) break;
        }

        double bootstrap = done ? 0.0 : v[state];
        var thetaGrad = new double[theta.Length][];
        for (int s = 0; s < theta.Length; s++) thetaGrad[s] = new double[nActions];
        var vGrad = new double[v.Length];

        double g = bootstrap;
        for (int i = trajectory.Count - 1; i >= 0; i--)
        {
            var (s, a, r) = trajectory[i];
            g = r + gamma * g;
            double advantage = g - v[s];
            vGrad[s] += advantage;
            var probs = Softmax(theta[s]);
            for (int act = 0; act < nActions; act++)
            {
                double gradLogPi = (act == a ? 1.0 : 0.0) - probs[act];
                thetaGrad[s][act] += advantage * gradLogPi;
            }
        }
        globalNet.ApplyGradients(thetaGrad, vGrad, 0.1, 0.1);
    }
}
```
