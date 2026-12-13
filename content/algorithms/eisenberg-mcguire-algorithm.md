---
name: アイゼンバーグ・マクガイアのアルゴリズム
category: 並行処理・並列アルゴリズム
subcategory: 同期・相互排他
complexity: O(n)(1回の臨界区間への出入りあたり、n参加プロセス数)
summary: ピーターソンのアルゴリズムの「フラグと順番」という発想を任意の数のプロセスへ一般化し、共有変数だけで公平な相互排他とデッドロックのない進行を保証する古典的なN者間相互排他アルゴリズム。
---

## 概要

[ピーターソンのアルゴリズム](/algorithms/petersons-algorithm)は2プロセス間の相互排他を「フラグ」と「順番(turn)」という2つの共有変数だけで美しく解決するが、3プロセス以上に素直に拡張しようとすると、単純な組み合わせでは正しさの証明が破綻してしまう。1972年にマレー・アイゼンバーグとマイケル・マクガイアが発表したこのアルゴリズムは、ピーターソンのアルゴリズムと同じ発想の骨格——「各プロセスが自分の状態をフラグとして公開する」「共有の`turn`変数が優先権を管理する」——を保ったまま、任意の数`n`のプロセスに対して正しく機能するよう巧妙に一般化した、N者間相互排他問題の古典的な解法である。[Lamportのベーカリーアルゴリズム](/algorithms/bakery-algorithm)が「整理券番号」という別の発想でN者間相互排他を解くのに対し、アイゼンバーグ・マクガイアのアルゴリズムは各プロセスの状態(何もしていない・入りたい・臨界区間にいる)を巡回的にスキャンすることで同じ問題を解く点が対照的である。

## 仕組み

1. 各プロセス`i`の状態を表す共有配列`flag[n]`を用意する。各要素は「何もしていない(idle)」「入りたい(want-in)」「臨界区間にいる(in-cs)」の3値のいずれかを取り、初期値は全てidleとする。加えて、現在の優先プロセスを示す共有変数`turn`を用意する
2. プロセス`i`が臨界区間に入りたいとき、まず`flag[i] = want-in`とする。続けて、`turn`から始めて自分自身`i`に到達するまで、他プロセスを巡回的にスキャンする——スキャン中にidleでないプロセス`j`(=何かしたがっている、または既に臨界区間にいる)を見つけたら、スキャンの開始点を`turn`に戻してやり直す。全員がidleのまま`i`まで巡回できたら、次に進む
3. `flag[i] = in-cs`とし、他の全プロセスの`flag`を確認する——もし自分以外に`in-cs`のプロセスが1つでもいれば(誰かが既に臨界区間にいる)、手順2からやり直す
4. 誰も`in-cs`でないことを確認できたら、さらに`turn`が自分でなく、かつ`turn`が指すプロセスがidleでない場合は(=自分より優先すべき他の希望者がいる可能性がある)、手順2からやり直す。これらの条件をすべてクリアしたら、`turn = i`として自分に優先権を設定し、安全に臨界区間へ入る
5. 臨界区間の処理が終わったら、`turn`の次から巡回的にスキャンし、idleでない(=次に入りたがっている)最初のプロセス`j`を見つけて`turn = j`とする(誰も待っていなければ最終的に自分自身に戻ってくる)。その後`flag[i] = idle`として意思表示を取り下げる

## 特性・トレードオフ

- **計算量**: 臨界区間への出入りのたびに、他の全`n-1`プロセスの`flag`を確認する巡回スキャンが複数回発生しうるため`O(n)`。[ピーターソンのアルゴリズム](/algorithms/petersons-algorithm)の`O(1)`と比べるとコストは増えるが、任意の`n`に対応できる一般性を獲得している
- **相互排他・デッドロックフリー・有界待機を満たす**: このアルゴリズムは、2プロセスが同時に臨界区間に入らないこと(相互排他)、入りたいプロセスが存在すれば誰かが必ず入れること(デッドロックフリー)、特定のプロセスが無限に待たされ続けないこと(有界待機、最大`n-1`回他プロセスに追い越されるだけで済む)を満たすことが証明されている。`turn`変数による巡回的な優先権の管理が、[ピーターソンのアルゴリズム](/algorithms/petersons-algorithm)における「相手に順番を譲る」発想をN者間に一般化する鍵になっている
- **[Lamportのベーカリーアルゴリズム](/algorithms/bakery-algorithm)との比較**: ベーカリーアルゴリズムは各プロセスが整理券番号を取り、番号順に並ぶという発想で公平性(FIFO性)を厳密に保証するのに対し、アイゼンバーグ・マクガイアのアルゴリズムは巡回スキャンによる優先権の受け渡しで待機回数の上限を保証する——両者とも共有変数の読み書きだけでハードウェアのアトミック命令を必要としない点は共通しているが、内部の仕組みは大きく異なる
- **ビジーウェイトのコスト**: [ピーターソンのアルゴリズム](/algorithms/petersons-algorithm)と同様、待機中のプロセスは条件を満たすまでスピンし続けるため、CPU資源を浪費する。実務では長い待機が想定される場面ではセマフォやミューテックスのようなブロッキング型の同期機構が使われる
- **使いどころ**: N者間相互排他問題の理論的理解、[ピーターソンのアルゴリズム](/algorithms/petersons-algorithm)の発想が2プロセスを超えてどのように一般化されるかを学ぶ教育的な事例。実務では[MCSロック](/algorithms/mcs-lock)のようなキューベースのスケーラブルな同期機構やハードウェアのアトミック命令を使う手法が主流だが、共有変数のみによる古典的なN者間相互排他の解法として今も参照される

## 実装例

各プロセスを、アルゴリズムの手順に対応する状態機械(意思表示→巡回スキャン1→in-cs宣言→巡回スキャン2→最終チェック→臨界区間→後継探索)として表現し、スケジューラが1ステップずつ交互に進める決定論的シミュレーションで検証する。全プロセスが同時に臨界区間に入っていないこと(`maxConcurrentCs <= 1`)を確認する。

```python
FLAG_IDLE, FLAG_WANT, FLAG_INCS = range(3)
ST_WANT, ST_SCAN1, ST_SETINCS, ST_SCAN2, ST_EXITCHECK, ST_CS, ST_EXITSCAN, ST_DONE = range(8)


class Shared:
    def __init__(self, n: int) -> None:
        self.flag = [FLAG_IDLE] * n
        self.turn = 0
        self.in_cs = [False] * n
        self.max_concurrent_cs = 0
        self.entries = [0] * n


class Process:
    def __init__(self, pid: int, n: int, target_rounds: int) -> None:
        self.id = pid
        self.n = n
        self.state = ST_WANT
        self.j = 0
        self.rounds_done = 0
        self.target_rounds = target_rounds

    def step(self, shared: Shared) -> None:
        n, i = self.n, self.id
        if self.state == ST_WANT:
            shared.flag[i] = FLAG_WANT
            self.j = shared.turn
            self.state = ST_SCAN1
        elif self.state == ST_SCAN1:
            if self.j == i:
                self.state = ST_SETINCS
            elif shared.flag[self.j] != FLAG_IDLE:
                self.j = shared.turn  # 誰か動いている => スキャンをturnからやり直す
            else:
                self.j = (self.j + 1) % n
        elif self.state == ST_SETINCS:
            shared.flag[i] = FLAG_INCS
            self.j = 0
            self.state = ST_SCAN2
        elif self.state == ST_SCAN2:
            if self.j < n and (self.j == i or shared.flag[self.j] != FLAG_INCS):
                self.j += 1
            else:
                self.state = ST_EXITCHECK
        elif self.state == ST_EXITCHECK:
            if self.j < n or (shared.turn != i and shared.flag[shared.turn] != FLAG_IDLE):
                self.state = ST_WANT  # 競合の可能性 => 最初からやり直す
            else:
                shared.turn = i
                self.state = ST_CS
        elif self.state == ST_CS:
            shared.in_cs[i] = True
            shared.max_concurrent_cs = max(shared.max_concurrent_cs, sum(shared.in_cs))
            shared.entries[i] += 1
            self.j = (shared.turn + 1) % n
            self.state = ST_EXITSCAN
        elif self.state == ST_EXITSCAN:
            if shared.flag[self.j] == FLAG_IDLE:
                self.j = (self.j + 1) % n  # 次に入りたがっているプロセスを探す
            else:
                shared.turn = self.j
                shared.flag[i] = FLAG_IDLE
                shared.in_cs[i] = False
                self.rounds_done += 1
                self.state = ST_WANT if self.rounds_done < self.target_rounds else ST_DONE


def run_simulation(n: int, schedule: list[int], rounds_per_process: int) -> tuple[Shared, list[Process]]:
    shared = Shared(n)
    procs = [Process(pid, n, rounds_per_process) for pid in range(n)]
    idx = 0
    while any(p.state != ST_DONE for p in procs):
        pid = schedule[idx % len(schedule)]
        idx += 1
        if procs[pid].state != ST_DONE:
            procs[pid].step(shared)
    return shared, procs
```

```typescript
const FLAG_IDLE = 0,
  FLAG_WANT = 1,
  FLAG_INCS = 2;
const ST_WANT = 0,
  ST_SCAN1 = 1,
  ST_SETINCS = 2,
  ST_SCAN2 = 3,
  ST_EXITCHECK = 4,
  ST_CS = 5,
  ST_EXITSCAN = 6,
  ST_DONE = 7;

class Shared {
  flag: number[];
  turn = 0;
  inCs: boolean[];
  maxConcurrentCs = 0;
  entries: number[];

  constructor(n: number) {
    this.flag = new Array(n).fill(FLAG_IDLE);
    this.inCs = new Array(n).fill(false);
    this.entries = new Array(n).fill(0);
  }
}

class Proc {
  state = ST_WANT;
  j = 0;
  roundsDone = 0;

  constructor(
    public id: number,
    private n: number,
    private targetRounds: number,
  ) {}

  step(shared: Shared): void {
    const { n, id: i } = this;
    if (this.state === ST_WANT) {
      shared.flag[i] = FLAG_WANT;
      this.j = shared.turn;
      this.state = ST_SCAN1;
    } else if (this.state === ST_SCAN1) {
      if (this.j === i) {
        this.state = ST_SETINCS;
      } else if (shared.flag[this.j] !== FLAG_IDLE) {
        this.j = shared.turn; // 誰か動いている => スキャンをturnからやり直す
      } else {
        this.j = (this.j + 1) % n;
      }
    } else if (this.state === ST_SETINCS) {
      shared.flag[i] = FLAG_INCS;
      this.j = 0;
      this.state = ST_SCAN2;
    } else if (this.state === ST_SCAN2) {
      if (this.j < n && (this.j === i || shared.flag[this.j] !== FLAG_INCS)) {
        this.j++;
      } else {
        this.state = ST_EXITCHECK;
      }
    } else if (this.state === ST_EXITCHECK) {
      if (
        this.j < n ||
        (shared.turn !== i && shared.flag[shared.turn] !== FLAG_IDLE)
      ) {
        this.state = ST_WANT; // 競合の可能性 => 最初からやり直す
      } else {
        shared.turn = i;
        this.state = ST_CS;
      }
    } else if (this.state === ST_CS) {
      shared.inCs[i] = true;
      const concurrent = shared.inCs.filter(Boolean).length;
      shared.maxConcurrentCs = Math.max(shared.maxConcurrentCs, concurrent);
      shared.entries[i]++;
      this.j = (shared.turn + 1) % n;
      this.state = ST_EXITSCAN;
    } else if (this.state === ST_EXITSCAN) {
      if (shared.flag[this.j] === FLAG_IDLE) {
        this.j = (this.j + 1) % n; // 次に入りたがっているプロセスを探す
      } else {
        shared.turn = this.j;
        shared.flag[i] = FLAG_IDLE;
        shared.inCs[i] = false;
        this.roundsDone++;
        this.state = this.roundsDone < this.targetRounds ? ST_WANT : ST_DONE;
      }
    }
  }
}

function runSimulation(
  n: number,
  schedule: number[],
  roundsPerProcess: number,
): { shared: Shared; procs: Proc[] } {
  const shared = new Shared(n);
  const procs = Array.from(
    { length: n },
    (_, pid) => new Proc(pid, n, roundsPerProcess),
  );
  let idx = 0;
  while (procs.some((p) => p.state !== ST_DONE)) {
    const pid = schedule[idx % schedule.length];
    idx++;
    if (procs[pid].state !== ST_DONE) procs[pid].step(shared);
  }
  return { shared, procs };
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <utility>
#include <vector>

constexpr int FLAG_IDLE = 0, FLAG_WANT = 1, FLAG_INCS = 2;
constexpr int ST_WANT = 0, ST_SCAN1 = 1, ST_SETINCS = 2, ST_SCAN2 = 3,
              ST_EXITCHECK = 4, ST_CS = 5, ST_EXITSCAN = 6, ST_DONE = 7;

struct Shared {
    std::vector<int> flag, entries;
    std::vector<bool> in_cs;
    int turn = 0, max_concurrent_cs = 0;
    explicit Shared(int n) : flag(n, FLAG_IDLE), entries(n, 0), in_cs(n, false) {}
};

struct Process {
    int id, n, state = ST_WANT, j = 0, rounds_done = 0, target_rounds;
    Process(int pid, int n_, int target) : id(pid), n(n_), target_rounds(target) {}

    void step(Shared& shared) {
        int i = id;
        if (state == ST_WANT) {
            shared.flag[i] = FLAG_WANT;
            j = shared.turn;
            state = ST_SCAN1;
        } else if (state == ST_SCAN1) {
            if (j == i) state = ST_SETINCS;
            else if (shared.flag[j] != FLAG_IDLE) j = shared.turn;  // スキャンをやり直す
            else j = (j + 1) % n;
        } else if (state == ST_SETINCS) {
            shared.flag[i] = FLAG_INCS;
            j = 0;
            state = ST_SCAN2;
        } else if (state == ST_SCAN2) {
            if (j < n && (j == i || shared.flag[j] != FLAG_INCS)) ++j;
            else state = ST_EXITCHECK;
        } else if (state == ST_EXITCHECK) {
            if (j < n || (shared.turn != i && shared.flag[shared.turn] != FLAG_IDLE))
                state = ST_WANT;  // 競合の可能性 => 最初からやり直す
            else {
                shared.turn = i;
                state = ST_CS;
            }
        } else if (state == ST_CS) {
            shared.in_cs[i] = true;
            int concurrent = std::accumulate(shared.in_cs.begin(), shared.in_cs.end(), 0);
            shared.max_concurrent_cs = std::max(shared.max_concurrent_cs, concurrent);
            ++shared.entries[i];
            j = (shared.turn + 1) % n;
            state = ST_EXITSCAN;
        } else if (state == ST_EXITSCAN) {
            if (shared.flag[j] == FLAG_IDLE) {
                j = (j + 1) % n;  // 次に入りたがっているプロセスを探す
            } else {
                shared.turn = j;
                shared.flag[i] = FLAG_IDLE;
                shared.in_cs[i] = false;
                ++rounds_done;
                state = rounds_done < target_rounds ? ST_WANT : ST_DONE;
            }
        }
    }
};

std::pair<Shared, std::vector<Process>> run_simulation(
    int n, const std::vector<int>& schedule, int rounds_per_process) {
    Shared shared(n);
    std::vector<Process> procs;
    for (int pid = 0; pid < n; ++pid) procs.emplace_back(pid, n, rounds_per_process);
    size_t idx = 0;
    auto all_done = [&] {
        return std::all_of(procs.begin(), procs.end(),
                           [](const Process& p) { return p.state == ST_DONE; });
    };
    while (!all_done()) {
        int pid = schedule[idx++ % schedule.size()];
        if (procs[pid].state != ST_DONE) procs[pid].step(shared);
    }
    return {std::move(shared), std::move(procs)};
}
```

```rust
const FLAG_IDLE: i32 = 0;
const FLAG_WANT: i32 = 1;
const FLAG_INCS: i32 = 2;
const ST_WANT: i32 = 0;
const ST_SCAN1: i32 = 1;
const ST_SETINCS: i32 = 2;
const ST_SCAN2: i32 = 3;
const ST_EXITCHECK: i32 = 4;
const ST_CS: i32 = 5;
const ST_EXITSCAN: i32 = 6;
const ST_DONE: i32 = 7;

struct Shared {
    flag: Vec<i32>,
    turn: usize,
    in_cs: Vec<bool>,
    max_concurrent_cs: usize,
    entries: Vec<i32>,
}

struct Process {
    id: usize,
    n: usize,
    state: i32,
    j: usize,
    rounds_done: i32,
    target_rounds: i32,
}

impl Process {
    fn step(&mut self, shared: &mut Shared) {
        let (n, i) = (self.n, self.id);
        match self.state {
            ST_WANT => {
                shared.flag[i] = FLAG_WANT;
                self.j = shared.turn;
                self.state = ST_SCAN1;
            }
            ST_SCAN1 => {
                if self.j == i {
                    self.state = ST_SETINCS;
                } else if shared.flag[self.j] != FLAG_IDLE {
                    self.j = shared.turn; // 誰か動いている => スキャンをやり直す
                } else {
                    self.j = (self.j + 1) % n;
                }
            }
            ST_SETINCS => {
                shared.flag[i] = FLAG_INCS;
                self.j = 0;
                self.state = ST_SCAN2;
            }
            ST_SCAN2 => {
                if self.j < n && (self.j == i || shared.flag[self.j] != FLAG_INCS) {
                    self.j += 1;
                } else {
                    self.state = ST_EXITCHECK;
                }
            }
            ST_EXITCHECK => {
                if self.j < n
                    || (shared.turn != i && shared.flag[shared.turn] != FLAG_IDLE)
                {
                    self.state = ST_WANT; // 競合の可能性 => 最初からやり直す
                } else {
                    shared.turn = i;
                    self.state = ST_CS;
                }
            }
            ST_CS => {
                shared.in_cs[i] = true;
                let concurrent = shared.in_cs.iter().filter(|&&b| b).count();
                shared.max_concurrent_cs = shared.max_concurrent_cs.max(concurrent);
                shared.entries[i] += 1;
                self.j = (shared.turn + 1) % n;
                self.state = ST_EXITSCAN;
            }
            ST_EXITSCAN => {
                if shared.flag[self.j] == FLAG_IDLE {
                    self.j = (self.j + 1) % n; // 次に入りたがっているプロセスを探す
                } else {
                    shared.turn = self.j;
                    shared.flag[i] = FLAG_IDLE;
                    shared.in_cs[i] = false;
                    self.rounds_done += 1;
                    self.state =
                        if self.rounds_done < self.target_rounds { ST_WANT } else { ST_DONE };
                }
            }
            _ => {}
        }
    }
}

fn run_simulation(n: usize, schedule: &[usize], rounds_per_process: i32) -> (Shared, Vec<Process>) {
    let mut shared = Shared {
        flag: vec![FLAG_IDLE; n],
        turn: 0,
        in_cs: vec![false; n],
        max_concurrent_cs: 0,
        entries: vec![0; n],
    };
    let mut procs: Vec<Process> = (0..n)
        .map(|pid| Process {
            id: pid, n, state: ST_WANT, j: 0, rounds_done: 0,
            target_rounds: rounds_per_process,
        })
        .collect();
    let mut idx = 0;
    while procs.iter().any(|p| p.state != ST_DONE) {
        let pid = schedule[idx % schedule.len()];
        idx += 1;
        if procs[pid].state != ST_DONE {
            procs[pid].step(&mut shared);
        }
    }
    (shared, procs)
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static class Flags
{
    public const int Idle = 0, Want = 1, InCs = 2;
    public const int StWant = 0, StScan1 = 1, StSetInCs = 2, StScan2 = 3,
                     StExitCheck = 4, StCs = 5, StExitScan = 6, StDone = 7;
}

class Shared
{
    public int[] Flag;
    public int Turn;
    public bool[] InCs;
    public int MaxConcurrentCs;
    public int[] Entries;

    public Shared(int n)
    {
        Flag = new int[n];
        InCs = new bool[n];
        Entries = new int[n];
    }
}

class Process
{
    public int Id, State = Flags.StWant, J, RoundsDone;
    private readonly int _n, _targetRounds;

    public Process(int pid, int n, int targetRounds)
    {
        Id = pid;
        _n = n;
        _targetRounds = targetRounds;
    }

    public void Step(Shared shared)
    {
        int n = _n, i = Id;
        if (State == Flags.StWant)
        {
            shared.Flag[i] = Flags.Want;
            J = shared.Turn;
            State = Flags.StScan1;
        }
        else if (State == Flags.StScan1)
        {
            if (J == i) State = Flags.StSetInCs;
            else if (shared.Flag[J] != Flags.Idle) J = shared.Turn; // スキャンをやり直す
            else J = (J + 1) % n;
        }
        else if (State == Flags.StSetInCs)
        {
            shared.Flag[i] = Flags.InCs;
            J = 0;
            State = Flags.StScan2;
        }
        else if (State == Flags.StScan2)
        {
            if (J < n && (J == i || shared.Flag[J] != Flags.InCs)) J++;
            else State = Flags.StExitCheck;
        }
        else if (State == Flags.StExitCheck)
        {
            if (J < n || (shared.Turn != i && shared.Flag[shared.Turn] != Flags.Idle))
                State = Flags.StWant; // 競合の可能性 => 最初からやり直す
            else
            {
                shared.Turn = i;
                State = Flags.StCs;
            }
        }
        else if (State == Flags.StCs)
        {
            shared.InCs[i] = true;
            shared.MaxConcurrentCs =
                Math.Max(shared.MaxConcurrentCs, shared.InCs.Count(b => b));
            shared.Entries[i]++;
            J = (shared.Turn + 1) % n;
            State = Flags.StExitScan;
        }
        else if (State == Flags.StExitScan)
        {
            if (shared.Flag[J] == Flags.Idle)
                J = (J + 1) % n; // 次に入りたがっているプロセスを探す
            else
            {
                shared.Turn = J;
                shared.Flag[i] = Flags.Idle;
                shared.InCs[i] = false;
                RoundsDone++;
                State = RoundsDone < _targetRounds ? Flags.StWant : Flags.StDone;
            }
        }
    }
}

static class Simulation
{
    public static (Shared, List<Process>) RunSimulation(
        int n, int[] schedule, int roundsPerProcess)
    {
        var shared = new Shared(n);
        var procs = Enumerable.Range(0, n)
            .Select(pid => new Process(pid, n, roundsPerProcess)).ToList();
        int idx = 0;
        while (procs.Any(p => p.State != Flags.StDone))
        {
            int pid = schedule[idx++ % schedule.Length];
            if (procs[pid].State != Flags.StDone) procs[pid].Step(shared);
        }
        return (shared, procs);
    }
}
```
