"use client";

import { createContext, useContext } from "react";
import { izinRole, type Aksi, type Role } from "@/lib/data/izin";

export const AksesContext = createContext<Role | null>(null);

export function useIzin(aksi: Aksi) {
  return izinRole(useContext(AksesContext), aksi);
}
