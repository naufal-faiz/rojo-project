"use client";
import type React from "react";
import { useEffect, useRef } from "react";

// Kelas panel dropdown
const dropdownClass =
  "absolute z-40  right-0 mt-2  rounded-xl border border-gray-200 bg-white  " +
  "shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark";

interface DropdownProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
  isOpen,
  onClose,
  children,
  className = "",
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const parent = dropdownRef.current?.parentElement;
      if (parent && event.target instanceof Node && !parent.contains(event.target)) onClose();
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      dropdownRef.current?.parentElement
        ?.querySelector<HTMLButtonElement>(".dropdown-toggle")
        ?.focus();
      onClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div ref={dropdownRef} className={dropdownClass + " " + className}>
      {children}
    </div>
  );
};
