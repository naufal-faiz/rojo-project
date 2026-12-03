import { prisma } from "@/lib/prisma";
import { PAGE_LIMIT } from "@/lib/mock/constants";
import type { Pendaftaran } from "@/lib/mock/types";
import { pendaftaranInclude, pesertaInclude, petakanPeserta } from "./bacaPeserta";
import { idValid } from "./dokumenInput";

export type DaftarPeserta = {
  rows: Pendaftaran[];
  query: string;
  page: number;
  totalPages: number;
  totalItems: number;
  pendaftaran?: string;
};

export type ParamsPeserta = {
  q?: string | string[];
  page?: string | string[];
  pendaftaran?: string;
};

export async function bacaDaftarPeserta(
  mode: "master" | "pendaftaran" | "SIAP" | "DIKEMBALIKAN",
  params: ParamsPeserta,
): Promise<DaftarPeserta> {
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const nomor = typeof params.page === "string" ? Number(params.page) : 1;
  const contains = { contains: query.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" as const };
  const lokasi = [{ nama: contains }, { perusahaan: { nama: contains, deletedAt: null } }];
  return prisma.$transaction(
    async (tx) => {
      const master = {
        deletedAt: null,
        ...(query && {
          OR: [{ nama: contains }, { nik: contains }, { cabang: { deletedAt: null, OR: lokasi } }],
        }),
      };
      const pendaftaran = {
        deletedAt: null,
        ...(idValid(params.pendaftaran) ? { id: params.pendaftaran } : {}),
        statusPendaftaran:
          mode === "SIAP" || mode === "DIKEMBALIKAN" ? mode : { not: "DIPAKAI" as const },
        ...(mode === "SIAP" || mode === "DIKEMBALIKAN" ? { pelaksanaanId: null } : {}),
        peserta: { deletedAt: null },
        ...(query && {
          OR: [
            { peserta: { OR: [{ nama: contains }, { nik: contains }] } },
            { cabang: { deletedAt: null, OR: lokasi } },
          ],
        }),
      };
      const totalItems =
        mode === "master"
          ? await tx.peserta.count({ where: master })
          : await tx.pesertaPelaksanaan.count({ where: pendaftaran });
      const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_LIMIT));
      const page = Math.max(1, Math.min(Number.isSafeInteger(nomor) ? nomor : 1, totalPages));
      const potong = { take: PAGE_LIMIT, skip: (page - 1) * PAGE_LIMIT };
      const rows =
        mode === "master"
          ? (
              await tx.peserta.findMany({
                ...potong,
                where: master,
                include: pesertaInclude,
                orderBy: [{ nama: "asc" }, { id: "asc" }],
              })
            ).map((r) => petakanPeserta(r))
          : (
              await tx.pesertaPelaksanaan.findMany({
                ...potong,
                where: pendaftaran,
                include: pendaftaranInclude,
                orderBy: [{ createdAt: "desc" }, { id: "asc" }],
              })
            ).map((r) => petakanPeserta(r.peserta, r));
      const target =
        mode !== "master" && idValid(params.pendaftaran) ? params.pendaftaran : undefined;
      return { rows, query, totalItems, totalPages, page, pendaftaran: target };
    },
    { isolationLevel: "RepeatableRead" },
  );
}
