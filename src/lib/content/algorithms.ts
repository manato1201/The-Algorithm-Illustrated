import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { hasVisualizer } from "@/lib/has-visualizer";
import { buildDependencyMap, type DependencyEntry } from "@/lib/dependency-map";

const CONTENT_DIR = path.join(process.cwd(), "content", "algorithms");

/** コードフェンスの info string(```python 等)を「実装例」セクションの言語ラベルに変換する。 */
const CODE_LANGUAGE_LABELS: Record<string, string> = {
  python: "Python",
  typescript: "TypeScript",
  cpp: "C++",
  rust: "Rust",
  csharp: "C#",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * 「## 実装例」セクションの各言語コードブロックに言語ラベルを表示するため、
 * markedの標準レンダラーを上書きする(標準のまま`<pre><code class="language-xxx">`だけでは
 * どの言語のコードかがぱっと見て分からないため)。
 */
const contentRenderer = {
  code({ text, lang }: { text: string; lang?: string }): string {
    const label = lang ? (CODE_LANGUAGE_LABELS[lang] ?? lang) : null;
    const labelHtml = label
      ? `<span class="codeLangLabel">${escapeHtml(label)}</span>`
      : "<span></span>";
    const langClass = lang ? ` class="language-${escapeHtml(lang)}"` : "";
    const header = `<div class="codeBlockHeader">${labelHtml}<button type="button" class="codeCopyButton">コピー</button></div>`;
    return `<div class="codeBlock">${header}<pre><code${langClass}>${escapeHtml(text)}</code></pre></div>`;
  },
};
marked.use({ renderer: contentRenderer });

/**
 * 見出し(## ...)単位でアコーディオン(<details>)に包む節と、初期状態。
 * 長いコード(実装例)は普段は閉じ、読み物の中心(特性・トレードオフ)は開いたままにする。
 * 概要・仕組みは常に見せたいので包まない。
 */
const ACCORDION_SECTIONS: Record<string, { open: boolean }> = {
  "特性・トレードオフ": { open: true },
  実装例: { open: false },
};

/**
 * 詳細画面のパネル(ITEM・SPEC・NOTES・METHODS・RELATED。DETAIL_LAYOUT_UNIFY_DESIGN_2026-11-27)へ
 * 本文を振り分けるための見出し。前方一致(「## 実装例(Lomuto分割方式)」なども対象)。
 * どれにも当たらない節(概要・仕組み・特性・トレードオフ・その他)は、今までどおり解説(ABOUT)に残す。
 */
const CAUTION_HEADINGS = ["使うときの注意", "よくある誤解"] as const;
const METHODS_HEADING = "実装例";

export type CautionSection = { title: string; html: string };
export type MethodBlock = { lang: string; label: string; code: string };
export type MethodsSection = {
  /** 見出しの補足(「実装例(…)」の括弧の中身など)。無ければ空文字。 */
  note: string;
  /** コード以外の文章(説明の1行など)を HTML にしたもの。無ければ空文字。 */
  introHtml: string;
  blocks: MethodBlock[];
};
export type DetailSections = {
  /** 解説(概要・仕組み・特性・トレードオフ ほか)。見出しが無い記事は本文の全体。 */
  aboutHtml: string;
  /** 「使うときの注意」「よくある誤解」(書いてある記事だけ)。 */
  cautions: CautionSection[];
  /** 「実装例」のコード(書いてある記事だけ)。 */
  methods: MethodsSection | null;
};

type RawSection = { title: string | null; markdown: string; body: string };

/**
 * Markdown を「## 見出し」ごとに分ける(コードフェンスの中の行は見出しとみなさない)。
 * 最初の見出しより前の文章は title: null の節になる。見出しが無い記事は 1 節だけ返す。
 */
function splitByH2(markdown: string): RawSection[] {
  const sections: RawSection[] = [];
  let current: { title: string | null; lines: string[]; bodyStart: number } = {
    title: null,
    lines: [],
    bodyStart: 0,
  };
  let fence: string | null = null;
  const flush = () => {
    const markdownText = current.lines.join("\n");
    const bodyText = current.lines.slice(current.bodyStart).join("\n");
    if (current.title !== null || markdownText.trim() !== "") {
      sections.push({ title: current.title, markdown: markdownText, body: bodyText });
    }
  };
  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (fence === null) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = null;
    }
    const heading = fence === null && !fenceMatch ? line.match(/^ {0,3}##[ \t]+(.+?)[ \t#]*$/) : null;
    if (heading) {
      flush();
      current = { title: heading[1].trim(), lines: [line], bodyStart: 1 };
    } else {
      current.lines.push(line);
    }
  }
  flush();
  return sections;
}

function startsWithAny(title: string, prefixes: readonly string[]): boolean {
  return prefixes.some((prefix) => title.startsWith(prefix));
}

function parseMethods(sections: RawSection[]): MethodsSection | null {
  if (sections.length === 0) return null;
  const blocks: MethodBlock[] = [];
  const prose: string[] = [];
  for (const section of sections) {
    for (const token of marked.lexer(section.body)) {
      if (token.type === "code") {
        const lang = typeof token.lang === "string" ? token.lang.trim().split(/\s+/)[0] ?? "" : "";
        blocks.push({ lang, label: lang ? (CODE_LANGUAGE_LABELS[lang] ?? lang) : "コード", code: token.text });
      } else if (token.type !== "space") {
        prose.push(token.raw);
      }
    }
  }
  // 見出しの補足: 「実装例(…)」の括弧の中身(全角・半角どちらも)
  const first = sections[0].title ?? "";
  const rest = first.slice(METHODS_HEADING.length).trim();
  const note = rest.replace(/^[((](.*)[))]$/, "$1").trim();
  const introMarkdown = prose.join("\n\n").trim();
  return {
    note,
    introHtml: introMarkdown ? (marked.parse(introMarkdown, { async: false }) as string) : "",
    blocks,
  };
}

/** 本文を、詳細画面のパネルへ振り分ける。見出しが無い・想定外の見出しの記事でも、全文が解説に残る。 */
export function splitDetailSections(markdown: string): DetailSections {
  const about: string[] = [];
  const cautions: CautionSection[] = [];
  const methodSections: RawSection[] = [];
  for (const section of splitByH2(markdown)) {
    const title = section.title;
    if (title !== null && startsWithAny(title, CAUTION_HEADINGS) && section.body.trim() !== "") {
      cautions.push({ title, html: marked.parse(section.body, { async: false }) as string });
    } else if (title !== null && title.startsWith(METHODS_HEADING)) {
      methodSections.push(section);
    } else {
      about.push(section.markdown);
    }
  }
  const methods = parseMethods(methodSections);
  // 実装例の節にコードが 1 つも無いときは、文章ごと解説に戻す(何も失わない)
  if (methods && methods.blocks.length === 0) {
    about.push(...methodSections.map((section) => section.markdown));
  }
  return {
    aboutHtml: wrapAccordions(marked.parse(about.join("\n\n"), { async: false }) as string),
    cautions,
    methods: methods && methods.blocks.length > 0 ? methods : null,
  };
}

/** markedが出力したHTMLを<h2>ごとに分け、対象の節だけ <details> で包む。 */
function wrapAccordions(html: string): string {
  return html
    .split(/(?=<h2[ >])/)
    .map((chunk) => {
      const match = chunk.match(/^<h2[^>]*>([\s\S]*?)<\/h2>/);
      if (!match) return chunk;
      const title = match[1].replace(/<[^>]+>/g, "").trim();
      // 「実装例(Lomuto分割方式)」のように補足が付く見出しも対象にするため、前方一致で探す
      const key = Object.keys(ACCORDION_SECTIONS).find((name) => title.startsWith(name));
      const config = key ? ACCORDION_SECTIONS[key] : undefined;
      if (!config) return chunk;
      const heading = match[0];
      const rest = chunk.slice(heading.length);
      return `<details class="accordion"${config.open ? " open" : ""}><summary class="accordionSummary">${heading}</summary><div class="accordionBody">${rest}</div></details>`;
    })
    .join("");
}

export type AlgorithmFrontmatter = {
  name: string;
  category: string;
  subcategory: string;
  complexity: string;
  summary: string;
};

export type AlgorithmMeta = AlgorithmFrontmatter & {
  id: string;
  /** ビルド時に計算する。可視化コンポーネント本体は読み込まず真偽値のみをクライアントへ渡す。 */
  hasVisualizer: boolean;
};

export type AlgorithmDetail = AlgorithmMeta & {
  /** 本文を詳細画面のパネルへ振り分けたもの(解説・注意・実装例)。 */
  sections: DetailSections;
};

/**
 * アルゴリズム図鑑の実データモデル。
 * content/algorithms/<id>.md (frontmatter + Markdown本文)をビルド時に読み込む。
 * DB/CMSではなくリポジトリ内Markdownを選んだ理由はdocs/progress.md参照。
 */
export function getAllAlgorithmIds(): string[] {
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.replace(/\.md$/, ""))
    .sort();
}

function readFrontmatter(
  id: string,
): { frontmatter: AlgorithmFrontmatter; content: string } | null {
  const filePath = path.join(CONTENT_DIR, `${id}.md`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  return { frontmatter: data as AlgorithmFrontmatter, content };
}

/**
 * カタログ一覧向けの軽量メタデータ。Markdown本文のHTML変換は行わない。
 * 詳細ページ(generateStaticParamsで698件を静的生成)の各ページがgetRelatedAlgorithms経由で
 * 呼ぶため、プロセス内でメモ化して全frontmatterの再読み込みをビルド全体で1回に抑える。
 */
let cachedMeta: AlgorithmMeta[] | null = null;

export function getAllAlgorithmsMeta(): AlgorithmMeta[] {
  if (cachedMeta) return cachedMeta;
  cachedMeta = getAllAlgorithmIds()
    .map((id) => {
      const parsed = readFrontmatter(id);
      if (!parsed) return null;
      return { id, ...parsed.frontmatter, hasVisualizer: hasVisualizer(id) };
    })
    .filter((meta): meta is AlgorithmMeta => meta !== null);
  return cachedMeta;
}

/**
 * 依存の地図(記事本文のリンクから機械的に読み取ったつながり)。全記事の本文を1回だけ読み、プロセス内でメモ化する。
 * 詳細ページ(静的生成)の各ページと /map から呼ばれる。
 */
let cachedDependencyMap: Map<string, DependencyEntry> | null = null;

export function getDependencyMap(): Map<string, DependencyEntry> {
  if (cachedDependencyMap) return cachedDependencyMap;
  cachedDependencyMap = buildDependencyMap(
    getAllAlgorithmIds().map((id) => ({ id, body: readFrontmatter(id)?.content ?? "" })),
  );
  return cachedDependencyMap;
}

/** 詳細ページの「関連アルゴリズム」欄向け。同じサブカテゴリの他アルゴリズムを最大limit件返す。 */
export function getRelatedAlgorithms(id: string, limit = 6): AlgorithmMeta[] {
  const all = getAllAlgorithmsMeta();
  const current = all.find((meta) => meta.id === id);
  if (!current) return [];
  return all
    .filter((meta) => meta.id !== id && meta.subcategory === current.subcategory)
    .slice(0, limit);
}

/** 詳細ページ向け。Markdown本文をHTMLへ変換して返す。 */
export function getAlgorithmDetail(id: string): AlgorithmDetail | null {
  const parsed = readFrontmatter(id);
  if (!parsed) return null;
  return {
    id,
    ...parsed.frontmatter,
    hasVisualizer: hasVisualizer(id),
    sections: splitDetailSections(parsed.content),
  };
}
