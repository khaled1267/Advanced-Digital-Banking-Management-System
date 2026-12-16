"use client";

import { Toaster } from "sonner";
import { useAppTheme } from "@/lib/theme";

export function ToastProvider() {
  const theme = useAppTheme();

  return (
    <Toaster
      theme={theme}
      position="top-right"
      richColors
      closeButton
      visibleToasts={4}
      duration={4000}
      toastOptions={{
        classNames: {
          toast:
            theme === "dark"
              ? "!border !border-teal-400/20 !bg-[#0A1418]/95 !text-slate-100 !shadow-[0_18px_45px_rgba(2,6,8,0.65)] !backdrop-blur-md"
              : "!border !border-slate-200 !bg-white/95 !text-slate-900 !shadow-[0_14px_34px_rgba(15,23,42,0.12)] !backdrop-blur-md",
          description:
            theme === "dark" ? "!text-slate-300" : "!text-slate-600",
          closeButton:
            theme === "dark"
              ? "!border-white/15 !bg-[#0E1B20] !text-slate-300 hover:!text-white"
              : "!border-slate-200 !bg-slate-50 !text-slate-600 hover:!text-slate-900",
        },
      }}
    />
  );
}
