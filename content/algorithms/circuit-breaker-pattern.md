---
name: Circuit Breaker(サーキットブレーカー)パターン
category: デザインパターン
subcategory: 振る舞い
complexity: 呼び出しあたり定数時間の状態判定
summary: 失敗が続く依存先への呼び出しを遮断し、連鎖障害と無駄な待ちを防ぐ。
---
## 概要

依存先が障害中でも呼び出し続ければ、タイムアウト待ちでスレッドが滞留し、障害が呼び出し側全体へ連鎖する。Circuit Breaker は電気のブレーカーのように、失敗がしきい値を超えたら回路を開いて呼び出しを即時拒否し、一定時間後に試行を限定的に許して回復を確認する。生まれた背景は、分散システムで部分的な障害を全体へ波及させないための防御である。

## 仕組み

1. closed: 通常通り呼び出し、失敗を数える(連続失敗数で判定する方式のほか、時間窓内の失敗率や遅い呼び出しの割合で判定する方式もある)
2. しきい値に達したら open へ移り、以後の呼び出しは依存先へ送らず即時拒否する
3. クールダウン後に half-open へ移り、試行(プローブ)を限定的に許す
4. プローブが成功すれば closed へ戻り、失敗すれば open へ戻る

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。失敗3回で遮断し、拒否2件の後にプローブ成功で復帰する状態遷移を示す。

## 特性・トレードオフ

- **連鎖の遮断**: 障害中の依存先を叩かず、呼び出し側の資源を守る
- **調整の難しさ**: しきい値が低すぎると一時的な失敗で遮断し、高すぎると防御が遅れる
- **拒否時の代替**: 即時拒否を受ける側に、キャッシュや縮退応答などの備えが要る

## よくある誤解

再試行(リトライ)の代替ではない。むしろ無制限な再試行は障害を悪化させるため、ブレーカーと組み合わせて総量を抑えるのが一般的である。

## 実装例

失敗・遮断・プローブ成功の遷移を模した例。結果は "closed,rejected=2,success=2" になる。

```python
class CircuitBreaker:
    def __init__(self, threshold=3):
        self.state = "closed"
        self.failures = 0
        self.threshold = threshold
        self.rejected = 0
        self.succeeded = 0

    def call(self, will_succeed):
        if self.state == "open":
            self.rejected += 1  # 依存先へ送らず即時拒否
            return
        if will_succeed:
            self.succeeded += 1
            self.failures = 0
            self.state = "closed"
        else:
            self.failures += 1
            if self.failures >= self.threshold:
                self.state = "open"

    def cooldown_elapsed(self):
        if self.state == "open":
            self.state = "half-open"

def demo():
    cb = CircuitBreaker()
    for _ in range(3):
        cb.call(False)   # 連続失敗で遮断
    cb.call(True)        # open中は拒否
    cb.call(True)        # open中は拒否
    cb.cooldown_elapsed()
    cb.call(True)        # プローブ成功で復帰
    cb.call(True)
    return f"{cb.state},rejected={cb.rejected},success={cb.succeeded}"
```

```typescript
class CircuitBreaker {
  state: "closed" | "open" | "half-open" = "closed";
  private failures = 0;
  rejected = 0;
  succeeded = 0;
  private threshold: number;
  constructor(threshold = 3) { this.threshold = threshold; }
  call(willSucceed: boolean): void {
    if (this.state === "open") {
      this.rejected++; // 依存先へ送らず即時拒否
      return;
    }
    if (willSucceed) {
      this.succeeded++;
      this.failures = 0;
      this.state = "closed";
    } else {
      this.failures++;
      if (this.failures >= this.threshold) this.state = "open";
    }
  }
  cooldownElapsed(): void {
    if (this.state === "open") this.state = "half-open";
  }
}
function demo(): string {
  const cb = new CircuitBreaker();
  for (let i = 0; i < 3; i++) cb.call(false); // 連続失敗で遮断
  cb.call(true); // open中は拒否
  cb.call(true);
  cb.cooldownElapsed();
  cb.call(true); // プローブ成功で復帰
  cb.call(true);
  return `${cb.state},rejected=${cb.rejected},success=${cb.succeeded}`;
}
```

```cpp
#include <string>

class CircuitBreaker {
    int failures = 0;
    int threshold = 3;
public:
    std::string state = "closed";
    int rejected = 0;
    int succeeded = 0;
    void call(bool willSucceed) {
        if (state == "open") { rejected++; return; }  // 即時拒否
        if (willSucceed) {
            succeeded++;
            failures = 0;
            state = "closed";
        } else {
            failures++;
            if (failures >= threshold) state = "open";
        }
    }
    void cooldownElapsed() {
        if (state == "open") state = "half-open";
    }
};

std::string demo() {
    CircuitBreaker cb;
    for (int i = 0; i < 3; i++) cb.call(false);  // 連続失敗で遮断
    cb.call(true);  // open中は拒否
    cb.call(true);
    cb.cooldownElapsed();
    cb.call(true);  // プローブ成功で復帰
    cb.call(true);
    return cb.state + ",rejected=" + std::to_string(cb.rejected)
         + ",success=" + std::to_string(cb.succeeded);
}
```

```rust
struct CircuitBreaker {
    state: &'static str,
    failures: i32,
    threshold: i32,
    rejected: i32,
    succeeded: i32,
}

impl CircuitBreaker {
    fn call(&mut self, will_succeed: bool) {
        if self.state == "open" {
            self.rejected += 1; // 依存先へ送らず即時拒否
            return;
        }
        if will_succeed {
            self.succeeded += 1;
            self.failures = 0;
            self.state = "closed";
        } else {
            self.failures += 1;
            if self.failures >= self.threshold {
                self.state = "open";
            }
        }
    }
    fn cooldown_elapsed(&mut self) {
        if self.state == "open" {
            self.state = "half-open";
        }
    }
}

fn demo() -> String {
    let mut cb = CircuitBreaker {
        state: "closed", failures: 0, threshold: 3, rejected: 0, succeeded: 0,
    };
    for _ in 0..3 { cb.call(false); } // 連続失敗で遮断
    cb.call(true); // open中は拒否
    cb.call(true);
    cb.cooldown_elapsed();
    cb.call(true); // プローブ成功で復帰
    cb.call(true);
    format!("{},rejected={},success={}", cb.state, cb.rejected, cb.succeeded)
}
```

```csharp
class CircuitBreaker
{
    public string State { get; private set; } = "closed";
    private int failures;
    private readonly int threshold = 3;
    public int Rejected { get; private set; }
    public int Succeeded { get; private set; }

    public void Call(bool willSucceed)
    {
        if (State == "open") { Rejected++; return; } // 即時拒否
        if (willSucceed)
        {
            Succeeded++;
            failures = 0;
            State = "closed";
        }
        else
        {
            failures++;
            if (failures >= threshold) State = "open";
        }
    }
    public void CooldownElapsed()
    {
        if (State == "open") State = "half-open";
    }
}

static class CircuitBreakerDemo
{
    public static string Demo()
    {
        var cb = new CircuitBreaker();
        for (int i = 0; i < 3; i++) cb.Call(false); // 連続失敗で遮断
        cb.Call(true); // open中は拒否
        cb.Call(true);
        cb.CooldownElapsed();
        cb.Call(true); // プローブ成功で復帰
        cb.Call(true);
        return $"{cb.State},rejected={cb.Rejected},success={cb.Succeeded}";
    }
}
```
