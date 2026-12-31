---
name: モンテカルロ制御法(強化学習)(Monte Carlo Control)
category: 強化学習
subcategory: 価値ベース手法
complexity: O(1)(1ステップの更新あたり、ただし更新自体はエピソード終了後にまとめて発生)
summary: 1エピソードが終わるまで待ち、実際に得られた収益(リターン)の平均でQ値を推定することで、ブートストラップに頼らず偏りのない価値推定から最適方策を学ぶ強化学習手法。
---

## 概要

[Q学習](/algorithms/q-learning)や[SARSA](/algorithms/sarsa)は「1ステップ進むたびに」Q値を更新するTD(Temporal Difference)法であり、更新のたびに「次状態のQ値の現在の推定値」を使って目標値を組み立てる——これを**ブートストラップ**と呼ぶ。ブートストラップは学習を素早く進められる一方、まだ不正確な推定値を使って別の推定値を更新するため、体系的な偏り(バイアス)が入り込む余地がある。モンテカルロ制御法はこれと対照的なアプローチを取る。エピソードが終わるまで一切Q値を更新せず、**エピソード終了後に、実際に観測された報酬列から計算した本物の収益(リターン)**`G_t = r_t + γr_{t+1} + γ^2 r_{t+2} + ...`を使ってQ値を更新する。推定値を推定値で置き換えるのではなく、実際に得られた結果の平均を取るという素朴な発想であり、モデルフリー強化学習の中でも最も直接的な価値推定の方法の一つである。

## 仕組み

1. Q値のテーブル`Q(s,a)`と、各状態行動対ごとの収益を集計するためのリスト(またはカウンタ)を初期化する
2. 現在の方策(通常はε-greedy)に従って1エピソード分を最後まで実行し、`(s_0,a_0,r_1,s_1,a_1,r_2,...,s_T)`という状態・行動・報酬の系列を記録する。**エピソード全体が終わるまでQ値は一切更新しない**のが、1ステップごとに更新するTD法との最大の違い
3. エピソード終了後、系列を後ろから辿りながら各時刻`t`について収益`G_t = r_{t+1} + γ・G_{t+1}`を計算する(末尾から漸化式で計算すると効率的)
4. 各状態行動対`(s_t, a_t)`について、そのエピソードで得られた収益`G_t`を記録する。**First-visit方式**(そのエピソードで`(s_t,a_t)`が最初に現れた時点の`G_t`だけを使う)と、**Every-visit方式**(現れるたびに全て使う)の2通りの流儀がある
5. `Q(s,a)`を、これまで観測した全エピソードにおける`(s,a)`の収益の**平均**として更新する:
   `Q(s,a) ← Q(s,a) + α・[G_t - Q(s,a)]`(逐次平均を取る形。`α`を訪問回数の逆数`1/N(s,a)`にすれば単純平均、固定値にすれば直近の経験を重視する移動平均になる)
6. 更新したQ値を使って方策をε-greedyに改善し(**方策改善**)、2に戻って次のエピソードを実行する。方策の評価(2〜5)と改善(6)を交互に繰り返す**GPI(Generalized Policy Iteration)**の枠組みに従い、十分なエピソード数と探索のもとでQ値は最適行動価値関数に収束する

## 特性・トレードオフ

- **ブートストラップを使わないため偏りがない**: TD法は「まだ学習途中の推定値」を目標値の計算に使うためバイアスが入り込むが、モンテカルロ法は実際に観測された報酬の系列だけから収益を計算するため、統計的に不偏な推定量になる。その代わり、1エピソードの報酬列全体のばらつきをそのまま引き継ぐため**分散が大きくなりやすい**——これはTD法とは逆の弱点である
- **エピソードが終わるまで学習できない**: 更新にはエピソード全体の収益が必要なため、エピソードが非常に長い、あるいは終わりのない(継続的な)タスクにはそのままでは適用しにくい。[Q学習](/algorithms/q-learning)や[SARSA](/algorithms/sarsa)のように1ステップごとに逐次学習することはできず、学習の反映が遅れる
- **探索の維持が必須**: モンテカルロ制御が最適方策に収束するには、全ての状態行動対が無限回訪問される必要がある(Exploring Starts条件、またはε-greedyのような継続的な探索)。訪問されない状態行動対の収益は永遠に更新されないため、探索が不十分だと局所的に偏った方策に留まってしまう
- **使いどころ**: エピソードが短く区切られたタスク(ボードゲームの1局、単発のシミュレーション)、ブートストラップによるバイアスを避けたい場面、TD法とのバイアス・分散トレードオフを学ぶ教育的な題材。TD法とモンテカルロ法を組み合わせて両者の利点を折衷する[TD(λ)](/algorithms/td-lambda)や[N-step TD学習](/algorithms/n-step-td-learning)は、この対比の延長線上にある発展形

## 実装例

```python
import random
from collections import defaultdict

class MonteCarloControlAgent:
    def __init__(self, n_actions: int, gamma: float = 0.95, epsilon: float = 0.1):
        self.q: dict[tuple, list[float]] = defaultdict(lambda: [0.0] * n_actions)
        self.visit_counts: dict[tuple, list[int]] = defaultdict(lambda: [0] * n_actions)
        self.n_actions = n_actions
        self.gamma = gamma
        self.epsilon = epsilon

    def choose_action(self, state: tuple) -> int:
        if random.random() < self.epsilon:
            return random.randrange(self.n_actions)
        return max(range(self.n_actions), key=lambda a: self.q[state][a])

    def update_from_episode(self, episode: list[tuple]) -> None:
        """episode: [(state, action, reward), ...] 最後まで実行した1エピソード分"""
        g = 0.0
        first_visit: dict[tuple, int] = {}
        for t, (state, action, _) in enumerate(episode):
            first_visit.setdefault((state, action), t)
        # 後ろから辿って収益Gを漸化式で計算(first-visit方式)
        for t in range(len(episode) - 1, -1, -1):
            state, action, reward = episode[t]
            g = reward + self.gamma * g
            if first_visit[(state, action)] != t:
                continue  # そのエピソード内で2回目以降の出現は無視(first-visit)
            self.visit_counts[state][action] += 1
            n = self.visit_counts[state][action]
            # 逐次平均: Q ← Q + (1/N)・(G - Q)
            self.q[state][action] += (g - self.q[state][action]) / n
```

```typescript
type Transition = { state: string; action: number; reward: number };

class MonteCarloControlAgent {
  private q = new Map<string, number[]>();
  private visitCounts = new Map<string, number[]>();

  constructor(
    private nActions: number,
    private gamma = 0.95,
    private epsilon = 0.1,
  ) {}

  private qRow(state: string): number[] {
    if (!this.q.has(state)) this.q.set(state, new Array(this.nActions).fill(0));
    return this.q.get(state)!;
  }

  private visitRow(state: string): number[] {
    if (!this.visitCounts.has(state))
      this.visitCounts.set(state, new Array(this.nActions).fill(0));
    return this.visitCounts.get(state)!;
  }

  chooseAction(state: string, rand: () => number = Math.random): number {
    if (rand() < this.epsilon) return Math.floor(rand() * this.nActions);
    const row = this.qRow(state);
    let best = 0;
    for (let a = 1; a < this.nActions; a++) if (row[a] > row[best]) best = a;
    return best;
  }

  updateFromEpisode(episode: Transition[]): void {
    let g = 0;
    const firstVisit = new Map<string, number>();
    episode.forEach(({ state, action }, t) => {
      const key = `${state}:${action}`;
      if (!firstVisit.has(key)) firstVisit.set(key, t);
    });
    // 後ろから辿って収益Gを漸化式で計算(first-visit方式)
    for (let i = episode.length - 1; i >= 0; i--) {
      const { state, action, reward } = episode[i];
      g = reward + this.gamma * g;
      if (firstVisit.get(`${state}:${action}`) !== i) continue; // 2回目以降の出現は無視

      const visits = this.visitRow(state);
      visits[action] += 1;
      const n = visits[action];
      const row = this.qRow(state);
      row[action] += (g - row[action]) / n;
    }
  }
}
```

```cpp
#include <cstdint>
#include <map>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

// 固定シードで再現できる小さな乱数(線形合同法)
struct SimpleRng {
    uint32_t state;
    explicit SimpleRng(uint32_t seed = 0) : state(seed ? seed : 1) {}
    double uniform() {
        state = state * 1664525u + 1013904223u;
        return state / 4294967296.0;
    }
    int randrange(int n) { return static_cast<int>(uniform() * n); }
};

struct EpisodeStep {
    std::string state;
    int action;
    double reward;
};

class MonteCarloControlAgent {
public:
    std::unordered_map<std::string, std::vector<double>> q;
    std::unordered_map<std::string, std::vector<int>> visit_counts;
    explicit MonteCarloControlAgent(int n_actions, double gamma = 0.95,
                                    double epsilon = 0.1, uint32_t seed = 0)
        : n_actions_(n_actions), gamma_(gamma), epsilon_(epsilon), rng_(seed) {}
    int choose_action(const std::string& state) {
        if (rng_.uniform() < epsilon_) return rng_.randrange(n_actions_);
        const auto& row = q_row(state);
        int best = 0;
        for (int a = 1; a < n_actions_; a++)
            if (row[a] > row[best]) best = a;
        return best;
    }
    // episode: (state, action, reward) を最後まで実行した1エピソード分
    void update_from_episode(const std::vector<EpisodeStep>& episode) {
        double g = 0.0;
        std::map<std::pair<std::string, int>, int> first_visit;
        for (int t = 0; t < static_cast<int>(episode.size()); t++)
            first_visit.try_emplace({episode[t].state, episode[t].action}, t);
        // 後ろから辿って収益Gを漸化式で計算(first-visit方式)
        for (int i = static_cast<int>(episode.size()) - 1; i >= 0; i--) {
            const auto& [state, action, reward] = episode[i];
            g = reward + gamma_ * g;
            if (first_visit[{state, action}] != i) continue;  // 2回目以降の出現は無視
            int n = ++visit_row(state)[action];
            // 逐次平均: Q ← Q + (1/N)・(G - Q)
            q_row(state)[action] += (g - q_row(state)[action]) / n;
        }
    }
private:
    std::vector<double>& q_row(const std::string& state) {
        auto [it, inserted] = q.try_emplace(state, n_actions_, 0.0);
        return it->second;
    }
    std::vector<int>& visit_row(const std::string& state) {
        auto [it, inserted] = visit_counts.try_emplace(state, n_actions_, 0);
        return it->second;
    }
    int n_actions_;
    double gamma_;
    double epsilon_;
    SimpleRng rng_;
};
```

```rust
use std::collections::HashMap;

// 固定シードで再現できる小さな乱数(線形合同法)
struct SimpleRng {
    state: u32,
}
impl SimpleRng {
    fn new(seed: u32) -> Self {
        SimpleRng { state: if seed == 0 { 1 } else { seed } }
    }
    fn uniform(&mut self) -> f64 {
        self.state = self.state.wrapping_mul(1664525).wrapping_add(1013904223);
        self.state as f64 / 4294967296.0
    }
    fn randrange(&mut self, n: usize) -> usize {
        (self.uniform() * n as f64) as usize
    }
}

struct EpisodeStep {
    state: String,
    action: usize,
    reward: f64,
}

struct MonteCarloControlAgent {
    q: HashMap<String, Vec<f64>>,
    visit_counts: HashMap<String, Vec<i32>>,
    n_actions: usize,
    gamma: f64,
    epsilon: f64,
    rng: SimpleRng,
}
impl MonteCarloControlAgent {
    fn new(n_actions: usize, gamma: f64, epsilon: f64, seed: u32) -> Self {
        MonteCarloControlAgent {
            q: HashMap::new(), visit_counts: HashMap::new(),
            n_actions, gamma, epsilon, rng: SimpleRng::new(seed),
        }
    }
    fn q_row(&mut self, state: &str) -> &mut Vec<f64> {
        let n = self.n_actions;
        self.q.entry(state.to_string()).or_insert_with(|| vec![0.0; n])
    }
    fn visit_row(&mut self, state: &str) -> &mut Vec<i32> {
        let n = self.n_actions;
        self.visit_counts.entry(state.to_string()).or_insert_with(|| vec![0; n])
    }
    fn choose_action(&mut self, state: &str) -> usize {
        if self.rng.uniform() < self.epsilon {
            return self.rng.randrange(self.n_actions);
        }
        let row = self.q_row(state).clone();
        let mut best = 0;
        for a in 1..self.n_actions {
            if row[a] > row[best] { best = a; }
        }
        best
    }
    // episode: (state, action, reward) を最後まで実行した1エピソード分
    fn update_from_episode(&mut self, episode: &[EpisodeStep]) {
        let mut g = 0.0;
        let mut first_visit: HashMap<(String, usize), usize> = HashMap::new();
        for (t, step) in episode.iter().enumerate() {
            first_visit.entry((step.state.clone(), step.action)).or_insert(t);
        }
        // 後ろから辿って収益Gを漸化式で計算(first-visit方式)
        for (t, step) in episode.iter().enumerate().rev() {
            g = step.reward + self.gamma * g;
            if first_visit[&(step.state.clone(), step.action)] != t {
                continue; // 2回目以降の出現は無視
            }
            let n = {
                let visits = self.visit_row(&step.state);
                visits[step.action] += 1;
                visits[step.action]
            };
            // 逐次平均: Q ← Q + (1/N)・(G - Q)
            let row = self.q_row(&step.state);
            row[step.action] += (g - row[step.action]) / n as f64;
        }
    }
}
```

```csharp
using System;
using System.Collections.Generic;

// 固定シードで再現できる小さな乱数(線形合同法)
class SimpleRng
{
    private uint _state;
    public SimpleRng(uint seed = 0) { _state = seed == 0 ? 1 : seed; }
    public double Uniform()
    {
        _state = _state * 1664525u + 1013904223u;
        return _state / 4294967296.0;
    }
    public int RandRange(int n) => (int)(Uniform() * n);
}

class EpisodeStep
{
    public string State = "";
    public int Action;
    public double Reward;
}

class MonteCarloControlAgent
{
    public Dictionary<string, double[]> Q { get; } = new();
    public Dictionary<string, int[]> VisitCounts { get; } = new();
    private readonly int _nActions;
    private readonly double _gamma;
    private readonly double _epsilon;
    private readonly SimpleRng _rng;
    public MonteCarloControlAgent(int nActions, double gamma = 0.95,
        double epsilon = 0.1, uint seed = 0)
    {
        _nActions = nActions;
        _gamma = gamma;
        _epsilon = epsilon;
        _rng = new SimpleRng(seed);
    }
    private double[] QRow(string state)
    {
        if (!Q.TryGetValue(state, out var row)) Q[state] = row = new double[_nActions];
        return row;
    }
    private int[] VisitRow(string state)
    {
        if (!VisitCounts.TryGetValue(state, out var row)) VisitCounts[state] = row = new int[_nActions];
        return row;
    }
    public int ChooseAction(string state)
    {
        if (_rng.Uniform() < _epsilon) return _rng.RandRange(_nActions);
        var row = QRow(state);
        int best = 0;
        for (int a = 1; a < _nActions; a++)
            if (row[a] > row[best]) best = a;
        return best;
    }
    // episode: (State, Action, Reward) を最後まで実行した1エピソード分
    public void UpdateFromEpisode(List<EpisodeStep> episode)
    {
        double g = 0.0;
        var firstVisit = new Dictionary<(string, int), int>();
        for (int t = 0; t < episode.Count; t++)
            firstVisit.TryAdd((episode[t].State, episode[t].Action), t);
        // 後ろから辿って収益Gを漸化式で計算(first-visit方式)
        for (int i = episode.Count - 1; i >= 0; i--)
        {
            var (state, action, reward) = (episode[i].State, episode[i].Action, episode[i].Reward);
            g = reward + _gamma * g;
            if (firstVisit[(state, action)] != i) continue; // 2回目以降の出現は無視
            int n = ++VisitRow(state)[action];
            // 逐次平均: Q ← Q + (1/N)・(G - Q)
            QRow(state)[action] += (g - QRow(state)[action]) / n;
        }
    }
}
```
