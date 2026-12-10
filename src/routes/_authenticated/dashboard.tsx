import { Link, createFileRoute } from "@tanstack/react-router";
import { Briefcase, CalendarDays, ClipboardCheck, School, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { JudulHalaman, Kosong, kartu } from "@/components/bantuan";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { formatTanggal, isoTanggal, kepala } from "@/lib/format";
import { rekapHarian } from "@/lib/rekap";
import { DAFTAR_KELAS, DAFTAR_STATUS } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => kepala("Dashboard", "Ringkasan data siswa, guru, kelas, kehadiran, dan pengumuman sekolah."),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useStore();
  const hariIni = isoTanggal(new Date());
  const rekap = rekapHarian(data.absensi, hariIni, data.siswa.map((s) => s.id));
  const jumlahGuru = data.guru.filter((g) => g.jenis === "Guru").length;
  const grafik = DAFTAR_KELAS.map((kelas) => {
    const anggota = data.siswa.filter((s) => s.kelas === kelas);
    return { kelas, "Laki-laki": anggota.filter((s) => s.jk === "L").length, Perempuan: anggota.filter((s) => s.jk === "P").length };
  });
  const terbaru = [...data.pengumuman].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 4);

  const statistik = [
    { label: "Jumlah Siswa", nilai: data.siswa.length, ket: "siswa aktif", ikon: Users, url: "/siswa" },
    { label: "Guru & Tenaga Kependidikan", nilai: data.guru.length, ket: `${jumlahGuru} guru, ${data.guru.length - jumlahGuru} tendik`, ikon: Briefcase, url: "/guru" },
    { label: "Jumlah Kelas", nilai: DAFTAR_KELAS.length, ket: "rombongan belajar", ikon: School, url: "/jadwal" },
    { label: "Kehadiran Hari Ini", nilai: `${rekap.persenHadir}%`, ket: `${rekap.hadir} dari ${rekap.total} siswa hadir`, ikon: ClipboardCheck, url: "/absensi" },
  ] as const;

  return (
    <>
      <JudulHalaman judul={`Halo, ${data.user?.nama ?? ""}`} deskripsi={`Ringkasan sekolah per ${formatTanggal(hariIni)}.`} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistik.map((s) => (
          <Link key={s.label} to={s.url} className={cn(kartu, "flex items-start gap-4 p-5 transition-colors hover:border-ring")}>
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <s.ikon className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-bold tracking-tight">{s.nilai}</p>
              <p className="truncate text-xs text-muted-foreground">{s.ket}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className={cn(kartu, "p-5 lg:col-span-2")}>
          <h2 className="font-semibold">Jumlah Siswa per Kelas</h2>
          <p className="text-sm text-muted-foreground">Berdasarkan jenis kelamin</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={grafik} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="kelas" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
                <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ borderRadius: 10, border: "1px solid var(--border)", fontSize: 13 }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
                <Bar isAnimationActive={false} dataKey="Laki-laki" stackId="a" fill="var(--chart-1)" />
                <Bar isAnimationActive={false} dataKey="Perempuan" stackId="a" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={cn(kartu, "p-5")}>
          <h2 className="font-semibold">Rekap Kehadiran Hari Ini</h2>
          <p className="text-sm text-muted-foreground">{formatTanggal(hariIni)}</p>
          {rekap.total === 0 ? (
            <Kosong teks="Belum ada absensi yang dicatat hari ini." />
          ) : (
            <ul className="mt-5 grid gap-4">
              {DAFTAR_STATUS.map((s) => {
                const n = rekap[s.nilai];
                return (
                  <li key={s.nilai}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{s.label}</span>
                      <span className="text-muted-foreground">{n} siswa</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                      <div className={cn("h-full rounded-full", s.aktif)} style={{ width: `${(n / rekap.total) * 100}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <Link to="/absensi" className="mt-5 inline-block text-sm font-semibold text-primary hover:underline">
            Catat absensi →
          </Link>
        </section>
      </div>

      <section className={cn(kartu, "mt-6 p-5")}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">Informasi & Pengumuman Terbaru</h2>
          <Link to="/pengumuman" className="shrink-0 text-sm font-semibold text-primary hover:underline">Lihat semua</Link>
        </div>
        {terbaru.length === 0 ? (
          <Kosong teks="Belum ada pengumuman." />
        ) : (
          <ul className="mt-3 divide-y">
            {terbaru.map((p) => (
              <li key={p.id} className="py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{p.kategori}</Badge>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5" /> {formatTanggal(p.tanggal)}
                  </span>
                </div>
                <p className="mt-1.5 font-medium">{p.judul}</p>
                <p className="line-clamp-2 text-sm text-muted-foreground">{p.isi}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
