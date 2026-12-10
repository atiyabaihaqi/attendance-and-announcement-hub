import { describe, expect, it } from "vitest";
import { hitungRekap, rekapBulanan, rekapHarian } from "@/lib/rekap";
import type { DataAbsensi } from "@/lib/types";

const absensi: DataAbsensi = {
  "2026-11-30": { a: "alpa", b: "hadir" },
  "2026-12-01": { a: "hadir", b: "izin" },
  "2026-12-02": { a: "sakit", b: "hadir" },
  "2026-12-03": { a: "hadir" },
};

describe("rekap absensi", () => {
  it("menghitung tiap status dan persentase hadir, tanpa menghitung yang belum dicatat", () => {
    expect(hitungRekap(["hadir", "hadir", "izin", "alpa", undefined])).toEqual({
      hadir: 2, izin: 1, sakit: 0, alpa: 1, total: 4, persenHadir: 50,
    });
  });

  it("rekap bulanan hanya menghitung tanggal pada bulan tersebut", () => {
    expect(rekapBulanan(absensi, "a", "2026-12")).toMatchObject({ hadir: 2, sakit: 1, alpa: 0, total: 3, persenHadir: 67 });
    expect(rekapBulanan(absensi, "b", "2026-12")).toMatchObject({ hadir: 1, izin: 1, total: 2 });
  });

  it("rekap harian menghitung siswa yang dipilih pada satu tanggal", () => {
    expect(rekapHarian(absensi, "2026-12-01", ["a", "b"])).toMatchObject({ hadir: 1, izin: 1, total: 2 });
    expect(rekapHarian(absensi, "2026-12-09", ["a", "b"]).total).toBe(0);
  });
});
