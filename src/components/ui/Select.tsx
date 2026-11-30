"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
  searchable?: boolean;
}

export function Select({
  label,
  value,
  onChange,
  options,
  placeholder = "Seleccionar...",
  className,
  triggerClassName,
  searchable,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selectId = useId();

  const isSearchable = searchable ?? options.length > 8;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setQuery("");
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const selectedOption = options.find((o) => o.value === value);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div ref={containerRef} className={cn("relative flex flex-col gap-1.5 w-full", className)}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]"
        >
          {label}
        </label>
      )}

      <button
        id={selectId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[#E7E2DA] bg-white px-3.5 text-left text-sm text-[#1C1917] transition-all duration-200 hover:border-[#C67D53]/70 focus:border-[#C67D53] focus:outline-none focus:ring-2 focus:ring-[#C67D53]/20 cursor-pointer",
          open && "border-[#C67D53] ring-2 ring-[#C67D53]/20",
          triggerClassName
        )}
      >
        <span className={cn("truncate", !selectedOption && "text-[#78716C]")}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#78716C] transition-transform duration-200",
            open && "rotate-180 text-[#C67D53]"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-full left-0 right-0 z-50 mt-1.5 overflow-hidden rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] shadow-2xl"
          >
            {isSearchable && (
              <div className="flex items-center gap-2 border-b border-[#E7E2DA] bg-white px-3 py-2">
                <Search className="h-3.5 w-3.5 text-[#78716C]" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="..."
                  className="w-full bg-transparent text-xs text-[#1C1917] placeholder:text-[#78716C] focus:outline-none"
                />
              </div>
            )}

            <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
              {filteredOptions.length === 0 ? (
                <p className="py-3 text-center text-xs text-[#78716C]">—</p>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer",
                        isSelected
                          ? "bg-[#1C1917] text-[#FAF8F5]"
                          : "text-[#1C1917] hover:bg-[#E7E2DA]/70"
                      )}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#C67D53]" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
