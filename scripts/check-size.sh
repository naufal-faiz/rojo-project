#!/bin/sh
# Gerbang ukuran: gagal bila ada file > 120 baris (non-kosong) atau baris > 120 karakter.
# Dikecualikan: data seed (murni data), src/icons (kumpulan ikon), dan src/lib/generated
# (kode hasil generate Prisma, bukan tulisan tangan).
fail=0
for f in $(git ls-files 'src/*.ts' 'src/*.tsx' \
  | grep -vE 'src/lib/mock/seed/|src/icons/|src/lib/generated/'); do
  # Lewati berkas yang sudah dihapus tetapi masih tercatat di index.
  [ -f "$f" ] || continue
  n=$(grep -cv '^[[:space:]]*$' "$f")
  [ "$n" -gt 120 ] && {
    echo "BESAR   $n baris   $f"
    fail=1
  }
  l=$(awk 'length($0)>120' "$f" | wc -l)
  [ "$l" -gt 0 ] && {
    echo "PANJANG $l baris   $f"
    fail=1
  }
done
[ "$fail" -eq 0 ] && echo "check-size: seluruh src/ memenuhi batas (<= 120 baris, <= 120 karakter)."
exit $fail
