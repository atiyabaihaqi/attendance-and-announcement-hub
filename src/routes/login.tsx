import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Isian } from "@/components/bantuan";
import { AKUN_DEMO, useStore } from "@/lib/store";
import { kepala } from "@/lib/format";

export const Route = createFileRoute("/login")({
  head: () => kepala("Masuk", "Masuk ke EDU SMART, sistem informasi manajemen sekolah."),
  component: HalamanLogin,
});

function HalamanLogin() {
  const { data, siap, masuk } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [galat, setGalat] = useState("");

  useEffect(() => {
    if (siap && data.user) void navigate({ to: "/dashboard" });
  }, [siap, data.user, navigate]);

  const kirim = (e: FormEvent) => {
    e.preventDefault();
    if (!masuk(email, sandi)) {
      setGalat("Email atau kata sandi salah.");
      return;
    }
    toast.success("Selamat datang di EDU SMART");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
            <GraduationCap className="size-7" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-primary">EDU SMART</h1>
          <p className="text-sm text-muted-foreground">Sistem Informasi Manajemen Sekolah</p>
        </div>

        <form onSubmit={kirim} className="grid gap-4 rounded-2xl border bg-card p-6 shadow-soft">
          <Isian label="Email" id="email">
            <Input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@sekolah.sch.id" />
          </Isian>
          <Isian label="Kata sandi" id="sandi">
            <Input id="sandi" type="password" autoComplete="current-password" required value={sandi} onChange={(e) => setSandi(e.target.value)} placeholder="••••••••" />
          </Isian>
          {galat ? <p role="alert" className="text-sm text-destructive">{galat}</p> : null}
          <Button type="submit" className="w-full" disabled={!siap}>Masuk</Button>
        </form>

        <div className="mt-4 rounded-xl border border-dashed bg-card/60 p-4 text-sm">
          <p className="font-semibold text-foreground">Akun demo</p>
          <p className="mt-1 text-muted-foreground">Email: {AKUN_DEMO.email}</p>
          <p className="text-muted-foreground">Kata sandi: {AKUN_DEMO.sandi}</p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => {
              setEmail(AKUN_DEMO.email);
              setSandi(AKUN_DEMO.sandi);
              setGalat("");
            }}
          >
            Isi otomatis
          </Button>
        </div>
      </div>
    </main>
  );
}
