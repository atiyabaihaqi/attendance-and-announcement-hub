import { createFileRoute } from "@tanstack/react-router";
import { CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { JudulHalaman, KolomCari, Kosong, Pilihan, kartu } from "@/components/bantuan";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStore } from "@/lib/store";
import { ambilSearch, daftarBulan, formatBulan, formatTanggal, isoTanggal, kepala } from "@/lib/format";
import { rekapBulanan, rekapHarian } from "@/lib/rekap";
import { DAFTAR_KELAS, DAFTAR_STATUS, type Status } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/absensi")({
  validateSearch: (s: Record<string, unknown>) => ambilSearch(s, ["tab", "q", "kelas", "tanggal", "bulan"] as const),
  head: () => kepala("Absensi", "Catat kehadiran siswa dan lihat rekap absensi harian serta bulanan."),
  component: HalamanAbsensi,
});

function HalamanAbsensi() {
  const { data, ubah } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const atur = (p: Partial<typeof search>) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...p }), replace: true });

  const hariIni = isoTanggal(new Date());
  const tab = search.tab === "bulanan" ? "bulanan" : "harian";
  const tanggal = search.tanggal && /^\d{4}-\d{2}-\d{2}$/.test(search.tanggal) ? search.tanggal : hariIni;
  const bulanTersedia = daftarBulan(6);
  const bulan = search.bulan && bulanTersedia.includes(search.bulan) ? search.bulan : hariIni.slice(0, 7);

  const q = (search.q ?? "").toLowerCase();
  const daftar = data.siswa
    .filter((s) => (!search.kelas || s.kelas === search.kelas) && (!q || s.nama.toLowerCase().includes(q) || s.nis.includes(q)))
    .sort((a, b) => a.kelas.localeCompare(b.kelas) || a.nama.localeCompare(b.nama));
  const ids = daftar.map((s) => s.id);
  const catatan = data.absensi[tanggal] ?? {};
  const rekap = rekapHarian(data.absensi, tanggal, ids);

  const tandai = (siswaIds: string[], status: Status) =>
    ubah((d) => {
      const lama = d.absensi[tanggal] ?? {};
      const baru = { ...lama };
      for (const id of siswaIds) baru[id] = status;
      return { ...d, absensi: { ...d.absensi, [tanggal]: baru } };
    });

  return (
    <>
      <JudulHalaman judul="Absensi" deskripsi="Catat kehadiran siswa dan lihat rekapnya." />

      <Tabs value={tab} onValueChange={(v) => atur({ tab: v === "bulanan" ? "bulanan" : undefined })}>
        <TabsList>
          <TabsTrigger value="harian">Harian</TabsTrigger>
          <TabsTrigger value="bulanan">Rekap Bulanan</TabsTrigger>
        </TabsList>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <KolomCari awal={search.q ?? ""} onUbah={(v) => atur({ q: v || undefined })} placeholder="Cari nama siswa" />
          <Pilihan
            label="Filter kelas"
            nilai={search.kelas ?? "semua"}
            onUbah={(v) => atur({ kelas: v === "semua" ? undefined : v })}
            opsi={[{ nilai: "semua", label: "Semua kelas" }, ...DAFTAR_KELAS.map((k) => ({ nilai: k, label: k }))]}
            className="sm:w-44"
          />
          {tab === "harian" ? (
            <Input type="date" aria-label="Tanggal absensi" value={tanggal} max={hariIni} onChange={(e) => atur({ tanggal: e.target.value || undefined })} className="bg-card sm:w-44" />
          ) : (
            <Pilihan label="Bulan" nilai={bulan} onUbah={(v) => atur({ bulan: v })} opsi={bulanTersedia.map((b) => ({ nilai: b, label: formatBulan(b) }))} className="sm:w-48" />
          )}
        </div>

        <TabsContent value="harian" className="mt-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {DAFTAR_STATUS.map((s) => (
              <div key={s.nilai} className={cn(kartu, "p-4")}>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold" data-testid={`rekap-${s.nilai}`}>{rekap[s.nilai]}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {formatTanggal(tanggal)} · {rekap.total} dari {daftar.length} siswa sudah dicatat
            </p>
            <Button
              variant="secondary"
              disabled={daftar.length === 0}
              onClick={() => {
                tandai(ids, "hadir");
                toast.success(`${ids.length} siswa ditandai hadir.`);
              }}
            >
              <CheckCheck /> Tandai semua hadir
            </Button>
          </div>

          <ul className={cn(kartu, "mt-3 divide-y")}>
            {daftar.map((s) => (
              <li key={s.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{s.nama}</p>
                  <p className="text-xs text-muted-foreground">{s.kelas} · NIS {s.nis}</p>
                </div>
                <div role="group" aria-label={`Status ${s.nama}`} className="grid shrink-0 grid-cols-4 gap-1.5">
                  {DAFTAR_STATUS.map((st) => {
                    const aktif = catatan[s.id] === st.nilai;
                    return (
                      <button
                        key={st.nilai}
                        type="button"
                        aria-pressed={aktif}
                        onClick={() => tandai([s.id], st.nilai)}
                        className={cn(
                          "cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                          aktif ? st.aktif : "bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                        )}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>
              </li>
            ))}
            {daftar.length === 0 ? <Kosong teks="Tidak ada siswa yang cocok." /> : null}
          </ul>
        </TabsContent>

        <TabsContent value="bulanan" className="mt-4">
          <div className={kartu}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Kelas</TableHead>
                  {DAFTAR_STATUS.map((s) => <TableHead key={s.nilai} className="text-center">{s.label}</TableHead>)}
                  <TableHead className="text-right">Kehadiran</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((s) => {
                  const r = rekapBulanan(data.absensi, s.id, bulan);
                  return (
                    <TableRow key={s.id}>
                      <TableCell className="whitespace-nowrap font-medium">{s.nama}</TableCell>
                      <TableCell className="whitespace-nowrap">{s.kelas}</TableCell>
                      {DAFTAR_STATUS.map((st) => <TableCell key={st.nilai} className="text-center tabular-nums">{r[st.nilai]}</TableCell>)}
                      <TableCell className="text-right font-semibold tabular-nums">{r.total ? `${r.persenHadir}%` : "–"}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {daftar.length === 0 ? <Kosong teks="Tidak ada siswa yang cocok." /> : null}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Rekap {formatBulan(bulan)} untuk {daftar.length} siswa.</p>
        </TabsContent>
      </Tabs>
    </>
  );
}
