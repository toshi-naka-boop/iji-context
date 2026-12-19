import { describe, expect, it } from "vitest";
import { claimNav, takenCount } from "../../src/uke/nav";

const list = [
  { name: "kokuhoren.UKE", uploaded: false, imported: true, receipts: [{ claimId: "K1-2026-10" }, { claimId: "K2-2026-10" }] },
  { name: "shiharaikikin.UKE", uploaded: false, imported: false, receipts: [{ claimId: "K6-2026-10" }] },
  { name: "a.UKE", uploaded: true, imported: true, receipts: [{ claimId: "U1-1" }, { claimId: "U1-2" }] },
  { name: "b.UKE", uploaded: true, imported: false, receipts: [] },
];

describe("取り込んだレセプトの並びと件数", () => {
  it("取り込んでいない見本は数えず、アップロードは数える", () => {
    expect(takenCount(list)).toEqual({ files: 3, receipts: 4 });
    expect(takenCount([])).toEqual({ files: 0, receipts: 0 });
  });
  it("最初の 1 件は前がなく、次がある", () => {
    expect(claimNav(list, "K1-2026-10")).toEqual({ index: 1, total: 4, prev: null, next: { claimId: "K2-2026-10", label: "K2" } });
  });
  it("ファイルをまたいで前後に進める", () => {
    expect(claimNav(list, "K2-2026-10")?.next).toEqual({ claimId: "U1-1", label: "U1-1" });
    expect(claimNav(list, "U1-1")).toEqual({ index: 3, total: 4, prev: { claimId: "K2-2026-10", label: "K2" }, next: { claimId: "U1-2", label: "U1-2" } });
  });
  it("最後の 1 件は次がない", () => {
    expect(claimNav(list, "U1-2")).toMatchObject({ index: 4, total: 4, next: null });
  });
  it("取り込んでいないレセプト・一覧にないレセプトは null", () => {
    expect(claimNav(list, "K6-2026-10")).toBeNull();
    expect(claimNav(list, "X")).toBeNull();
  });
});
