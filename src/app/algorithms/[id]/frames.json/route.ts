import { CARDS } from "@/cards";
import { packCard } from "@/cards/pack";

/** カードで書いたアルゴリズムの、図のコマ。ビルド時に 1 件ずつ動かして書き出す(処理のコードはブラウザへ送らない)。 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(CARDS).map((id) => ({ id }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return Response.json(packCard(CARDS[id]));
}
