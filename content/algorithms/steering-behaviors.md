---
name: ステアリング行動(Steering Behaviors)
category: キャラクターAI・空間AI
subcategory: 空間認識・知覚
complexity: O(1)(1エージェント・1ステップあたり。近傍探索を伴う行動はO(k)、kは近傍数)
summary: seek(追跡)・flee(逃避)・arrive(減速停止)・wander(徘徊)など、個々のエージェントが自身の位置・速度・周囲の情報だけから次の一歩の操舵力を決める基本移動則の集合で、群れの創発的な動きもこれらの組み合わせの上に成り立つ。
---

## 概要

ゲームキャラクターやNPCを「目的地に向かって自然に動かす」というのは、一見単純に見えて実装が難しい問題である。目的地の座標へ直線的に瞬間移動させるのは論外としても、単純に「毎フレーム目的地方向へ一定速度で進める」だけでは、急停止・急旋回だらけのぎこちない動きになる。ステアリング行動は、1987年のBoidsで知られるクレイグ・レイノルズが1999年の論文「Steering Behaviors For Autonomous Characters」で体系化した考え方で、キャラクターの移動を**位置に対する力ではなく、加速度(操舵力)に対する合成**として扱う。seek(目標へ向かう)・flee(目標から逃げる)・arrive(近づくにつれ減速して止まる)・wander(ランダムに徘徊する)・pursue(動く目標を予測して追う)といった、個々のエージェントが自分の状態と周囲の局所的な情報だけから計算できる小さな「操舵則」の集合として整理されており、これらを重み付けして合成することで、複雑で自然な移動パターンを組み立てられる。[Boids](/algorithms/boids)による群れの創発的な振る舞いも、内部的には個々のエージェントがseek・separate(分離)といったステアリング行動を組み合わせて動いているにすぎず、ステアリング行動は群れシミュレーションを含む個体ベースの移動制御全般の共通基盤になっている。

## 仕組み

ステアリング行動の核心は「望ましい速度(desired velocity)と現在の速度の差を操舵力として使う」という統一的な計算パターンにある。

1. **seek(追跡)**: 目標地点への望ましい速度を「目標方向への最大速度のベクトル」として求め、`steering = desired_velocity - current_velocity` を操舵力とする。これを毎フレーム現在の速度に加算し、最大操舵力・最大速度でクランプすることで滑らかな加速旋回になる
2. **flee(逃避)**: seekの望ましい速度を反転させるだけで得られる。「目標から遠ざかる方向への最大速度」を望ましい速度とする
3. **arrive(減速停止)**: seekと似ているが、目標までの距離が減速半径`R`を下回ると、望ましい速度の大きさを`距離/R`に比例して小さくする。これにより目標に近づくほど自然に減速し、行き過ぎずに停止できる。減速半径がないseekは目標到達時にも最大速度で向かい続け、通り過ぎては戻る「振動」を起こしやすい
4. **wander(徘徊)**: キャラクターの前方に仮想的な円を置き、円周上のある一点をランダムウォークさせ、その点への方向を望ましい速度とする。円を前方に固定することで急激な方向転換を避けつつ、緩やかにランダムな探索的移動を作れる
5. **pursue/evade(予測追跡・回避)**: 目標の現在位置ではなく「目標が今の速度で進み続けた場合の将来位置」を予測してseek/fleeを適用する。単純な追跡より自然な「先回り」「先読み回避」の動きになる
6. **複数の操舵行動の合成**: 実際のキャラクターは複数の行動(例: 目的地へseekしつつ障害物からflee的に離れる)を同時に必要とすることが多く、各行動の操舵力を重み付き和で合成する、あるいは優先度順に累積加算して最大操舵力に達したら打ち切る、といった合成戦略が使われる

## 特性・トレードオフ

- **モジュール性と組み合わせやすさ**: 各行動は「現在の位置・速度」と「局所的な目標や障害物の情報」だけから独立に計算できる小さな関数であり、疎結合な部品として自由に組み合わせられる。複雑な移動パターンを一枚岩のロジックで書くより、保守性・再利用性が高い
- **力ベースゆえの滑らかさと引き換えの精度**: 加速度(操舵力)を合成して積分するため、瞬間移動や急な進行方向の反転がなく、物理的に自然な動きになる。一方で最大速度・最大操舵力の制約により、狭い通路での正確な位置合わせのような精度が求められる用途にはそのままでは向かない
- **局所的視野の限界**: 各行動は基本的に自分の周辺の情報しか見ないため、[ポテンシャルフィールド法](/algorithms/potential-field-navigation)と同様に、複雑な地形での大域的な最短経路は保証されない。実運用では[ナビゲーションメッシュ](/algorithms/navmesh-generation)や[ウェイポイントグラフ](/algorithms/waypoint-graph-navigation)による大域経路計画で大まかなルートを決め、ルート上の各区間をステアリング行動(特にseek/arrive)で実際に移動する、という二層構成が一般的
- **群れ行動の構成要素としての役割**: [Boids](/algorithms/boids)のseparate(近すぎる仲間から離れる)・align(仲間と速度を揃える)・cohesion(仲間の中心へ寄る)は、いずれもステアリング行動の枠組みで書ける操舵則であり、Boidsはこれらとseek/wanderを合成した特殊ケースと見なせる
- **使いどころ**: NPCの単体移動制御全般、群れ・群衆シミュレーションの個体レベルの動き、レースゲームのAIカーの追従・回避、tps/アクションゲームの敵の接近・後退行動

## 実装例

```python
import math
import random

Vec2 = tuple[float, float]

def _sub(a: Vec2, b: Vec2) -> Vec2:
    return (a[0] - b[0], a[1] - b[1])

def _len(v: Vec2) -> float:
    return math.hypot(v[0], v[1])

def _scale_to(v: Vec2, length: float) -> Vec2:
    mag = _len(v) or 1e-6
    return (v[0] / mag * length, v[1] / mag * length)

def _clamp(v: Vec2, max_len: float) -> Vec2:
    mag = _len(v)
    if mag <= max_len or mag < 1e-6:
        return v
    return _scale_to(v, max_len)


class SteeringAgent:
    def __init__(self, pos: Vec2, max_speed: float = 4.0, max_force: float = 0.5):
        self.pos = pos
        self.vel: Vec2 = (0.0, 0.0)
        self.max_speed = max_speed
        self.max_force = max_force
        self._wander_angle = 0.0

    def seek(self, target: Vec2) -> Vec2:
        desired = _scale_to(_sub(target, self.pos), self.max_speed)
        return _clamp(_sub(desired, self.vel), self.max_force)

    def flee(self, target: Vec2) -> Vec2:
        desired = _scale_to(_sub(self.pos, target), self.max_speed)
        return _clamp(_sub(desired, self.vel), self.max_force)

    def arrive(self, target: Vec2, slow_radius: float = 3.0) -> Vec2:
        offset = _sub(target, self.pos)
        dist = _len(offset)
        speed = self.max_speed * min(dist / slow_radius, 1.0) if dist > 0 else 0.0
        desired = _scale_to(offset, speed) if dist > 1e-6 else (0.0, 0.0)
        return _clamp(_sub(desired, self.vel), self.max_force)

    def wander(self, circle_dist: float = 3.0, circle_radius: float = 1.5, jitter: float = 0.3) -> Vec2:
        self._wander_angle += random.uniform(-jitter, jitter)
        heading = math.atan2(self.vel[1], self.vel[0]) if _len(self.vel) > 1e-6 else 0.0
        center = (self.pos[0] + math.cos(heading) * circle_dist, self.pos[1] + math.sin(heading) * circle_dist)
        target = (
            center[0] + math.cos(self._wander_angle) * circle_radius,
            center[1] + math.sin(self._wander_angle) * circle_radius,
        )
        return self.seek(target)

    def update(self, steering: Vec2, dt: float = 1.0) -> None:
        self.vel = _clamp((self.vel[0] + steering[0] * dt, self.vel[1] + steering[1] * dt), self.max_speed)
        self.pos = (self.pos[0] + self.vel[0] * dt, self.pos[1] + self.vel[1] * dt)
```

```typescript
type Vec2 = [number, number];

const sub = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]];
const len = (v: Vec2): number => Math.hypot(v[0], v[1]);
const scaleTo = (v: Vec2, length: number): Vec2 => {
  const mag = len(v) || 1e-6;
  return [(v[0] / mag) * length, (v[1] / mag) * length];
};
const clamp = (v: Vec2, maxLen: number): Vec2 => {
  const mag = len(v);
  if (mag <= maxLen || mag < 1e-6) return v;
  return scaleTo(v, maxLen);
};

class SteeringAgent {
  vel: Vec2 = [0, 0];
  private wanderAngle = 0;

  constructor(
    public pos: Vec2,
    private maxSpeed = 4.0,
    private maxForce = 0.5,
  ) {}

  seek(target: Vec2): Vec2 {
    const desired = scaleTo(sub(target, this.pos), this.maxSpeed);
    return clamp(sub(desired, this.vel), this.maxForce);
  }

  flee(target: Vec2): Vec2 {
    const desired = scaleTo(sub(this.pos, target), this.maxSpeed);
    return clamp(sub(desired, this.vel), this.maxForce);
  }

  arrive(target: Vec2, slowRadius = 3.0): Vec2 {
    const offset = sub(target, this.pos);
    const dist = len(offset);
    const speed =
      dist > 0 ? this.maxSpeed * Math.min(dist / slowRadius, 1.0) : 0;
    const desired: Vec2 = dist > 1e-6 ? scaleTo(offset, speed) : [0, 0];
    return clamp(sub(desired, this.vel), this.maxForce);
  }

  wander(circleDist = 3.0, circleRadius = 1.5, jitter = 0.3): Vec2 {
    this.wanderAngle += (Math.random() * 2 - 1) * jitter;
    const heading =
      len(this.vel) > 1e-6 ? Math.atan2(this.vel[1], this.vel[0]) : 0;
    const center: Vec2 = [
      this.pos[0] + Math.cos(heading) * circleDist,
      this.pos[1] + Math.sin(heading) * circleDist,
    ];
    const target: Vec2 = [
      center[0] + Math.cos(this.wanderAngle) * circleRadius,
      center[1] + Math.sin(this.wanderAngle) * circleRadius,
    ];
    return this.seek(target);
  }

  update(steering: Vec2, dt = 1.0): void {
    this.vel = clamp(
      [this.vel[0] + steering[0] * dt, this.vel[1] + steering[1] * dt],
      this.maxSpeed,
    );
    this.pos = [this.pos[0] + this.vel[0] * dt, this.pos[1] + this.vel[1] * dt];
  }
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <utility>

using Vec2 = std::pair<double, double>;

namespace {
Vec2 sub(Vec2 a, Vec2 b) { return {a.first - b.first, a.second - b.second}; }
double length(Vec2 v) { return std::hypot(v.first, v.second); }
Vec2 scaleTo(Vec2 v, double len) {
    double mag = length(v);
    if (mag == 0.0) mag = 1e-6;
    return {v.first / mag * len, v.second / mag * len};
}
Vec2 clampLen(Vec2 v, double maxLen) {
    double mag = length(v);
    if (mag <= maxLen || mag < 1e-6) return v;
    return scaleTo(v, maxLen);
}
}  // namespace

class SteeringAgent {
public:
    Vec2 pos;
    Vec2 vel{0.0, 0.0};

    explicit SteeringAgent(Vec2 pos_, double maxSpeed = 4.0, double maxForce = 0.5)
        : pos(pos_), maxSpeed_(maxSpeed), maxForce_(maxForce) {}

    Vec2 seek(Vec2 target) const {
        Vec2 desired = scaleTo(sub(target, pos), maxSpeed_);
        return clampLen(sub(desired, vel), maxForce_);
    }
    Vec2 flee(Vec2 target) const {
        Vec2 desired = scaleTo(sub(pos, target), maxSpeed_);
        return clampLen(sub(desired, vel), maxForce_);
    }
    Vec2 arrive(Vec2 target, double slowRadius = 3.0) const {
        Vec2 offset = sub(target, pos);
        double dist = length(offset);
        double speed = dist > 0.0 ? maxSpeed_ * std::min(dist / slowRadius, 1.0) : 0.0;
        Vec2 desired = dist > 1e-6 ? scaleTo(offset, speed) : Vec2{0.0, 0.0};
        return clampLen(sub(desired, vel), maxForce_);
    }
    Vec2 wander(double circleDist = 3.0, double circleRadius = 1.5, double jitter = 0.3) {
        // 固定シードの自前乱数で再現可能にする
        wanderAngle_ += (nextUniform() * 2.0 - 1.0) * jitter;
        double heading = length(vel) > 1e-6 ? std::atan2(vel.second, vel.first) : 0.0;
        Vec2 center{pos.first + std::cos(heading) * circleDist,
                    pos.second + std::sin(heading) * circleDist};
        Vec2 target{center.first + std::cos(wanderAngle_) * circleRadius,
                    center.second + std::sin(wanderAngle_) * circleRadius};
        return seek(target);
    }
    void update(Vec2 steering, double dt = 1.0) {
        vel = clampLen({vel.first + steering.first * dt,
                        vel.second + steering.second * dt}, maxSpeed_);
        pos = {pos.first + vel.first * dt, pos.second + vel.second * dt};
    }

private:
    double nextUniform() {  // xorshift64*、[0, 1)
        rngState_ ^= rngState_ >> 12;
        rngState_ ^= rngState_ << 25;
        rngState_ ^= rngState_ >> 27;
        std::uint64_t x = rngState_ * 2685821657736338717ULL;
        return static_cast<double>(x >> 11) * (1.0 / 9007199254740992.0);
    }
    double maxSpeed_;
    double maxForce_;
    double wanderAngle_ = 0.0;
    std::uint64_t rngState_ = 0x9E3779B97F4A7C15ULL;
};
```

```rust
type Vec2 = (f64, f64);

fn sub(a: Vec2, b: Vec2) -> Vec2 { (a.0 - b.0, a.1 - b.1) }
fn length(v: Vec2) -> f64 { v.0.hypot(v.1) }
fn scale_to(v: Vec2, len: f64) -> Vec2 {
    let mag = length(v);
    let mag = if mag == 0.0 { 1e-6 } else { mag };
    (v.0 / mag * len, v.1 / mag * len)
}
fn clamp_len(v: Vec2, max_len: f64) -> Vec2 {
    let mag = length(v);
    if mag <= max_len || mag < 1e-6 { v } else { scale_to(v, max_len) }
}

pub struct SteeringAgent {
    pub pos: Vec2,
    pub vel: Vec2,
    max_speed: f64,
    max_force: f64,
    wander_angle: f64,
    rng_state: u64,
}

impl SteeringAgent {
    pub fn new(pos: Vec2) -> Self { Self::with_limits(pos, 4.0, 0.5) }
    pub fn with_limits(pos: Vec2, max_speed: f64, max_force: f64) -> Self {
        SteeringAgent { pos, vel: (0.0, 0.0), max_speed, max_force,
                        wander_angle: 0.0, rng_state: 0x9E3779B97F4A7C15 }
    }
    pub fn seek(&self, target: Vec2) -> Vec2 {
        let desired = scale_to(sub(target, self.pos), self.max_speed);
        clamp_len(sub(desired, self.vel), self.max_force)
    }
    pub fn flee(&self, target: Vec2) -> Vec2 {
        let desired = scale_to(sub(self.pos, target), self.max_speed);
        clamp_len(sub(desired, self.vel), self.max_force)
    }
    pub fn arrive(&self, target: Vec2, slow_radius: f64) -> Vec2 {
        let offset = sub(target, self.pos);
        let dist = length(offset);
        let speed = if dist > 0.0 {
            self.max_speed * (dist / slow_radius).min(1.0)
        } else { 0.0 };
        let desired = if dist > 1e-6 { scale_to(offset, speed) } else { (0.0, 0.0) };
        clamp_len(sub(desired, self.vel), self.max_force)
    }
    pub fn wander(&mut self, circle_dist: f64, circle_radius: f64, jitter: f64) -> Vec2 {
        // 固定シードの自前乱数で再現可能にする
        self.wander_angle += (self.next_uniform() * 2.0 - 1.0) * jitter;
        let heading = if length(self.vel) > 1e-6 {
            self.vel.1.atan2(self.vel.0)
        } else { 0.0 };
        let center = (self.pos.0 + heading.cos() * circle_dist,
                      self.pos.1 + heading.sin() * circle_dist);
        let target = (center.0 + self.wander_angle.cos() * circle_radius,
                      center.1 + self.wander_angle.sin() * circle_radius);
        self.seek(target)
    }
    pub fn update(&mut self, steering: Vec2, dt: f64) {
        self.vel = clamp_len((self.vel.0 + steering.0 * dt,
                              self.vel.1 + steering.1 * dt), self.max_speed);
        self.pos = (self.pos.0 + self.vel.0 * dt, self.pos.1 + self.vel.1 * dt);
    }
    fn next_uniform(&mut self) -> f64 {  // xorshift64*、[0, 1)
        self.rng_state ^= self.rng_state >> 12;
        self.rng_state ^= self.rng_state << 25;
        self.rng_state ^= self.rng_state >> 27;
        let x = self.rng_state.wrapping_mul(2685821657736338717);
        (x >> 11) as f64 * (1.0 / 9007199254740992.0)
    }
}
```

```csharp
using System;

class SteeringAgent
{
    public (double X, double Y) Pos;
    public (double X, double Y) Vel = (0.0, 0.0);
    private readonly double _maxSpeed;
    private readonly double _maxForce;
    private double _wanderAngle;
    private ulong _rngState = 0x9E3779B97F4A7C15UL;

    public SteeringAgent((double X, double Y) pos, double maxSpeed = 4.0, double maxForce = 0.5)
    {
        Pos = pos;
        _maxSpeed = maxSpeed;
        _maxForce = maxForce;
    }

    private static (double X, double Y) Sub((double X, double Y) a, (double X, double Y) b)
        => (a.X - b.X, a.Y - b.Y);
    private static double Length((double X, double Y) v)
        => Math.Sqrt(v.X * v.X + v.Y * v.Y);
    private static (double X, double Y) ScaleTo((double X, double Y) v, double length)
    {
        double mag = Length(v);
        if (mag == 0.0) mag = 1e-6;
        return (v.X / mag * length, v.Y / mag * length);
    }
    private static (double X, double Y) ClampLen((double X, double Y) v, double maxLen)
    {
        double mag = Length(v);
        return mag <= maxLen || mag < 1e-6 ? v : ScaleTo(v, maxLen);
    }

    public (double X, double Y) Seek((double X, double Y) target)
    {
        var desired = ScaleTo(Sub(target, Pos), _maxSpeed);
        return ClampLen(Sub(desired, Vel), _maxForce);
    }
    public (double X, double Y) Flee((double X, double Y) target)
    {
        var desired = ScaleTo(Sub(Pos, target), _maxSpeed);
        return ClampLen(Sub(desired, Vel), _maxForce);
    }
    public (double X, double Y) Arrive((double X, double Y) target, double slowRadius = 3.0)
    {
        var offset = Sub(target, Pos);
        double dist = Length(offset);
        double speed = dist > 0.0 ? _maxSpeed * Math.Min(dist / slowRadius, 1.0) : 0.0;
        var desired = dist > 1e-6 ? ScaleTo(offset, speed) : (0.0, 0.0);
        return ClampLen(Sub(desired, Vel), _maxForce);
    }
    public (double X, double Y) Wander(double circleDist = 3.0, double circleRadius = 1.5, double jitter = 0.3)
    {
        // 固定シードの自前乱数で再現可能にする
        _wanderAngle += (NextUniform() * 2.0 - 1.0) * jitter;
        double heading = Length(Vel) > 1e-6 ? Math.Atan2(Vel.Y, Vel.X) : 0.0;
        var center = (Pos.X + Math.Cos(heading) * circleDist,
                      Pos.Y + Math.Sin(heading) * circleDist);
        var target = (center.Item1 + Math.Cos(_wanderAngle) * circleRadius,
                      center.Item2 + Math.Sin(_wanderAngle) * circleRadius);
        return Seek(target);
    }
    public void Update((double X, double Y) steering, double dt = 1.0)
    {
        Vel = ClampLen((Vel.X + steering.X * dt, Vel.Y + steering.Y * dt), _maxSpeed);
        Pos = (Pos.X + Vel.X * dt, Pos.Y + Vel.Y * dt);
    }
    private double NextUniform() // xorshift64*、[0, 1)
    {
        _rngState ^= _rngState >> 12;
        _rngState ^= _rngState << 25;
        _rngState ^= _rngState >> 27;
        ulong x = _rngState * 2685821657736338717UL;
        return (x >> 11) * (1.0 / 9007199254740992.0);
    }
}
```
