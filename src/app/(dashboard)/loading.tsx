import { Gear, SafetyHelmet } from "@/icons";
import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div role="status" className="grid min-h-60 place-content-center">
      <span className="sr-only">Memuat halaman</span>
      <div aria-hidden="true" className="relative grid size-16 place-items-center">
        <span className="absolute inset-0 rounded-full border border-gray-200 dark:border-gray-700" />
        <Gear className={`${styles.gear} size-9 text-brand-600 dark:text-brand-400`} />
        <SafetyHelmet className="absolute -bottom-1 -right-1 size-5 rounded bg-white dark:bg-gray-900" />
        <span className="absolute left-1 top-1 size-2 rounded-full bg-amber-400" />
      </div>
    </div>
  );
}
