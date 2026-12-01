export type ToastVariant = "success" | "error" | "warning" | "info";

export type ToastAction = {
  label: string;
  run: () => void;
};

export type ToastResult = {
  variant: ToastVariant;
  title: string;
  message: string;
  action?: ToastAction;
};

export type ToastProgress = {
  title: string;
  message: string;
  percent: number | null;
  cancel: () => void;
};

export type ToastEntry =
  { id: number; result: ToastResult } | { id: number; progress: ToastProgress };
