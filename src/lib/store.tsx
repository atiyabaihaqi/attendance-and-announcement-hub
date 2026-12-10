import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { buatDataContoh } from "./seed";
import type { DataSekolah, Pengguna } from "./types";

const KUNCI = "edusmart-data-v1";

export const AKUN_DEMO = { email: "admin@edusmart.sch.id", sandi: "admin123" };
const PENGGUNA_DEMO: Pengguna = { nama: "Admin Sekolah", email: AKUN_DEMO.email, peran: "Administrator" };

const KOSONG: DataSekolah = { siswa: [], guru: [], absensi: {}, jadwal: [], pengumuman: [], user: null };

interface NilaiStore {
  data: DataSekolah;
  /** true setelah data dimuat dari peramban */
  siap: boolean;
  ubah: (fn: (d: DataSekolah) => DataSekolah) => void;
  masuk: (email: string, sandi: string) => boolean;
  keluar: () => void;
  aturUlang: () => void;
}

const Konteks = createContext<NilaiStore | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DataSekolah>(KOSONG);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    let awal: DataSekolah | null = null;
    try {
      const mentah = localStorage.getItem(KUNCI);
      if (mentah) awal = JSON.parse(mentah) as DataSekolah;
    } catch {
      awal = null;
    }
    setData(awal ?? { ...buatDataContoh(new Date()), user: null });
    setSiap(true);
  }, []);

  useEffect(() => {
    if (!siap) return;
    try {
      localStorage.setItem(KUNCI, JSON.stringify(data));
    } catch {
      // penyimpanan penuh atau tidak tersedia: data tetap ada selama halaman terbuka
    }
  }, [data, siap]);

  const ubah = useCallback((fn: (d: DataSekolah) => DataSekolah) => setData(fn), []);

  const nilai = useMemo<NilaiStore>(
    () => ({
      data,
      siap,
      ubah,
      masuk: (email, sandi) => {
        if (email.trim().toLowerCase() !== AKUN_DEMO.email || sandi !== AKUN_DEMO.sandi) return false;
        setData((d) => ({ ...d, user: PENGGUNA_DEMO }));
        return true;
      },
      keluar: () => setData((d) => ({ ...d, user: null })),
      aturUlang: () => setData((d) => ({ ...buatDataContoh(new Date()), user: d.user })),
    }),
    [data, siap, ubah],
  );

  return <Konteks.Provider value={nilai}>{children}</Konteks.Provider>;
}

export function useStore() {
  const nilai = useContext(Konteks);
  if (!nilai) throw new Error("useStore harus dipakai di dalam StoreProvider");
  return nilai;
}
