import {
  dashboardNavigation,
  navigationData,
  othersItems,
} from "@/components/main/Sidebar/navigationData";
import { userMenuItems } from "@/components/main/Dropdown/userMenuItems";

const halaman = [
  ...[...dashboardNavigation, ...navigationData, ...othersItems].flatMap(
    (item) => item.subItems ?? (item.path ? [{ name: item.name, path: item.path }] : []),
  ),
  ...userMenuItems.map(({ label, href }) => ({ name: label, path: href })),
  { name: "Notifikasi", path: "/notifikasi" },
];

const target = [
  { name: "Peserta", path: "/master/peserta" },
  { name: "Permohonan", path: "/permohonan" },
  { name: "Pelatihan", path: "/master/training" },
];

export function pilihanPencarian(kata: string) {
  const q = kata.trim().slice(0, 100);
  const cocok = halaman.filter(({ name }) =>
    q
      .toLocaleLowerCase("id")
      .split(/\s+/)
      .every((bagian) => name.toLocaleLowerCase("id").includes(bagian)),
  );
  if (!q) return cocok;
  return [
    ...cocok,
    ...target.map(({ name, path }) => ({
      name: `Cari “${q}” di ${name}`,
      path: `${path}?${new URLSearchParams({ q })}`,
    })),
  ];
}
