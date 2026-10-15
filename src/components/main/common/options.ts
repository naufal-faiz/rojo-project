/** Mengubah daftar teks menjadi opsi untuk Select/SearchSelect. */
export const toOptions = (a: string[]) => a.map((x) => ({ value: x, label: x }));
