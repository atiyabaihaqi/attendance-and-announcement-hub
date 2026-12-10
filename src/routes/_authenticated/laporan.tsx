import { createFileRoute } from "@tanstack/react-router";
import { Download, Printer } from "lucide-react";
import { toast } from "sonner";
import { JudulHalaman, Kosong, Pilihan, kartu } from "@/components/bantuan";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStore } from "@/lib/store";
import { ambilSearch, daftarBulan, formatBulan, formatTanggal, isoTanggal, kepala, unduhCsv } from "@/lib/format";
import { rekapBulanan } from "@/lib/rekap";
import { DAFTAR_KELAS } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/laporan")({
  validateSearch: (s: Record<string, unknown>) => ambilSearch(s, ["tab", "kelas", "bulan"] as const),
  head: () => kepala("Laporan", "Laporan data siswa, data guru, dan kehadiran siswa yang dapat dicetak dan diunduh."),
  component: HalamanLaporan,
});

const TAB = [
  { nilai: "siswa", label: "Data Siswa" },
  { nilai: "guru", label: "Data Guru" },
  { nilai: "kehadiran", label: "Kehadiran" },
] as const;

function HalamanLaporan() {
  const { data } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const atur = (p: Partial<typeof search>) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...p }), replace: true });

  const hariIni = isoTanggal(new Date());
  const tab = TAB.find((t) => t.nilai === search.tab) ?? TAB[0];
  const bulanTersedia = daftarBulan(6);
  const bulan = search.bulan && bulanTersedia.includes(search.bulan) ? search.bulan : hariIni.slice(0, 7);

  const siswa = data.siswa
    .filter((s) => !search.kelas || s.kelas === search.kelas)
    .sort((a, b) => a.kelas.localeCompare(b.kelas) || a.nama.localeCompare(b.nama));

  let header: string[];
  let baris: (string | number)[][];
  let judul: string;
  if (tab.nilai === "guru") {
    judul = "Laporan Data Guru dan Tenaga Kependidikan";
    header = ["No", "Nama", "NIP", "Jenis", "Jabatan", "Mata Pelajaran"];
    baris = data.guru.map((g, i) => [i + 1, g.nama, g.nip, g.jenis, g.jabatan, g.mapel]);
  } else if (tab.nilai === "kehadiran") {
    judul = `Laporan Kehadiran Siswa — ${formatBulan(bulan)}`;
    header = ["No", "NIS", "Nama", "Kelas", "Hadir", "Izin", "Sakit", "Alpa", "Kehadiran"];
    baris = siswa.map((s, i) => {
      const r = rekapBulanan(data.absensi, s.id, bulan);
      return [i + 1, s.nis, s.nama, s.kelas, r.hadir, r.izin, r.sakit, r.alpa, r.total ? `${r.persenHadir}%` : "-"];
    });
  } else {
    judul = "Laporan Data Siswa";
    header = ["No", "NIS", "Nama", "L/P", "Kelas", "Alamat"];
    baris = siswa.map((s, i) => [i + 1, s.nis, s.nama, s.jk, s.kelas, s.alamat]);
  }
  const keterangan = tab.nilai === "guru" ? "" : search.kelas ? `Kelas ${search.kelas}` : "Semua kelas";

  return (
    <>
      <JudulHalaman judul="Laporan" deskripsi="Cetak atau unduh laporan sekolah.">
        <Button variant="outline" onClick={() => window.print()}>
          <Printer /> Cetak
        </Button>
        <Button
          onClick={() => {
            unduhCsv(`laporan-${tab.nilai}-${tab.nilai === "kehadiran" ? bulan : hariIni}.csv`, header, baris);
            toast.success("Laporan diunduh.");
          }}
        >
          <Download /> Unduh
        </Button>
      </JudulHalaman>

      <div className="no-print mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Tabs value={tab.nilai} onValueChange={(v) => atur({ tab: v === "siswa" ? undefined : v })}>
          <TabsList>
            {TAB.map((t) => <TabsTrigger key={t.nilai} value={t.nilai}>{t.label}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        {tab.nilai !== "guru" ? (
          <Pilihan
            label="Filter kelas"
            nilai={search.kelas ?? "semua"}
            onUbah={(v) => atur({ kelas: v === "semua" ? undefined : v })}
            opsi={[{ nilai: "semua", label: "Semua kelas" }, ...DAFTAR_KELAS.map((k) => ({ nilai: k, label: k }))]}
            className="sm:w-44"
          />
        ) : null}
        {tab.nilai === "kehadiran" ? (
          <Pilihan label="Bulan" nilai={bulan} onUbah={(v) => atur({ bulan: v })} opsi={bulanTersedia.map((b) => ({ nilai: b, label: formatBulan(b) }))} className="sm:w-48" />
        ) : null}
      </div>

      <div className="print-only mb-4">
        <p className="text-lg font-bold">EDU SMART</p>
        <p className="text-sm">Dicetak {formatTanggal(hariIni)}</p>
      </div>

      <section className={kartu}>
        <div className="border-b px-4 py-3">
          <h2 className="font-semibold">{judul}</h2>
          <p className="text-sm text-muted-foreground">{[keterangan, `${baris.length} data`].filter(Boolean).join(" · ")}</p>
        </div>
        <Table>
          <TableHeader>
            <TableRow>{header.map((h) => <TableHead key={h} className="whitespace-nowrap">{h}</TableHead>)}</TableRow>
          </TableHeader>
          <TableBody>
            {baris.map((b) => (
              <TableRow key={String(b[0])}>
                {b.map((sel, i) => <TableCell key={header[i] ?? i} className="tabular-nums">{sel}</TableCell>)}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {baris.length === 0 ? <Kosong teks="Tidak ada data untuk laporan ini." /> : null}
      </section>
    </>
  );
}
