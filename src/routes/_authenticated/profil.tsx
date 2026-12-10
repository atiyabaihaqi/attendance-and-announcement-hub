import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { LogOut, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Isian, JudulHalaman, kartu } from "@/components/bantuan";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";
import { inisial, kepala } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/profil")({
  head: () => kepala("Profil", "Profil pengguna EDU SMART."),
  component: HalamanProfil,
});

function HalamanProfil() {
  const { data, ubah, keluar, aturUlang } = useStore();
  const user = data.user;
  const [nama, setNama] = useState(user?.nama ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  if (!user) return null;

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !email.trim()) return void toast.error("Nama dan email wajib diisi.");
    ubah((d) => (d.user ? { ...d, user: { ...d.user, nama: nama.trim(), email: email.trim() } } : d));
    toast.success("Profil diperbarui.");
  };

  return (
    <>
      <JudulHalaman judul="Profil" deskripsi="Kelola informasi akun Anda." />
      <div className="grid max-w-3xl gap-6">
        <section className={cn(kartu, "p-6")}>
          <div className="flex items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
              {inisial(user.nama)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{user.nama}</p>
              <p className="truncate text-sm text-muted-foreground">{user.peran} · {user.email}</p>
            </div>
          </div>
          <form onSubmit={simpan} className="mt-6 grid gap-4 sm:grid-cols-2">
            <Isian label="Nama" id="nama">
              <Input id="nama" value={nama} onChange={(e) => setNama(e.target.value)} />
            </Isian>
            <Isian label="Email" id="email">
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Isian>
            <div className="sm:col-span-2">
              <Button type="submit">Simpan Perubahan</Button>
            </div>
          </form>
        </section>

        <section className={cn(kartu, "flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between")}>
          <div className="min-w-0">
            <p className="font-semibold">Data contoh</p>
            <p className="text-sm text-muted-foreground">Kembalikan seluruh data ke kondisi awal.</p>
          </div>
          <Button variant="outline" onClick={() => { aturUlang(); toast.success("Data contoh dikembalikan."); }}>
            <RotateCcw /> Atur ulang data
          </Button>
        </section>

        <section className={cn(kartu, "flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between")}>
          <div className="min-w-0">
            <p className="font-semibold">Keluar dari aplikasi</p>
            <p className="text-sm text-muted-foreground">Anda perlu masuk kembali untuk memakai EDU SMART.</p>
          </div>
          <Button variant="destructive" onClick={keluar}>
            <LogOut /> Keluar
          </Button>
        </section>
      </div>
    </>
  );
}
