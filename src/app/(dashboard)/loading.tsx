import { Gear } from "@/icons";
import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div
      role="status"
      className="grid min-h-[calc(100dvh-9rem)] place-items-center lg:min-h-[calc(100dvh-6rem)]"
    >
      <span className="sr-only">Memuat halaman</span>
      <div aria-hidden="true" className="relative grid size-14 place-items-center">
        <Gear className={`${styles.gear} size-full text-brand-600 dark:text-brand-400`} />
        <span className="absolute size-4 rounded-full bg-gray-50 dark:bg-gray-950" />
      </div>
    </div>
  );
}
