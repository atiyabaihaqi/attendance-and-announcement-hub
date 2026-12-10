import { isoTanggal } from "./format";
import { DAFTAR_KELAS, type DataAbsensi, type DataSekolah, type Guru, type Jadwal, type Pengumuman, type Siswa, type Status } from "./types";

// Seluruh data di bawah ini fiktif dan hanya untuk contoh.
const NAMA_SISWA: [string, "L" | "P"][] = [
  ["Aditya Pranata", "L"], ["Bunga Lestari", "P"], ["Cahyo Nugroho", "L"], ["Dewi Anggraini", "P"], ["Eko Saputra", "L"], ["Fitri Handayani", "P"],
  ["Galih Permana", "L"], ["Hana Maharani", "P"], ["Irfan Maulana", "L"], ["Jihan Aulia", "P"], ["Kevin Hartono", "L"], ["Laras Wulandari", "P"],
  ["Miko Ardiansyah", "L"], ["Nadia Safitri", "P"], ["Oki Firmansyah", "L"], ["Putri Ramadhani", "P"], ["Qori Hidayat", "L"], ["Rani Kusuma", "P"],
  ["Satria Wibowo", "L"], ["Tiara Puspita", "P"], ["Umar Fadillah", "L"], ["Vina Oktaviani", "P"], ["Wahyu Setiawan", "L"], ["Xena Paramita", "P"],
  ["Yoga Prasetyo", "L"], ["Zahra Khairunnisa", "P"], ["Bayu Anggara", "L"], ["Citra Melati", "P"], ["Dimas Aryaputra", "L"], ["Elsa Novitasari", "P"],
  ["Fajar Ramdani", "L"], ["Gita Savitri Ayu", "P"], ["Haikal Akbar", "L"], ["Indah Permatasari", "P"], ["Joko Susilo Adi", "L"], ["Kirana Dewanti", "P"],
];

const JALAN = ["Jl. Melati", "Jl. Anggrek", "Jl. Kenanga", "Jl. Cempaka", "Jl. Mawar", "Jl. Flamboyan", "Jl. Dahlia", "Jl. Teratai"];
const KELURAHAN = ["Kel. Sukamaju", "Kel. Mekarsari", "Kel. Sumber Rejo", "Kel. Tirta Asri"];

const PEGAWAI: [string, Guru["jenis"], string, string][] = [
  ["Drs. Hendra Wiratama, M.Pd.", "Guru", "Kepala Sekolah", "Pendidikan Pancasila"],
  ["Sri Rahayuningsih, S.Pd.", "Guru", "Wakil Kepala Sekolah", "Matematika"],
  ["Agus Darmawan, S.Pd.", "Guru", "Wali Kelas X-1", "Bahasa Indonesia"],
  ["Lina Marlina Sari, S.Pd.", "Guru", "Wali Kelas X-2", "Bahasa Inggris"],
  ["Rudi Hermansyah, S.Si.", "Guru", "Wali Kelas XI IPA 1", "Fisika"],
  ["Maya Kartikasari, S.Pd.", "Guru", "Wali Kelas XII IPA 1", "Kimia"],
  ["Yusuf Hakim Pratama, S.Pd.", "Guru", "Guru Mata Pelajaran", "Biologi"],
  ["Ratna Widyastuti, S.Pd.", "Guru", "Wali Kelas XI IPS 1", "Sejarah"],
  ["Bambang Sulistyo, S.E.", "Guru", "Wali Kelas XII IPS 1", "Ekonomi"],
  ["Taufik Rahmadi, S.Kom.", "Guru", "Guru Mata Pelajaran", "Informatika"],
  ["Nurul Fadhilah, S.E.", "Tenaga Kependidikan", "Kepala Tata Usaha", "-"],
  ["Dedi Kurniadi", "Tenaga Kependidikan", "Staf Administrasi", "-"],
  ["Wulan Sasmita, A.Md.", "Tenaga Kependidikan", "Pustakawan", "-"],
  ["Rizky Ananda Putra", "Tenaga Kependidikan", "Operator Sekolah", "-"],
];

const SLOT: [string, string][] = [
  ["07:00", "08:30"],
  ["08:45", "10:15"],
  ["10:30", "12:00"],
];
const HARI_SEKOLAH = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

function acak(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function geserHari(dari: Date, selisih: number) {
  const d = new Date(dari);
  d.setDate(d.getDate() + selisih);
  return d;
}

export function buatDataContoh(hariIni: Date): Omit<DataSekolah, "user"> {
  const rnd = acak(20240715);
  const perKelas = NAMA_SISWA.length / DAFTAR_KELAS.length;

  const siswa: Siswa[] = NAMA_SISWA.map(([nama, jk], i) => ({
    id: `s${i + 1}`,
    nis: String(24001 + i),
    nama,
    jk,
    kelas: DAFTAR_KELAS[Math.floor(i / perKelas)] ?? DAFTAR_KELAS[0],
    alamat: `${JALAN[i % JALAN.length] ?? ""} No. ${3 + ((i * 7) % 60)}, ${KELURAHAN[i % KELURAHAN.length] ?? ""}`,
  }));

  const guru: Guru[] = PEGAWAI.map(([nama, jenis, jabatan, mapel], i) => ({
    id: `g${i + 1}`,
    nama,
    nip: `${1970 + i}0${1 + (i % 9)}12${2000 + (i % 15)}01${(i % 2) + 1}${String(i + 1).padStart(3, "0")}`,
    jenis,
    jabatan,
    mapel,
  }));

  const pengajar = guru.filter((g) => g.jenis === "Guru");
  const jadwal: Jadwal[] = [];
  DAFTAR_KELAS.forEach((kelas, k) => {
    HARI_SEKOLAH.forEach((hari, h) => {
      SLOT.forEach(([jamMulai, jamSelesai], s) => {
        const g = pengajar[(k * 3 + h * 4 + s * 7) % pengajar.length];
        if (!g) return;
        jadwal.push({ id: `j${k}-${h}-${s}`, kelas, hari, jamMulai, jamSelesai, mapel: g.mapel, guruId: g.id });
      });
    });
  });

  const absensi: DataAbsensi = {};
  for (let i = 45; i >= 0; i--) {
    const d = geserHari(hariIni, -i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const catatan: Record<string, Status> = {};
    for (const s of siswa) {
      const r = rnd();
      catatan[s.id] = r < 0.9 ? "hadir" : r < 0.94 ? "izin" : r < 0.98 ? "sakit" : "alpa";
    }
    absensi[isoTanggal(d)] = catatan;
  }

  const p = (id: string, selisih: number, kategori: Pengumuman["kategori"], judul: string, isi: string): Pengumuman => ({
    id,
    judul,
    isi,
    kategori,
    tanggal: isoTanggal(geserHari(hariIni, selisih)),
  });
  const pengumuman: Pengumuman[] = [
    p("p1", 0, "Pengumuman", "Jadwal Penilaian Akhir Semester", "Penilaian Akhir Semester dilaksanakan mulai pekan depan. Siswa diharapkan mempersiapkan diri dan membawa kartu peserta ujian."),
    p("p2", -2, "Kegiatan", "Pekan Olahraga dan Seni Antarkelas", "Setiap kelas mengirimkan perwakilan untuk cabang futsal, bulu tangkis, paduan suara, dan tari tradisional. Pendaftaran melalui wali kelas."),
    p("p3", -5, "Pengumuman", "Pembagian Rapor Tengah Semester", "Rapor tengah semester dibagikan kepada orang tua/wali pada hari Sabtu pukul 08.00 di ruang kelas masing-masing."),
    p("p4", -9, "Kegiatan", "Kerja Bakti Lingkungan Sekolah", "Seluruh warga sekolah mengikuti kerja bakti membersihkan lingkungan sekolah. Harap membawa peralatan kebersihan."),
    p("p5", -14, "Kegiatan", "Seminar Literasi Digital", "Seminar literasi digital untuk kelas XI dan XII diadakan di aula sekolah dengan tema bijak bermedia sosial."),
  ];

  return { siswa, guru, absensi, jadwal, pengumuman };
}
