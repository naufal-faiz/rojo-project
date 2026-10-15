/**
 * Pemeriksaan file unggahan: png, jpg, jpeg, atau pdf; batas 3 MB.
 * Mengembalikan pesan galat, atau null bila file diterima.
 */
export function cekFile(f: File): string | null {
  if (!/^(image\/(png|jpeg)|application\/pdf)$/.test(f.type)) {
    return "Gunakan png, jpg, jpeg, atau pdf.";
  }
  if (f.size > 3 * 1024 * 1024) return "Maksimal 3 MB per file.";
  return null;
}
