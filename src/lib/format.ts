export const isoTanggal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const formatTanggal = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const formatBulan = (ym: string) =>
  new Date(`${ym}-01T00:00:00`).toLocaleDateString("id-ID", { month: "long", year: "numeric" });

/** Daftar bulan (YYYY-MM) mulai bulan ini mundur ke belakang. */
export function daftarBulan(jumlah = 6, dari = new Date()): string[] {
  const hasil: string[] = [];
  for (let i = 0; i < jumlah; i++) {
    const d = new Date(dari.getFullYear(), dari.getMonth() - i, 1);
    hasil.push(isoTanggal(d).slice(0, 7));
  }
  return hasil;
}

/** Mengambil parameter pencarian URL sebagai teks; kunci kosong dihilangkan. */
export function ambilSearch<K extends string>(
  s: Record<string, unknown>,
  kunci: readonly K[],
): { [P in K]?: string | undefined } {
  const hasil: { [P in K]?: string | undefined } = {};
  for (const k of kunci) {
    const v = s[k];
    if (typeof v === "string" && v) hasil[k] = v;
    else if (typeof v === "number") hasil[k] = String(v);
  }
  return hasil;
}

export function inisial(nama: string) {
  return nama
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k.charAt(0).toUpperCase())
    .join("");
}

export function buatCsv(header: string[], baris: (string | number)[][]) {
  const sel = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  return [header, ...baris].map((b) => b.map(sel).join(",")).join("\r\n");
}

export function unduhCsv(namaFile: string, header: string[], baris: (string | number)[][]) {
  const blob = new Blob(["\uFEFF" + buatCsv(header, baris)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = namaFile;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function kepala(judul: string, deskripsi: string) {
  const title = `${judul} — EDU SMART`;
  return {
    meta: [
      { title },
      { name: "description", content: deskripsi },
      { property: "og:title", content: title },
      { property: "og:description", content: deskripsi },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
