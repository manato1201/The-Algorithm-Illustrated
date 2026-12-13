---
name: Sidecar(サイドカー)パターン
category: デザインパターン
subcategory: 構造
complexity: 要求あたりサイドカー経由のオーバーヘッド(転送量や再試行回数に依存)
summary: アプリの隣に補助プロセスを置き、横断的関心事を肩代わりさせる。
---
## 概要

ログ収集・メトリクス・認証・再試行・TLS終端といった横断的関心事を各アプリに実装すると、言語ごとに同じ部品を作り直すことになる。Sidecar パターンは、アプリと同じホスト(同じポッド等)に補助プロセスを並置し、それらを肩代わりさせる。生まれた背景は、アプリ本体を業務ロジックに集中させつつ、運用機能を共通部品として配りたいという要求である。

## 仕組み

1. サイドカーをアプリと同居させ、通信やログの経路に割り込ませる
2. 認証付与・再試行・メトリクス記録・設定同期などをサイドカーが担う
3. アプリ本体は横断的関心事を知らず、業務ロジックだけを持つ
4. サイドカーは言語を問わず同じ部品を使い回せる。更新はアプリと別々にできる場合もあるが、同居する単位(ポッド等)のライフサイクルや互換性に制約される。再試行は冪等でない要求に適用すると二重実行になるため、対象を限る

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。要求3件のうち1件でアプリが一時失敗し、サイドカーの再試行で成功する遷移を示す。

## 特性・トレードオフ

- **共通化**: 言語・フレームワークを問わず同じ運用機能を配れる
- **運用コスト**: プロセス数が増え、リソース消費と障害点が増える
- **遅延と結合**: 経由による遅延が加わり、同居ゆえのライフサイクル管理が要る

## 使うときの注意

サイドカーに業務ロジックまで持たせると、分散したモノリスになる。肩代わりするのは横断的関心事に限るのが原則である。

## 実装例

再試行とメトリクスをサイドカーが担う例。結果は "attempts=4,success=3,metrics=4" になる。

```python
class App:
    def __init__(self):
        self.failed_once = False

    def handle(self, request):
        if request == "r1" and not self.failed_once:
            self.failed_once = True
            return False  # 一時的な失敗
        return True

class Sidecar:
    def __init__(self, app):
        self.app = app
        self.attempts = 0
        self.succeeded = 0
        self.metrics = 0

    def request(self, req):
        for _ in range(2):  # 最大1回だけ再試行
            self.attempts += 1
            self.metrics += 1  # 認証付与と記録はサイドカーの仕事
            if self.app.handle(req):
                self.succeeded += 1
                return True
        return False

def demo():
    sidecar = Sidecar(App())
    for req in ["r1", "r2", "r3"]:
        sidecar.request(req)
    return (f"attempts={sidecar.attempts},success={sidecar.succeeded},"
            f"metrics={sidecar.metrics}")
```

```typescript
class App {
  private failedOnce = false;
  handle(request: string): boolean {
    if (request === "r1" && !this.failedOnce) {
      this.failedOnce = true;
      return false; // 一時的な失敗
    }
    return true;
  }
}
class Sidecar {
  attempts = 0;
  succeeded = 0;
  metrics = 0;
  private app: App;
  constructor(app: App) { this.app = app; }
  request(req: string): boolean {
    for (let i = 0; i < 2; i++) { // 最大1回だけ再試行
      this.attempts++;
      this.metrics++; // 認証付与と記録はサイドカーの仕事
      if (this.app.handle(req)) {
        this.succeeded++;
        return true;
      }
    }
    return false;
  }
}
function demo(): string {
  const sidecar = new Sidecar(new App());
  for (const req of ["r1", "r2", "r3"]) sidecar.request(req);
  return `attempts=${sidecar.attempts},success=${sidecar.succeeded},metrics=${sidecar.metrics}`;
}
```

```cpp
#include <string>

class App {
    bool failedOnce = false;
public:
    bool handle(const std::string& request) {
        if (request == "r1" && !failedOnce) {
            failedOnce = true;
            return false;  // 一時的な失敗
        }
        return true;
    }
};

class Sidecar {
    App app;
public:
    int attempts = 0;
    int succeeded = 0;
    int metrics = 0;
    bool request(const std::string& req) {
        for (int i = 0; i < 2; i++) {  // 最大1回だけ再試行
            attempts++;
            metrics++;  // 認証付与と記録はサイドカーの仕事
            if (app.handle(req)) { succeeded++; return true; }
        }
        return false;
    }
};

std::string demo() {
    Sidecar sidecar;
    for (const std::string& req : {"r1", "r2", "r3"}) sidecar.request(req);
    return "attempts=" + std::to_string(sidecar.attempts)
         + ",success=" + std::to_string(sidecar.succeeded)
         + ",metrics=" + std::to_string(sidecar.metrics);
}
```

```rust
struct App { failed_once: bool }

impl App {
    fn handle(&mut self, request: &str) -> bool {
        if request == "r1" && !self.failed_once {
            self.failed_once = true;
            return false; // 一時的な失敗
        }
        true
    }
}

struct Sidecar {
    app: App,
    attempts: i32,
    succeeded: i32,
    metrics: i32,
}

impl Sidecar {
    fn request(&mut self, req: &str) -> bool {
        for _ in 0..2 { // 最大1回だけ再試行
            self.attempts += 1;
            self.metrics += 1; // 認証付与と記録はサイドカーの仕事
            if self.app.handle(req) {
                self.succeeded += 1;
                return true;
            }
        }
        false
    }
}

fn demo() -> String {
    let mut sidecar = Sidecar {
        app: App { failed_once: false },
        attempts: 0, succeeded: 0, metrics: 0,
    };
    for req in ["r1", "r2", "r3"] {
        sidecar.request(req);
    }
    format!("attempts={},success={},metrics={}",
        sidecar.attempts, sidecar.succeeded, sidecar.metrics)
}
```

```csharp
class App
{
    private bool failedOnce;
    public bool Handle(string request)
    {
        if (request == "r1" && !failedOnce)
        {
            failedOnce = true;
            return false; // 一時的な失敗
        }
        return true;
    }
}

class Sidecar
{
    private readonly App app = new();
    public int Attempts { get; private set; }
    public int Succeeded { get; private set; }
    public int Metrics { get; private set; }

    public bool Request(string req)
    {
        for (int i = 0; i < 2; i++) // 最大1回だけ再試行
        {
            Attempts++;
            Metrics++; // 認証付与と記録はサイドカーの仕事
            if (app.Handle(req)) { Succeeded++; return true; }
        }
        return false;
    }
}

static class SidecarDemo
{
    public static string Demo()
    {
        var sidecar = new Sidecar();
        foreach (var req in new[] { "r1", "r2", "r3" })
            sidecar.Request(req);
        return $"attempts={sidecar.Attempts},success={sidecar.Succeeded},metrics={sidecar.Metrics}";
    }
}
```
