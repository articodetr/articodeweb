"use client"

import { useRef, useCallback } from "react"
import { flushSync } from "react-dom"

import { Moon, Sun } from "lucide-react"

import { motion, AnimatePresence } from "framer-motion"

import { GlassButton } from "@/components/ui/glass-button"
import { useTheme } from "@/theme"
import { THEME_STORAGE_KEY } from "@/theme/ThemeContext"

type AnimatedThemeTogglerProps = {
  className?: string
  ariaLabel?: string
  title?: string
}

export const AnimatedThemeToggler = ({
  className,
  ariaLabel = "Switch theme",
  title,
}: AnimatedThemeTogglerProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const { theme, setTheme } = useTheme()
  const darkMode = theme === "dark"

  const onToggle = useCallback(async () => {
    if (!buttonRef.current) return

    const applyThemeChange = () => {
      flushSync(() => {
        const toggled = !darkMode
        const nextTheme = toggled ? "dark" : "light"
        setTheme(nextTheme)
        document.documentElement.classList.remove("dark")
        try {
          localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
        } catch {
          /* storage unavailable */
        }
      })
    }

    if (typeof document.startViewTransition !== "function") {
      applyThemeChange()
      return
    }

    await document.startViewTransition(applyThemeChange).ready

    const { left, top, width, height } = buttonRef.current.getBoundingClientRect()
    const centerX = left + width / 2
    const centerY = top + height / 2
    const maxDistance = Math.hypot(
      Math.max(centerX, window.innerWidth - centerX),
      Math.max(centerY, window.innerHeight - centerY)
    )

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${centerX}px ${centerY}px)`,
          `circle(${maxDistance}px at ${centerX}px ${centerY}px)`,
        ],
      },
      {
        duration: 700,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      }
    )
  }, [darkMode, setTheme])

  return (
    <GlassButton
      ref={buttonRef}
      size="icon"
      onClick={onToggle}
      aria-label={ariaLabel}
      title={title ?? ariaLabel}
      className={className}
      type="button"
    >
      <AnimatePresence mode="wait" initial={false}>
        {darkMode ? (
          <motion.span
            key="sun-icon"
            initial={{ opacity: 0, scale: 0.55, rotate: 25 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.55, rotate: -25 }}
            transition={{ duration: 0.28 }}
            className="inline-flex h-5 w-5 items-center justify-center text-current"
          >
            <Sun className="h-[17px] w-[17px]" strokeWidth={2.1} />
          </motion.span>
        ) : (
          <motion.span
            key="moon-icon"
            initial={{ opacity: 0, scale: 0.55, rotate: -25 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.55, rotate: 25 }}
            transition={{ duration: 0.28 }}
            className="inline-flex h-5 w-5 items-center justify-center text-current"
          >
            <Moon className="h-[17px] w-[17px]" strokeWidth={2.1} />
          </motion.span>
        )}
      </AnimatePresence>
    </GlassButton>
  )
}

export default AnimatedThemeToggler
