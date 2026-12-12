"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { flushSync } from "react-dom";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (triggerEl?: HTMLElement | null) => void;
  setTheme: (next: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

const STORAGE_KEY = "xii-kartini-8-theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");
  const themeRef = useRef<Theme>("light");

  const applyThemeImmediate = useCallback((next: Theme) => {
    themeRef.current = next;
    setThemeState(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
      const initial: Theme = saved === "dark" ? "dark" : "light";
      applyThemeImmediate(initial);
    } catch {
      // ignore storage errors
    }
  }, [applyThemeImmediate]);

  const setTheme = useCallback(
    (next: Theme) => {
      applyThemeImmediate(next);
    },
    [applyThemeImmediate]
  );

  const toggleTheme = useCallback(
    (triggerEl?: HTMLElement | null) => {
      const next: Theme = themeRef.current === "dark" ? "light" : "dark";
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (
        typeof document === "undefined" ||
        typeof docWithTransition.startViewTransition !== "function" ||
        prefersReduced
      ) {
        applyThemeImmediate(next);
        return;
      }

      let x = window.innerWidth / 2;
      let y = window.innerHeight / 2;
      if (triggerEl) {
        const rect = triggerEl.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = docWithTransition.startViewTransition(() => {
        flushSync(() => {
          applyThemeImmediate(next);
        });
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 1100,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {
          // fallback silently if transition is interrupted
        });
    },
    [applyThemeImmediate]
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
