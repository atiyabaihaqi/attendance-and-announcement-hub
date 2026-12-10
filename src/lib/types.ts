export type Status = "hadir" | "izin" | "sakit" | "alpa";

export const DAFTAR_STATUS: { nilai: Status; label: string; aktif: string; lembut: string }[] = [
  { nilai: "hadir", label: "Hadir", aktif: "bg-success text-primary-foreground border-success", lembut: "bg-success/15 text-success" },
  { nilai: "izin", label: "Izin", aktif: "bg-info text-primary-foreground border-info", lembut: "bg-info/15 text-info" },
  { nilai: "sakit", label: "Sakit", aktif: "bg-warning text-primary-foreground border-warning", lembut: "bg-warning/15 text-warning" },
  { nilai: "alpa", label: "Alpa", aktif: "bg-destructive text-destructive-foreground border-destructive", lembut: "bg-destructive/15 text-destructive" },
];

export const DAFTAR_KELAS = ["X-1", "X-2", "XI IPA 1", "XI IPS 1", "XII IPA 1", "XII IPS 1"] as const;
export const DAFTAR_HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;

export interface Siswa {
  id: string;
  nis: string;
  nama: string;
  jk: "L" | "P";
  kelas: string;
  alamat: string;
}

export type JenisPegawai = "Guru" | "Tenaga Kependidikan";

export interface Guru {
  id: string;
  nama: string;
  nip: string;
  jenis: JenisPegawai;
  jabatan: string;
  mapel: string;
}

export interface Jadwal {
  id: string;
  kelas: string;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  mapel: string;
  guruId: string;
}

export type KategoriPengumuman = "Pengumuman" | "Kegiatan";

export interface Pengumuman {
  id: string;
  judul: string;
  isi: string;
  tanggal: string;
  kategori: KategoriPengumuman;
}

export interface Pengguna {
  nama: string;
  email: string;
  peran: string;
}

/** absensi[tanggal][siswaId] = status */
export type DataAbsensi = Record<string, Record<string, Status>>;

export interface DataSekolah {
  siswa: Siswa[];
  guru: Guru[];
  absensi: DataAbsensi;
  jadwal: Jadwal[];
  pengumuman: Pengumuman[];
  user: Pengguna | null;
}
