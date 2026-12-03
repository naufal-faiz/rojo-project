"use client";

import { useUnduhan } from "@/lib/context/UnduhanContext";
import NotificationItem from "./NotificationItem";

export default function RingkasUnduhan() {
  const { daftar, mulai, unduh } = useUnduhan();
  if (!daftar.length) return null;
  return (
    <section className="border-t border-gray-200 pt-2 dark:border-gray-800">
      <h6 className="text-sm font-semibold">Unduhan ZIP</h6>
      <ul>
        {daftar.slice(0, 3).map((t) => (
          <NotificationItem key={t.id} tugas={t} mulai={mulai} unduh={unduh} />
        ))}
      </ul>
    </section>
  );
}
