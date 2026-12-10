import type { DataAbsensi, Status } from "./types";

export interface Rekap {
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  total: number;
  persenHadir: number;
}

/** Menghitung rekap dari daftar status; entri kosong (belum dicatat) tidak dihitung. */
export function hitungRekap(daftar: (Status | undefined)[]): Rekap {
  const r: Rekap = { hadir: 0, izin: 0, sakit: 0, alpa: 0, total: 0, persenHadir: 0 };
  for (const s of daftar) {
    if (!s) continue;
    r[s] += 1;
    r.total += 1;
  }
  r.persenHadir = r.total ? Math.round((r.hadir / r.total) * 100) : 0;
  return r;
}

/** Rekap satu siswa untuk satu bulan (format bulan: YYYY-MM). */
export function rekapBulanan(absensi: DataAbsensi, siswaId: string, bulan: string): Rekap {
  const daftar: (Status | undefined)[] = [];
  for (const [tanggal, catatan] of Object.entries(absensi)) {
    if (tanggal.startsWith(bulan)) daftar.push(catatan[siswaId]);
  }
  return hitungRekap(daftar);
}

/** Rekap harian untuk sekumpulan siswa. */
export function rekapHarian(absensi: DataAbsensi, tanggal: string, siswaIds: string[]): Rekap {
  const catatan = absensi[tanggal] ?? {};
  return hitungRekap(siswaIds.map((id) => catatan[id]));
}
