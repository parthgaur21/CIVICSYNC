import React from "react";
import { useTheme } from "./ThemeContext";
import { Sun, Moon } from "lucide-react";
import { motion } from "motion/react";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className="relative flex items-center justify-between bg-slate-200 dark:bg-white/10 border border-black/10 dark:border-white/5 rounded-full p-1 w-16 h-8 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all duration-300 hover:scale-105 group"
      aria-label="Toggle visual theme"
    >
      {/* Sliding Glow indicator */}
      <motion.div
        className="absolute w-6 h-6 rounded-full bg-white dark:bg-emerald-500 shadow-md flex items-center justify-center glow-emerald dark:shadow-emerald-500/30"
        layout
        transition={{
          type: "spring",
          stiffness: 500,
          damping: 30,
        }}
        animate={{
          x: theme === "dark" ? 32 : 0,
        }}
      />

      {/* Sun Icon */}
      <div className="z-10 flex items-center justify-center w-6 h-6 pl-0.5 text-amber-500 group-hover:rotate-12 transition duration-300">
        <Sun className="w-4 h-4" />
      </div>

      {/* Moon Icon */}
      <div className="z-10 flex items-center justify-center w-6 h-6 pr-0.5 text-purple-400 dark:text-purple-300 group-hover:-rotate-12 transition duration-300">
        <Moon className="w-4 h-4" />
      </div>
    </button>
  );
}
