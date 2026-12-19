// 取り込んだレセプトの並びと件数（画面が使う。サーバーの一覧 GET /api/uke の形から決める）。
// 並びは「取り込んだレセプトの全件」の一覧（src/server/app/uke-summary.ts）と同じ：アップロードしたファイルと、本人が取り込んだ見本を、ファイルの順・レセプトの並びのまま

/** GET /api/uke の 1 ファイルのうち、並びと件数を決めるのに使う部分 */
export type NavFile = { name: string; uploaded: boolean; imported: boolean; receipts: { claimId: string }[] };

/** 取り込んだファイル（全件の一覧に並ぶもの）。いまの形式で読めないファイルも数に入る（レセプトは 0 件） */
export const takenFiles = <T extends NavFile>(list: T[]): T[] => list.filter((u) => u.uploaded || u.imported);

/** 画面に出す請求の番号（見本は症例の番号、アップロードはアプリが振った番号） */
export const claimLabel = (uploaded: boolean, claimId: string) => (uploaded ? claimId : claimId.split("-")[0]);

/** 取り込んだファイルの数とレセプトの数 */
export function takenCount(list: NavFile[]): { files: number; receipts: number } {
  const taken = takenFiles(list);
  return { files: taken.length, receipts: taken.reduce((s, u) => s + u.receipts.length, 0) };
}

export type ClaimNav = {
  /** 全件の中で何件目か（1 始まり） */
  index: number;
  total: number;
  prev: { claimId: string; label: string } | null;
  next: { claimId: string; label: string } | null;
};

/** 取り込んだ全件の中での、その請求の位置と前後。一覧にない請求（取り込んでいない見本など）は null */
export function claimNav(list: NavFile[], claimId: string): ClaimNav | null {
  const all = takenFiles(list).flatMap((u) => u.receipts.map((r) => ({ claimId: r.claimId, label: claimLabel(u.uploaded, r.claimId) })));
  const i = all.findIndex((r) => r.claimId === claimId);
  if (i < 0) return null;
  return { index: i + 1, total: all.length, prev: all[i - 1] ?? null, next: all[i + 1] ?? null };
}
