import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Isian, JudulHalaman, KolomCari, KonfirmasiHapus, Kosong, Pilihan, kartu } from "@/components/bantuan";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useStore } from "@/lib/store";
import { ambilSearch, kepala } from "@/lib/format";
import type { Guru } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/guru")({
  validateSearch: (s: Record<string, unknown>) => ambilSearch(s, ["q", "jenis"] as const),
  head: () => kepala("Data Guru", "Kelola daftar guru dan tenaga kependidikan beserta NIP, jabatan, dan mata pelajaran."),
  component: HalamanGuru,
});

type Form = Omit<Guru, "id">;
const FORM_KOSONG: Form = { nama: "", nip: "", jenis: "Guru", jabatan: "", mapel: "" };
const OPSI_JENIS = [{ nilai: "Guru", label: "Guru" }, { nilai: "Tenaga Kependidikan", label: "Tenaga Kependidikan" }];

function HalamanGuru() {
  const { data, ubah } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const atur = (p: Partial<typeof search>) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...p }), replace: true });

  const [form, setForm] = useState<Form | null>(null);
  const [idEdit, setIdEdit] = useState<string | null>(null);
  const [hapus, setHapus] = useState<Guru | null>(null);

  const q = (search.q ?? "").toLowerCase();
  const daftar = data.guru.filter(
    (g) => (!search.jenis || g.jenis === search.jenis) && (!q || g.nama.toLowerCase().includes(q) || g.nip.includes(q) || g.mapel.toLowerCase().includes(q)),
  );

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const baru: Form = { ...form, nama: form.nama.trim(), nip: form.nip.trim(), jabatan: form.jabatan.trim(), mapel: form.jenis === "Guru" ? form.mapel.trim() : "-" };
    if (!baru.nama || !baru.nip || !baru.jabatan || !baru.mapel) return void toast.error("Lengkapi nama, NIP, jabatan, dan mata pelajaran.");
    if (data.guru.some((g) => g.nip === baru.nip && g.id !== idEdit)) return void toast.error("NIP sudah dipakai pegawai lain.");
    if (idEdit) {
      ubah((d) => ({ ...d, guru: d.guru.map((g) => (g.id === idEdit ? { ...baru, id: idEdit } : g)) }));
      toast.success("Data diperbarui.");
    } else {
      ubah((d) => ({ ...d, guru: [...d.guru, { ...baru, id: crypto.randomUUID() }] }));
      toast.success("Data ditambahkan.");
    }
    setForm(null);
  };

  return (
    <>
      <JudulHalaman judul="Data Guru" deskripsi={`${data.guru.length} guru dan tenaga kependidikan.`}>
        <Button onClick={() => { setIdEdit(null); setForm(FORM_KOSONG); }}>
          <Plus /> Tambah Guru
        </Button>
      </JudulHalaman>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <KolomCari awal={search.q ?? ""} onUbah={(v) => atur({ q: v || undefined })} placeholder="Cari nama, NIP, atau mapel" />
        <Pilihan
          label="Filter jenis"
          nilai={search.jenis ?? "semua"}
          onUbah={(v) => atur({ jenis: v === "semua" ? undefined : v })}
          opsi={[{ nilai: "semua", label: "Semua jenis" }, ...OPSI_JENIS]}
          className="sm:w-56"
        />
      </div>

      <div className={kartu}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>NIP</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead>Jabatan</TableHead>
              <TableHead>Mata Pelajaran</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {daftar.map((g) => (
              <TableRow key={g.id}>
                <TableCell className="whitespace-nowrap font-medium">{g.nama}</TableCell>
                <TableCell className="tabular-nums text-muted-foreground">{g.nip}</TableCell>
                <TableCell><Badge variant={g.jenis === "Guru" ? "default" : "secondary"} className="whitespace-nowrap">{g.jenis}</Badge></TableCell>
                <TableCell className="whitespace-nowrap">{g.jabatan}</TableCell>
                <TableCell className="whitespace-nowrap">{g.mapel}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Edit ${g.nama}`} onClick={() => { setIdEdit(g.id); setForm({ nama: g.nama, nip: g.nip, jenis: g.jenis, jabatan: g.jabatan, mapel: g.mapel === "-" ? "" : g.mapel }); }}>
                      <Pencil />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Hapus ${g.nama}`} className="text-destructive hover:text-destructive" onClick={() => setHapus(g)}>
                      <Trash2 />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {daftar.length === 0 ? <Kosong teks="Tidak ada data yang cocok dengan pencarian." /> : null}
      </div>

      <Dialog open={form !== null} onOpenChange={(b) => !b && setForm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{idEdit ? "Edit Data Guru" : "Tambah Guru"}</DialogTitle>
            <DialogDescription>Isi data guru atau tenaga kependidikan.</DialogDescription>
          </DialogHeader>
          {form ? (
            <form onSubmit={simpan} className="grid gap-4">
              <Isian label="Nama lengkap" id="nama">
                <Input id="nama" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
              </Isian>
              <div className="grid gap-4 sm:grid-cols-2">
                <Isian label="NIP" id="nip">
                  <Input id="nip" inputMode="numeric" value={form.nip} onChange={(e) => setForm({ ...form, nip: e.target.value })} />
                </Isian>
                <Isian label="Jenis" id="jenis">
                  <Pilihan id="jenis" label="Jenis" nilai={form.jenis} onUbah={(v) => setForm({ ...form, jenis: v === "Guru" ? "Guru" : "Tenaga Kependidikan" })} opsi={OPSI_JENIS} />
                </Isian>
              </div>
              <Isian label="Jabatan" id="jabatan">
                <Input id="jabatan" value={form.jabatan} onChange={(e) => setForm({ ...form, jabatan: e.target.value })} />
              </Isian>
              {form.jenis === "Guru" ? (
                <Isian label="Mata pelajaran" id="mapel">
                  <Input id="mapel" value={form.mapel} onChange={(e) => setForm({ ...form, mapel: e.target.value })} />
                </Isian>
              ) : null}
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
          ubah((d) => ({ ...d, guru: d.guru.filter((g) => g.id !== id) }));
          toast.success("Data dihapus.");
          setHapus(null);
        }}
      />
    </>
  );
}
