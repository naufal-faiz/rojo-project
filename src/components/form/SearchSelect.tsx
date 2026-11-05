"use client";
import { useId, useState } from "react";
import SearchSelectList, { SearchOption } from "./SearchSelectList";

// Kelas input pencarian
const searchInputClass = [
  "h-9 w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm leading-5",
  "text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300",
  "focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700",
  "dark:bg-gray-900 dark:text-white/90",
].join(" ");

export default function SearchSelect({
  options,
  value,
  onChange,
  placeholder,
  allowCustom = false,
}: {
  options: SearchOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  allowCustom?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const filtered = options.filter((o) =>
    `${o.label} ${o.description ?? ""}`.toLowerCase().includes(query.toLowerCase()),
  );
  const choose = (option: SearchOption) => {
    onChange(option.value);
    setOpen(false);
    setQuery("");
    setActive(-1);
  };
  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <input
        role="combobox"
        aria-label={placeholder}
        aria-expanded={open}
        aria-controls={id}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
        value={open ? query : (options.find((o) => o.value === value)?.label ?? value)}
        placeholder={placeholder}
        onFocus={() => {
          setOpen(true);
          setQuery("");
          setActive(-1);
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(-1);
          onChange(allowCustom ? e.target.value : "");
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.stopPropagation();
            setOpen(false);
          }
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((i) => Math.min(i + 1, filtered.length - 1));
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(0, i - 1));
          }
          if (e.key === "Enter" && open && filtered[active]) {
            e.preventDefault();
            choose(filtered[active]);
          }
        }}
        className={searchInputClass}
      />
      {open && (
        <SearchSelectList
          id={id}
          options={filtered}
          value={value}
          active={active}
          onChoose={choose}
          allowCustom={allowCustom}
        />
      )}
    </div>
  );
}
