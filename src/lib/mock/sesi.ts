import { BULAN } from "./constants";
import type { Permohonan } from "./types";

// 2 hari berurutan jadi "2-5 Desember 2026", terputus jadi "2, 4-5 Desember 2026",
// lintas bulan dipisah koma.
export function formatSesi(dates: string[]) {
  const parts: Record<string, number[][]> = {};
  [...new Set(dates)].sort().forEach((s) => {
    const [y, m, d] = s.split("-").map(Number);
    const g = (parts[`${BULAN[m - 1]} ${y}`] ??= []);
    const last = g[g.length - 1];
    if (last && last[last.length - 1] === d - 1) last.push(d);
    else g.push([d]);
  });
  const out = Object.entries(parts).map(
    ([k, g]) =>
      g.map((x) => (x.length > 1 ? `${x[0]}-${x[x.length - 1]}` : `${x[0]}`)).join(", ") + " " + k,
  );
  return out.length ? out.join(", ") : "-";
}

// Belum mulai / berjalan / selesai dihitung dari tanggal, bukan disimpan.
export function statusJadwal(p: Permohonan): {
  t: string;
  c: "warning" | "success" | "error" | "info" | "light";
} {
  if (p.status === "DIBATALKAN") return { t: "Dibatalkan", c: "error" };
  if (p.status === "DITUNDA") return { t: "Ditunda", c: "warning" };
  const ds = [...p.sesi].sort();
  const hari = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
  if (!ds.length) return { t: "Belum dijadwalkan", c: "light" };
  if (hari < ds[0]) return { t: "Belum mulai", c: "info" };
  return hari > ds[ds.length - 1]
    ? { t: "Selesai", c: "success" }
    : { t: "Berjalan", c: "warning" };
}
