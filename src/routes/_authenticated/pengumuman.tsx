import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { CalendarDays, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Isian, JudulHalaman, KonfirmasiHapus, Kosong, Pilihan, kartu } from "@/components/bantuan";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import { ambilSearch, formatTanggal, isoTanggal, kepala } from "@/lib/format";
import type { Pengumuman } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/pengumuman")({
  validateSearch: (s: Record<string, unknown>) => ambilSearch(s, ["kategori"] as const),
  head: () => kepala("Pengumuman", "Pengumuman sekolah dan informasi kegiatan terbaru."),
  component: HalamanPengumuman,
});

type Form = Omit<Pengumuman, "id">;
const OPSI = [{ nilai: "Pengumuman", label: "Pengumuman" }, { nilai: "Kegiatan", label: "Kegiatan" }];

function HalamanPengumuman() {
  const { data, ubah } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const [form, setForm] = useState<Form | null>(null);
  const [idEdit, setIdEdit] = useState<string | null>(null);
  const [hapus, setHapus] = useState<Pengumuman | null>(null);

  const daftar = data.pengumuman
    .filter((p) => !search.kategori || p.kategori === search.kategori)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const baru = { ...form, judul: form.judul.trim(), isi: form.isi.trim() };
    if (!baru.judul || !baru.isi || !baru.tanggal) return void toast.error("Lengkapi judul, tanggal, dan isi.");
    if (idEdit) {
      ubah((d) => ({ ...d, pengumuman: d.pengumuman.map((p) => (p.id === idEdit ? { ...baru, id: idEdit } : p)) }));
      toast.success("Pengumuman diperbarui.");
    } else {
      ubah((d) => ({ ...d, pengumuman: [...d.pengumuman, { ...baru, id: crypto.randomUUID() }] }));
      toast.success("Pengumuman ditambahkan.");
    }
    setForm(null);
  };

  return (
    <>
      <JudulHalaman judul="Pengumuman" deskripsi="Pengumuman sekolah dan informasi kegiatan.">
        <Button onClick={() => { setIdEdit(null); setForm({ judul: "", isi: "", kategori: "Pengumuman", tanggal: isoTanggal(new Date()) }); }}>
          <Plus /> Tambah Pengumuman
        </Button>
      </JudulHalaman>

      <div className="mb-4">
        <Pilihan
          label="Filter kategori"
          nilai={search.kategori ?? "semua"}
          onUbah={(v) => void navigate({ to: ".", search: v === "semua" ? {} : { kategori: v }, replace: true })}
          opsi={[{ nilai: "semua", label: "Semua kategori" }, ...OPSI]}
          className="sm:w-48"
        />
      </div>

      <div className="grid gap-4">
        {daftar.map((p) => (
          <article key={p.id} className={cn(kartu, "p-5")}>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={p.kategori === "Kegiatan" ? "default" : "secondary"}>{p.kategori}</Badge>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5" /> {formatTanggal(p.tanggal)}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-semibold">{p.judul}</h2>
              </div>
              <div className="flex shrink-0">
                <Button variant="ghost" size="icon" aria-label={`Edit ${p.judul}`} onClick={() => { setIdEdit(p.id); setForm({ judul: p.judul, isi: p.isi, kategori: p.kategori, tanggal: p.tanggal }); }}>
                  <Pencil />
                </Button>
                <Button variant="ghost" size="icon" aria-label={`Hapus ${p.judul}`} className="text-destructive hover:text-destructive" onClick={() => setHapus(p)}>
                  <Trash2 />
                </Button>
              </div>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{p.isi}</p>
          </article>
        ))}
        {daftar.length === 0 ? <div className={kartu}><Kosong teks="Belum ada pengumuman." /></div> : null}
      </div>

      <Dialog open={form !== null} onOpenChange={(b) => !b && setForm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{idEdit ? "Edit Pengumuman" : "Tambah Pengumuman"}</DialogTitle>
            <DialogDescription>Tulis pengumuman atau informasi kegiatan sekolah.</DialogDescription>
          </DialogHeader>
          {form ? (
            <form onSubmit={simpan} className="grid gap-4">
              <Isian label="Judul" id="judul">
                <Input id="judul" value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} />
              </Isian>
              <div className="grid gap-4 sm:grid-cols-2">
                <Isian label="Kategori" id="kategori">
                  <Pilihan id="kategori" label="Kategori" nilai={form.kategori} onUbah={(v) => setForm({ ...form, kategori: v === "Kegiatan" ? "Kegiatan" : "Pengumuman" })} opsi={OPSI} />
                </Isian>
                <Isian label="Tanggal" id="tanggal">
                  <Input id="tanggal" type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} />
                </Isian>
              </div>
              <Isian label="Isi pengumuman" id="isi">
                <Textarea id="isi" rows={5} value={form.isi} onChange={(e) => setForm({ ...form, isi: e.target.value })} />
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
        nama={hapus?.judul ?? null}
        onBatal={() => setHapus(null)}
        onHapus={() => {
          if (!hapus) return;
          const id = hapus.id;
          ubah((d) => ({ ...d, pengumuman: d.pengumuman.filter((p) => p.id !== id) }));
          toast.success("Pengumuman dihapus.");
          setHapus(null);
        }}
      />
    </>
  );
}
