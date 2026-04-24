"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  disabled,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea up to 6 lines.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, [value]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim() || disabled) return;
        onSubmit();
      }}
      className="flex items-end gap-2 rounded-xl border border-theme-hair bg-theme-surface p-2"
    >
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (!value.trim() || disabled) return;
            onSubmit();
          }
        }}
        rows={1}
        placeholder={placeholder ?? "ask anything…"}
        className="flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-theme-subtle"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className={cn(
          "shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-opacity",
          disabled || !value.trim()
            ? "bg-theme-text/10 text-theme-subtle"
            : "bg-theme-text text-theme-bg hover:opacity-85",
        )}
      >
        send
      </button>
    </form>
  );
}
