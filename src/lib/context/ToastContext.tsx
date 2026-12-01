"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ToastItem from "./ToastItem";
import type {
  ToastAction,
  ToastEntry,
  ToastProgress,
  ToastResult,
  ToastVariant,
} from "./toastTypes";

const containerClass = [
  "pointer-events-none fixed right-4 top-4 z-[999999] flex w-[340px]",
  "max-w-[calc(100vw-2rem)] flex-col gap-2",
].join(" ");

type ToastApi = {
  notify: (variant: ToastVariant, title: string, message: string, action?: ToastAction) => void;
  startProgress: (progress: ToastProgress) => number;
  updateProgress: (id: number, progress: ToastProgress) => void;
  finishProgress: (id: number, result: ToastResult) => void;
};

const Context = createContext<ToastApi>({
  notify: () => {},
  startProgress: () => 0,
  updateProgress: () => {},
  finishProgress: () => {},
});

export const useToast = () => useContext(Context);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastEntry[]>([]);
  const nextId = useRef(0);

  const notify = useCallback(
    (variant: ToastVariant, title: string, message: string, action?: ToastAction) => {
      const id = ++nextId.current;
      setItems((current) => {
        const duplicate = current.some(
          (entry) =>
            "result" in entry &&
            entry.result.variant === variant &&
            entry.result.title === title &&
            entry.result.message === message &&
            entry.result.action?.run === action?.run,
        );
        return duplicate
          ? current
          : [...current, { id, result: { variant, title, message, action } }];
      });
    },
    [],
  );

  const startProgress = useCallback((progress: ToastProgress) => {
    const id = ++nextId.current;
    setItems((current) => [...current, { id, progress }]);
    return id;
  }, []);

  const updateProgress = useCallback((id: number, progress: ToastProgress) => {
    setItems((current) =>
      current.map((entry) => (entry.id === id && "progress" in entry ? { id, progress } : entry)),
    );
  }, []);

  const finishProgress = useCallback((id: number, result: ToastResult) => {
    setItems((current) =>
      current.map((entry) => (entry.id === id && "progress" in entry ? { id, result } : entry)),
    );
  }, []);

  const remove = useCallback((id: number) => {
    setItems((current) => current.filter((entry) => entry.id !== id));
  }, []);

  const terlihat = [...items.filter((i) => "progress" in i), ...items.filter((i) => "result" in i)];
  return (
    <Context.Provider value={{ notify, startProgress, updateProgress, finishProgress }}>
      {children}
      {items.length > 0 &&
        createPortal(
          <div className={containerClass}>
            {terlihat.slice(0, 3).map((entry) => (
              <ToastItem key={entry.id} entry={entry} remove={remove} />
            ))}
          </div>,
          document.body,
        )}
    </Context.Provider>
  );
}
