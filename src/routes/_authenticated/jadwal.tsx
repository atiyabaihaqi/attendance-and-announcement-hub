import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Isian, JudulHalaman, KonfirmasiHapus, Pilihan, kartu } from "@/components/bantuan";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";
import { ambilSearch, kepala } from "@/lib/format";
import { DAFTAR_HARI, DAFTAR_KELAS, type Jadwal } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/jadwal")({
  validateSearch: (s: Record<string, unknown>) => ambilSearch(s, ["kelas"] as const),
  head: () => kepala("Jadwal Pelajaran", "Lihat dan kelola jadwal pelajaran setiap kelas: mata pelajaran, guru, hari, dan jam."),
  component: HalamanJadwal,
});

type Form = Omit<Jadwal, "id">;
const OPSI_KELAS = DAFTAR_KELAS.map((k) => ({ nilai: k, label: k }));

function HalamanJadwal() {
  const { data, ubah } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const kelas = DAFTAR_KELAS.find((k) => k === search.kelas) ?? DAFTAR_KELAS[0];

  const [form, setForm] = useState<Form | null>(null);
  const [idEdit, setIdEdit] = useState<string | null>(null);
  const [hapus, setHapus] = useState<Jadwal | null>(null);

  const pengajar = data.guru.filter((g) => g.jenis === "Guru");
  const namaGuru = (id: string) => data.guru.find((g) => g.id === id)?.nama ?? "Guru belum ditentukan";
  const jadwalKelas = data.jadwal.filter((j) => j.kelas === kelas);

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const baru = { ...form, mapel: form.mapel.trim() };
    if (!baru.mapel || !baru.guruId || !baru.jamMulai || !baru.jamSelesai) return void toast.error("Lengkapi mata pelajaran, guru, dan jam.");
    if (baru.jamSelesai <= baru.jamMulai) return void toast.error("Jam selesai harus setelah jam mulai.");
    if (idEdit) {
      ubah((d) => ({ ...d, jadwal: d.jadwal.map((j) => (j.id === idEdit ? { ...baru, id: idEdit } : j)) }));
      toast.success("Jadwal diperbarui.");
    } else {
      ubah((d) => ({ ...d, jadwal: [...d.jadwal, { ...baru, id: crypto.randomUUID() }] }));
      toast.success("Jadwal ditambahkan.");
    }
    setForm(null);
  };

  return (
    <>
      <JudulHalaman judul="Jadwal Pelajaran" deskripsi={`Jadwal mingguan kelas ${kelas}.`}>
        <Button
          onClick={() => {
            setIdEdit(null);
            setForm({ kelas, hari: "Senin", jamMulai: "07:00", jamSelesai: "08:30", mapel: "", guruId: pengajar[0]?.id ?? "" });
          }}
        >
          <Plus /> Tambah Jadwal
        </Button>
      </JudulHalaman>

      <div className="mb-4">
        <Pilihan label="Pilih kelas" nilai={kelas} onUbah={(v) => void navigate({ to: ".", search: { kelas: v }, replace: true })} opsi={OPSI_KELAS} className="sm:w-48" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DAFTAR_HARI.map((hari) => {
          const isi = jadwalKelas.filter((j) => j.hari === hari).sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));
          if (isi.length === 0 && hari === "Sabtu") return null;
          return (
            <section key={hari} className={cn(kartu, "overflow-hidden")}>
              <h2 className="border-b bg-secondary px-4 py-2.5 text-sm font-bold text-secondary-foreground">{hari}</h2>
              {isi.length === 0 ? (
                <p className="px-4 py-6 text-sm text-muted-foreground">Belum ada jadwal.</p>
              ) : (
                <ul className="divide-y">
                  {isi.map((j) => (
                    <li key={j.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold tabular-nums text-primary">{j.jamMulai} – {j.jamSelesai}</p>
                        <p className="truncate font-medium">{j.mapel}</p>
                        <p className="truncate text-sm text-muted-foreground">{namaGuru(j.guruId)}</p>
                      </div>
                      <div className="flex shrink-0">
                        <Button variant="ghost" size="icon" aria-label={`Edit ${j.mapel} ${hari} ${j.jamMulai}`} onClick={() => { setIdEdit(j.id); setForm({ kelas: j.kelas, hari: j.hari, jamMulai: j.jamMulai, jamSelesai: j.jamSelesai, mapel: j.mapel, guruId: j.guruId }); }}>
                          <Pencil />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Hapus ${j.mapel} ${hari} ${j.jamMulai}`} className="text-destructive hover:text-destructive" onClick={() => setHapus(j)}>
                          <Trash2 />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <Dialog open={form !== null} onOpenChange={(b) => !b && setForm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{idEdit ? "Edit Jadwal" : "Tambah Jadwal"}</DialogTitle>
            <DialogDescription>Atur mata pelajaran, guru, hari, dan jam.</DialogDescription>
          </DialogHeader>
          {form ? (
            <form onSubmit={simpan} className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Isian label="Kelas" id="kelas">
                  <Pilihan id="kelas" label="Kelas" nilai={form.kelas} onUbah={(v) => setForm({ ...form, kelas: v })} opsi={OPSI_KELAS} />
                </Isian>
                <Isian label="Hari" id="hari">
                  <Pilihan id="hari" label="Hari" nilai={form.hari} onUbah={(v) => setForm({ ...form, hari: v })} opsi={DAFTAR_HARI.map((h) => ({ nilai: h, label: h }))} />
                </Isian>
                <Isian label="Jam mulai" id="mulai">
                  <Input id="mulai" type="time" value={form.jamMulai} onChange={(e) => setForm({ ...form, jamMulai: e.target.value })} />
                </Isian>
                <Isian label="Jam selesai" id="selesai">
                  <Input id="selesai" type="time" value={form.jamSelesai} onChange={(e) => setForm({ ...form, jamSelesai: e.target.value })} />
                </Isian>
              </div>
              <Isian label="Mata pelajaran" id="mapel">
                <Input id="mapel" value={form.mapel} onChange={(e) => setForm({ ...form, mapel: e.target.value })} />
              </Isian>
              <Isian label="Guru" id="guru">
                <Pilihan
                  id="guru"
                  label="Guru"
                  nilai={form.guruId}
                  onUbah={(v) => {
                    const g = pengajar.find((x) => x.id === v);
                    setForm({ ...form, guruId: v, mapel: form.mapel || (g?.mapel ?? "") });
                  }}
                  opsi={pengajar.map((g) => ({ nilai: g.id, label: `${g.nama} (${g.mapel})` }))}
                />
              </Isian>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setForm(null)}>Batal</Button>
                <Button type="submit">Simpan</Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <KonfirmasiHapus
        nama={hapus ? `${hapus.mapel}, ${hapus.hari} ${hapus.jamMulai}` : null}
        onBatal={() => setHapus(null)}
        onHapus={() => {
          if (!hapus) return;
          const id = hapus.id;
          ubah((d) => ({ ...d, jadwal: d.jadwal.filter((j) => j.id !== id) }));
          toast.success("Jadwal dihapus.");
          setHapus(null);
        }}
      />
    </>
  );
}
