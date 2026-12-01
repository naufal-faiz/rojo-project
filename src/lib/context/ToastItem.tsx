"use client";

import { useEffect, useRef, useState } from "react";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import ToastProgressItem from "./ToastProgressItem";
import type { ToastEntry } from "./toastTypes";

const itemClass = [
  "toast-item pointer-events-auto relative overflow-hidden rounded-xl bg-white",
  "shadow-lg dark:bg-gray-900",
].join(" ");

export default function ToastItem({
  entry,
  remove,
}: {
  entry: ToastEntry;
  remove: (id: number) => void;
}) {
  const [paused, setPaused] = useState(false);
  const remaining = useRef(5000);
  const isResult = "result" in entry;
  const id = entry.id;

  useEffect(() => {
    if (!isResult || paused) return;
    const start = performance.now();
    const timer = setTimeout(() => remove(id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (performance.now() - start));
    };
  }, [id, isResult, paused, remove]);

  if ("progress" in entry) {
    return (
      <div className={itemClass}>
        <ToastProgressItem progress={entry.progress} />
      </div>
    );
  }

  const { variant, title, message, action } = entry.result;
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      aria-atomic="true"
      className={itemClass}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Alert variant={variant} title={title} message={message} />
      {action && (
        <div className="px-3 pb-3">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              action.run();
              remove(id);
            }}
          >
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
}
