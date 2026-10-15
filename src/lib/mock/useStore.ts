import { useContext } from "react";
import { Ctx } from "./StoreContext";

/** Mengakses state demo dari komponen klien di dalam StoreProvider. */
export const useStore = () => useContext(Ctx);
