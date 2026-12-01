import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import type { ToastProgress } from "./toastTypes";

const trackClass = [
  "h-2 w-full min-w-0 appearance-none overflow-hidden rounded-full bg-blue-light-100",
  "[&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:rounded-full",
  "[&::-webkit-progress-value]:bg-blue-light-600 [&::-moz-progress-bar]:bg-blue-light-600",
  "dark:bg-gray-700 dark:[&::-webkit-progress-value]:bg-blue-light-400",
  "dark:[&::-moz-progress-bar]:bg-blue-light-400",
].join(" ");

export default function ToastProgressItem({ progress }: { progress: ToastProgress }) {
  const { title, message, cancel, percent } = progress;
  const value = percent === null ? undefined : Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <Alert variant="info" title={title} message={message} messageClassName="truncate">
      <div className="mt-3 flex items-end gap-3">
        <div className="grid min-w-0 flex-1 gap-1.5 pb-1">
          <span
            aria-hidden="true"
            className="text-right text-xs font-semibold tabular-nums text-gray-700 dark:text-gray-200"
          >
            {value === undefined ? "Menyimpan ke Drive…" : `${value}%`}
          </span>
          <progress
            className={trackClass + (value === undefined ? " motion-safe:animate-pulse" : "")}
            value={value}
            max={100}
            aria-label={value === undefined ? "Menyimpan ke Drive" : title}
          />
        </div>
        <Button
          size="sm"
          variant="outline"
          className="shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-brand-500"
          onClick={cancel}
        >
          Batal
        </Button>
      </div>
    </Alert>
  );
}
