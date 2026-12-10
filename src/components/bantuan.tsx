import { useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export function JudulHalaman({ judul, deskripsi, children }: { judul: string; deskripsi: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{judul}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{deskripsi}</p>
      </div>
      {children ? <div className="no-print flex flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}

export function KolomCari({ awal, onUbah, placeholder, className }: { awal: string; onUbah: (v: string) => void; placeholder: string; className?: string }) {
  const [nilai, setNilai] = useState(awal);
  return (
    <div className={cn("relative w-full sm:max-w-xs", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={nilai}
        onChange={(e) => {
          setNilai(e.target.value);
          onUbah(e.target.value);
        }}
        className="bg-card pl-9"
      />
    </div>
  );
}

export function Isian({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

export function Pilihan({ id, label, nilai, onUbah, opsi, className }: {
  id?: string;
  label: string;
  nilai: string;
  onUbah: (v: string) => void;
  opsi: { nilai: string; label: string }[];
  className?: string;
}) {
  return (
    <Select value={nilai} onValueChange={onUbah}>
      <SelectTrigger {...(id ? { id } : {})} aria-label={label} className={cn("bg-card", className)}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {opsi.map((o) => (
          <SelectItem key={o.nilai} value={o.nilai}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function KonfirmasiHapus({ nama, onBatal, onHapus }: { nama: string | null; onBatal: () => void; onHapus: () => void }) {
  return (
    <AlertDialog open={nama !== null} onOpenChange={(b) => !b && onBatal()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus data ini?</AlertDialogTitle>
          <AlertDialogDescription>
            “{nama}” akan dihapus dan tidak dapat dikembalikan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction onClick={onHapus} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            Ya, hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function Kosong({ teks }: { teks: string }) {
  return <p className="px-4 py-10 text-center text-sm text-muted-foreground">{teks}</p>;
}

export const kartu = "rounded-xl border bg-card shadow-soft";
