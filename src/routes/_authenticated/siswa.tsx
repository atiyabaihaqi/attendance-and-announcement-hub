import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Isian, JudulHalaman, KolomCari, KonfirmasiHapus, Kosong, Pilihan, kartu } from "@/components/bantuan";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import { ambilSearch, kepala } from "@/lib/format";
import { DAFTAR_KELAS, type Siswa } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/siswa")({
  validateSearch: (s: Record<string, unknown>) => ambilSearch(s, ["q", "kelas"] as const),
  head: () => kepala("Data Siswa", "Kelola daftar siswa: tambah, ubah, hapus, dan cari berdasarkan nama atau NIS."),
  component: HalamanSiswa,
});

type Form = Omit<Siswa, "id">;
const FORM_KOSONG: Form = { nis: "", nama: "", jk: "L", kelas: DAFTAR_KELAS[0], alamat: "" };
const OPSI_KELAS = DAFTAR_KELAS.map((k) => ({ nilai: k, label: k }));

function HalamanSiswa() {
  const { data, ubah } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const atur = (p: Partial<typeof search>) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...p }), replace: true });

  const [form, setForm] = useState<Form | null>(null);
  const [idEdit, setIdEdit] = useState<string | null>(null);
  const [hapus, setHapus] = useState<Siswa | null>(null);

  const q = (search.q ?? "").toLowerCase();
  const daftar = data.siswa
    .filter((s) => (!search.kelas || s.kelas === search.kelas) && (!q || s.nama.toLowerCase().includes(q) || s.nis.includes(q)))
    .sort((a, b) => a.nama.localeCompare(b.nama));

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const baru = { ...form, nis: form.nis.trim(), nama: form.nama.trim(), alamat: form.alamat.trim() };
    if (!baru.nis || !baru.nama || !baru.alamat) return void toast.error("Lengkapi NIS, nama, dan alamat.");
    if (data.siswa.some((s) => s.nis === baru.nis && s.id !== idEdit)) return void toast.error("NIS sudah dipakai siswa lain.");
    if (idEdit) {
      ubah((d) => ({ ...d, siswa: d.siswa.map((s) => (s.id === idEdit ? { ...baru, id: idEdit } : s)) }));
      toast.success("Data siswa diperbarui.");
    } else {
      ubah((d) => ({ ...d, siswa: [...d.siswa, { ...baru, id: crypto.randomUUID() }] }));
      toast.success("Siswa ditambahkan.");
    }
    setForm(null);
  };

  return (
    <>
      <JudulHalaman judul="Data Siswa" deskripsi={`${data.siswa.length} siswa terdaftar.`}>
        <Button onClick={() => { setIdEdit(null); setForm(FORM_KOSONG); }}>
          <Plus /> Tambah Siswa
        </Button>
      </JudulHalaman>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <KolomCari awal={search.q ?? ""} onUbah={(v) => atur({ q: v || undefined })} placeholder="Cari nama atau NIS" />
        <Pilihan
          label="Filter kelas"
          nilai={search.kelas ?? "semua"}
          onUbah={(v) => atur({ kelas: v === "semua" ? undefined : v })}
          opsi={[{ nilai: "semua", label: "Semua kelas" }, ...OPSI_KELAS]}
          className="sm:w-44"
        />
      </div>

      <div className={kartu}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>NIS</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>L/P</TableHead>
              <TableHead>Kelas</TableHead>
              <TableHead className="min-w-56">Alamat</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {daftar.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="tabular-nums text-muted-foreground">{s.nis}</TableCell>
                <TableCell className="whitespace-nowrap font-medium">{s.nama}</TableCell>
                <TableCell>{s.jk}</TableCell>
                <TableCell className="whitespace-nowrap">{s.kelas}</TableCell>
                <TableCell className="text-muted-foreground">{s.alamat}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Edit ${s.nama}`} onClick={() => { setIdEdit(s.id); setForm({ nis: s.nis, nama: s.nama, jk: s.jk, kelas: s.kelas, alamat: s.alamat }); }}>
                      <Pencil />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Hapus ${s.nama}`} className="text-destructive hover:text-destructive" onClick={() => setHapus(s)}>
                      <Trash2 />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {daftar.length === 0 ? <Kosong teks="Tidak ada siswa yang cocok dengan pencarian." /> : null}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Menampilkan {daftar.length} dari {data.siswa.length} siswa.</p>

      <Dialog open={form !== null} onOpenChange={(b) => !b && setForm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{idEdit ? "Edit Siswa" : "Tambah Siswa"}</DialogTitle>
            <DialogDescription>Isi data siswa dengan lengkap.</DialogDescription>
          </DialogHeader>
          {form ? (
            <form onSubmit={simpan} className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Isian label="NIS" id="nis">
                  <Input id="nis" inputMode="numeric" value={form.nis} onChange={(e) => setForm({ ...form, nis: e.target.value })} />
                </Isian>
                <Isian label="Jenis kelamin" id="jk">
                  <Pilihan id="jk" label="Jenis kelamin" nilai={form.jk} onUbah={(v) => setForm({ ...form, jk: v === "P" ? "P" : "L" })} opsi={[{ nilai: "L", label: "Laki-laki" }, { nilai: "P", label: "Perempuan" }]} />
                </Isian>
              </div>
              <Isian label="Nama lengkap" id="nama">
                <Input id="nama" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
              </Isian>
              <Isian label="Kelas" id="kelas">
                <Pilihan id="kelas" label="Kelas" nilai={form.kelas} onUbah={(v) => setForm({ ...form, kelas: v })} opsi={OPSI_KELAS} />
              </Isian>
              <Isian label="Alamat" id="alamat">
                <Textarea id="alamat" rows={2} value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} />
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
        nama={hapus?.nama ?? null}
        onBatal={() => setHapus(null)}
        onHapus={() => {
          if (!hapus) return;
          const id = hapus.id;
          ubah((d) => ({ ...d, siswa: d.siswa.filter((s) => s.id !== id) }));
          toast.success("Siswa dihapus.");
          setHapus(null);
        }}
      />
    </>
  );
}
