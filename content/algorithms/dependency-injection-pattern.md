---
name: Dependency Injection(依存性注入)
category: デザインパターン
subcategory: 生成
complexity: 解決は依存グラフの大きさに比例
summary: 依存先を自分で作らず外から受け取り、結合を弱めて差し替え可能にする。
---
## 概要

クラスが依存先を内部で new すると、その実装に強く結合し、テストで偽物に差し替えることも、実装を切り替えることも難しくなる。Dependency Injection は、依存先の生成を外側(組み立て役やコンテナ)に任せ、クラスはコンストラクタなどで受け取るだけにする。生まれた背景は、部品の組み立てと部品の仕事を分離し、テスト可能性と交換可能性を高めたいという要求である。

## 仕組み

1. クラスは依存先を抽象(インターフェース)として宣言し、生成はしない
2. 組み立て役(コンポジションルートやDIコンテナ)が依存グラフを解決して注入する
3. コンテナを使う場合は寿命も管理できる: singleton は1個を共有、transient は解決のたびに新規生成する、など(寿命の区分はコンテナの機能で、DIそのものの要件ではない)
4. テストでは同じ注入箇所へ偽物やスタブを渡す

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。Logger(singleton)・Repo・App(transient)を2回解決し、生成個数が1・2・2になる遷移を示す。

## 特性・トレードオフ

- **テスト・交換のしやすさ**: 依存先を差し替えるだけで振る舞いを切り替えられる
- **組み立ての複雑さ**: 依存グラフが大きくなると、登録漏れや循環依存の診断が難しくなる
- **見通しの低下**: 何が注入されるかは実行時の登録次第になり、静的に追いにくい場合がある

## よくある誤解

DIコンテナの導入が目的ではない。手作業でコンストラクタへ渡すだけでも依存性注入であり、小規模ならその方が単純で追跡しやすい。

## 実装例

Logger を共有しつつ App を2回組み立てる例。結果は "Logger=1,Repo=2,App=2" になる。

```python
counts = {"Logger": 0, "Repo": 0, "App": 0}

class Logger:
    def __init__(self):
        counts["Logger"] += 1

class Repo:
    def __init__(self, logger):  # 依存は受け取るだけ
        counts["Repo"] += 1
        self.logger = logger

class App:
    def __init__(self, repo, logger):
        counts["App"] += 1
        self.repo = repo
        self.logger = logger

def demo():
    logger = Logger()  # singleton: 1個を共有する
    for _ in range(2):  # transient: 解決のたび新規
        App(Repo(logger), logger)
    return ",".join(f"{k}={v}" for k, v in counts.items())
```

```typescript
const counts = { Logger: 0, Repo: 0, App: 0 };
class Logger {
  constructor() { counts.Logger++; }
}
class Repo {
  private logger: Logger;
  constructor(logger: Logger) { counts.Repo++; this.logger = logger; } // 依存は受け取るだけ
}
class App {
  private repo: Repo;
  private logger: Logger;
  constructor(repo: Repo, logger: Logger) {
    counts.App++;
    this.repo = repo;
    this.logger = logger;
  }
}
function demo(): string {
  const logger = new Logger(); // singleton: 1個を共有する
  for (let i = 0; i < 2; i++) {
    new App(new Repo(logger), logger); // transient: 解決のたび新規
  }
  return Object.entries(counts).map(([k, v]) => `${k}=${v}`).join(",");
}
```

```cpp
#include <memory>
#include <string>

int loggerCount = 0, repoCount = 0, appCount = 0;

struct Logger { Logger() { loggerCount++; } };
struct Repo {
    std::shared_ptr<Logger> logger;
    explicit Repo(std::shared_ptr<Logger> l) : logger(l) { repoCount++; }
};
struct App {
    Repo repo;
    std::shared_ptr<Logger> logger;
    App(Repo r, std::shared_ptr<Logger> l) : repo(r), logger(l) { appCount++; }
};

std::string demo() {
    auto logger = std::make_shared<Logger>();  // singleton: 共有
    for (int i = 0; i < 2; i++) {
        App app(Repo(logger), logger);  // transient: 毎回新規
    }
    return "Logger=" + std::to_string(loggerCount)
         + ",Repo=" + std::to_string(repoCount)
         + ",App=" + std::to_string(appCount);
}
```

```rust
use std::cell::Cell;
use std::rc::Rc;

struct Logger;
struct Repo { _logger: Rc<Logger> }
struct App { _repo: Repo, _logger: Rc<Logger> }

fn demo() -> String {
    let logger_count = Cell::new(0);
    let repo_count = Cell::new(0);
    let app_count = Cell::new(0);
    // singleton: 1個を共有する
    logger_count.set(logger_count.get() + 1);
    let logger = Rc::new(Logger);
    for _ in 0..2 {
        // transient: 解決のたび新規、依存は受け取るだけ
        repo_count.set(repo_count.get() + 1);
        let repo = Repo { _logger: Rc::clone(&logger) };
        app_count.set(app_count.get() + 1);
        let _app = App { _repo: repo, _logger: Rc::clone(&logger) };
    }
    format!("Logger={},Repo={},App={}",
        logger_count.get(), repo_count.get(), app_count.get())
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

class Logger { public static int Count; public Logger() => Count++; }
class Repo
{
    public static int Count;
    private readonly Logger logger;
    public Repo(Logger logger) { Count++; this.logger = logger; } // 依存は受け取るだけ
}
class App
{
    public static int Count;
    private readonly Repo repo;
    private readonly Logger logger;
    public App(Repo repo, Logger logger) { Count++; this.repo = repo; this.logger = logger; }
}

static class DiDemo
{
    public static string Demo()
    {
        var logger = new Logger(); // singleton: 1個を共有する
        for (int i = 0; i < 2; i++)
        {
            new App(new Repo(logger), logger); // transient: 解決のたび新規
        }
        return $"Logger={Logger.Count},Repo={Repo.Count},App={App.Count}";
    }
}
```
