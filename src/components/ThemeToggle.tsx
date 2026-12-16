"use client";

import { Moon, Sun } from "lucide-react";
import { toggleAppTheme, useAppTheme } from "@/lib/theme";

type ThemeToggleProps = {
  className?: string;
  showLabel?: boolean;
};

export default function ThemeToggle({
  className = "",
  showLabel = false,
}: ThemeToggleProps) {
  const theme = useAppTheme();
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={() => toggleAppTheme(theme)}
      aria-label={label}
      aria-pressed={!isDark}
      title={label}
      className={`group inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none ${
        isDark
          ? "border-teal-400/25 bg-[#0A1418]/85 text-teal-200 hover:border-cyan-400/50 hover:bg-[#0E1E24] hover:text-cyan-200 focus-visible:outline-cyan-400"
          : "border-slate-300/80 bg-white/90 text-slate-700 shadow-xs hover:border-teal-600/40 hover:bg-slate-50 hover:text-teal-700 focus-visible:outline-teal-600"
      } ${showLabel ? "min-h-10 px-3.5 text-xs font-semibold" : "h-10 w-10"} ${className}`}
    >
      <span className="relative flex h-4 w-4 items-center justify-center">
        {isDark ? (
          <Sun
            size={16}
            className="transition-transform duration-300 group-hover:rotate-45 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
            aria-hidden="true"
          />
        ) : (
          <Moon
            size={16}
            className="transition-transform duration-300 group-hover:-rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
            aria-hidden="true"
          />
        )}
      </span>
      {showLabel && <span>{isDark ? "Light" : "Dark"}</span>}
    </button>
  );
}
