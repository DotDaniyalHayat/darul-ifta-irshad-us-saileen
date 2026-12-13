/**
 * Apple iOS / visionOS Motion Design Engine & Liquid Glass 2.0 Interaction Primitives
 * Calibrated spring physics, pointer-reactive specular refraction, tactile press mechanics,
 * and accessibility-first reduced-motion compliance.
 */
import {
  createElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type HTMLMotionProps,
  type Transition,
} from "framer-motion";

/** Calibrated Apple easing curves & spring physics (zero excessive bounce). */
export const APPLE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const APPLE_SPRING_TACTILE: Transition = {
  type: "spring",
  stiffness: 520,
  damping: 32,
  mass: 0.72,
};

export const APPLE_SPRING_GENTLE: Transition = {
  type: "spring",
  stiffness: 340,
  damping: 30,
  mass: 0.88,
};

export const APPLE_SPRING_SHEET: Transition = {
  type: "spring",
  stiffness: 370,
  damping: 34,
  mass: 0.85,
};

export const APPLE_VIEWPORT = {
  once: true,
  amount: 0.12,
} as const;

export const APPLE_PRESS_BUTTON = {
  whileHover: { y: -1.5, scale: 1.012 },
  whileTap: { scale: 0.968, y: 1 },
  transition: APPLE_SPRING_TACTILE,
};

export const APPLE_PRESS_ICON = {
  whileHover: { scale: 1.06, y: -1 },
  whileTap: { scale: 0.92 },
  transition: APPLE_SPRING_TACTILE,
};

/**
 * Lightweight pointer-tracked specular light hook.
 * Updates CSS custom properties (--pointer-x, --pointer-y) via requestAnimationFrame
 * strictly on pointer hover inside fine-pointer devices, with automatic reduced-motion guard.
 */
export function useSpecularPointer<T extends HTMLElement = HTMLDivElement>() {
  const elementRef = useRef<T>(null);
  const frameRef = useRef<number | null>(null);
  const [canTrack, setCanTrack] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCanTrack(finePointer && !reduced);

    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  const onMouseMove = useCallback(
    (event: ReactMouseEvent<T>) => {
      if (!canTrack || !elementRef.current) return;
      const el = elementRef.current;
      const clientX = event.clientX;
      const clientY = event.clientY;

      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
      frameRef.current = window.requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((clientX - rect.left) / rect.width) * 100;
        const y = ((clientY - rect.top) / rect.height) * 100;
        el.style.setProperty("--pointer-x", `${x.toFixed(1)}%`);
        el.style.setProperty("--pointer-y", `${y.toFixed(1)}%`);
        el.style.setProperty("--pointer-active", "1");
      });
    },
    [canTrack],
  );

  const onMouseLeave = useCallback(() => {
    if (!elementRef.current) return;
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    elementRef.current.style.setProperty("--pointer-active", "0");
  }, []);

  return {
    ref: elementRef,
    handlers: canTrack ? { onMouseMove, onMouseLeave } : {},
  };
}

/**
 * Interactive Liquid Glass 2.0 Surface with pointer-tracked specular light
 * and optional calm lift / physical press feedback.
 */
interface LiquidGlassSurfaceProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  variant?: "light" | "dark" | "strong";
  interactive?: boolean;
  specular?: boolean;
  className?: string;
}

export function LiquidGlassSurface({
  children,
  variant = "light",
  interactive = true,
  specular = true,
  className = "",
  style,
  ...rest
}: LiquidGlassSurfaceProps) {
  const prefersReducedMotion = useReducedMotion();
  const { ref, handlers } = useSpecularPointer<HTMLDivElement>();

  const baseClass =
    variant === "dark"
      ? "liquid-glass-dark"
      : variant === "strong"
      ? "liquid-glass-strong"
      : "liquid-glass";

  return createElement(
    motion.div as any,
    {
      ref,
      ...handlers,
      whileHover: interactive && !prefersReducedMotion ? { y: -3 } : undefined,
      whileTap: interactive && !prefersReducedMotion ? { scale: 0.992, y: -1 } : undefined,
      transition: APPLE_SPRING_GENTLE,
      className: `${baseClass} ${specular ? "liquid-specular-track" : ""} ${className}`,
      style: style as CSSProperties,
      ...rest,
    },
    children
  );
}

/**
 * Tactile physics-based button matching Apple iOS button compression & spring recovery.
 */
interface TactileButtonProps extends HTMLMotionProps<"button"> {
  children: ReactNode;
  className?: string;
}

export function TactileButton({ children, className = "", disabled, ...rest }: TactileButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <motion.button
      whileHover={!disabled && !prefersReducedMotion ? { y: -1.5, scale: 1.012 } : undefined}
      whileTap={!disabled && !prefersReducedMotion ? { scale: 0.968, y: 1 } : undefined}
      transition={APPLE_SPRING_TACTILE}
      disabled={disabled}
      className={`apple-press-btn ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

/**
 * Scroll-triggered calm section/card entrance without hiding critical content on SSR or reduced motion.
 */
export function AppleScrollReveal({
  children,
  delay = 0,
  y = 18,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={APPLE_VIEWPORT}
      transition={{ duration: 0.44, delay, ease: APPLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Apple Native Modal / Sheet Wrapper with layered backdrop blur,
 * spring entrance, and mobile bottom-sheet presentation.
 */
export function AppleSheetModal({
  isOpen,
  onClose,
  children,
  maxWidthClass = "max-w-2xl",
  dir = "ltr",
  ariaLabel,
  mobileBottomSheet = true,
}: {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  maxWidthClass?: string;
  dir?: "ltr" | "rtl";
  ariaLabel?: string;
  mobileBottomSheet?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className={`fixed inset-0 z-50 flex justify-center ${
            mobileBottomSheet ? "items-end sm:items-center sm:p-6 md:p-10" : "items-center p-4 sm:p-6 md:p-10"
          }`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: "easeOut" }}
            onClick={onClose}
            className="fixed inset-0 bg-[#051122]/72 backdrop-blur-md"
          />

          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.965, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 20 }}
            transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_SHEET}
            className={`relative z-10 w-full ${maxWidthClass} ${
              mobileBottomSheet ? "rounded-t-3xl sm:rounded-3xl" : "rounded-3xl"
            } overflow-hidden`}
            dir={dir}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
          >
            {mobileBottomSheet && (
              <div className="flex justify-center pt-2.5 pb-1 sm:hidden" aria-hidden="true">
                <span className="h-1.5 w-10 rounded-full bg-current opacity-20" />
              </div>
            )}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
