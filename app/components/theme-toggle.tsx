'use client';

import { useTheme } from './theme-provider';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <button
        className="p-2.5 sm:p-3 rounded-full bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700"
        aria-label="Toggle theme"
        disabled
      >
        <span className="text-xl sm:text-2xl">🌙</span>
      </button>
    );
  }

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        toggleTheme();
      }}
      className="p-2.5 sm:p-3 rounded-full bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl active:shadow-md active:scale-95 transition-all duration-300 hover:scale-110 cursor-pointer touch-manipulation"
      aria-label="Toggle theme"
      type="button"
    >
      {theme === 'light' ? (
        <span className="text-xl sm:text-2xl">🌙</span>
      ) : (
        <span className="text-xl sm:text-2xl">☀️</span>
      )}
    </button>
  );
}

