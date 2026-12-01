import { useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

export type FlyVector =
  | "up"
  | "down"
  | "left"
  | "right"
  | "diagonalLeft"
  | "diagonalRight"
  | "scaleUp";

const VECTOR_OFFSETS: Record<
  FlyVector,
  { x: number; y: number; rotate: number; scale: number }
> = {
  up: { x: 0, y: 42, rotate: 0, scale: 0.96 },
  down: { x: 0, y: -36, rotate: 0, scale: 0.97 },
  left: { x: -48, y: 12, rotate: -1.4, scale: 0.97 },
  right: { x: 48, y: -12, rotate: 1.4, scale: 0.97 },
  diagonalLeft: { x: -42, y: 34, rotate: -2, scale: 0.95 },
  diagonalRight: { x: 46, y: -26, rotate: 2, scale: 0.95 },
  scaleUp: { x: 0, y: 24, rotate: 0, scale: 0.92 },
};

const SPRING_EASE = [0.22, 1, 0.36, 1] as const;

export function IntroDoors({
  triggerKey,
  skip = false,
}: {
  triggerKey?: number;
  skip?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<"closed" | "opening" | "done">(() =>
    reduceMotion || skip ? "done" : "closed",
  );

  useEffect(() => {
    if (reduceMotion || skip) {
      setPhase("done");
      return;
    }
    setPhase("closed");
    const openTimer = window.setTimeout(() => setPhase("opening"), 320);
    const doneTimer = window.setTimeout(() => setPhase("done"), 1220);
    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(doneTimer);
    };
  }, [triggerKey, reduceMotion, skip]);

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          className="intro-curtain"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
        >
          <motion.div
            className="intro-door intro-door-left"
            initial={{ x: "0%" }}
            animate={{ x: phase === "opening" ? "-102%" : "0%" }}
            transition={{ duration: 0.88, ease: SPRING_EASE }}
          >
            <motion.span
              className="intro-door-word"
              initial={{ opacity: 0.92, letterSpacing: "0.08em" }}
              animate={{
                opacity: phase === "opening" ? 0 : 1,
                letterSpacing: phase === "opening" ? "0.22em" : "0.08em",
              }}
              transition={{ duration: 0.55, ease: SPRING_EASE }}
            >
              ЗАПИСЬ
            </motion.span>
          </motion.div>

          <motion.div
            className="intro-door intro-door-right"
            initial={{ x: "0%" }}
            animate={{ x: phase === "opening" ? "102%" : "0%" }}
            transition={{ duration: 0.88, ease: SPRING_EASE }}
          >
            <motion.span
              className="intro-door-word"
              initial={{ opacity: 0.92, letterSpacing: "0.08em" }}
              animate={{
                opacity: phase === "opening" ? 0 : 1,
                letterSpacing: phase === "opening" ? "0.22em" : "0.08em",
              }}
              transition={{ duration: 0.55, ease: SPRING_EASE }}
            >
              БАРБЕР
            </motion.span>
          </motion.div>

          <motion.div
            className="intro-seam-glow"
            initial={{ scaleY: 0, opacity: 0.95 }}
            animate={{
              scaleY: phase === "opening" ? 1 : 0.72,
              opacity: phase === "opening" ? 0 : 0.95,
            }}
            transition={{ duration: 0.45, ease: SPRING_EASE }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Immediate organic entrance for above-the-fold hero elements. */
export function MountFly({
  vector = "up",
  delay = 0,
  className,
  children,
}: {
  vector?: FlyVector;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const offset = VECTOR_OFFSETS[vector];

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        x: offset.x,
        y: offset.y,
        rotate: offset.rotate,
        scale: offset.scale,
      }}
      animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
      transition={{
        duration: 0.85,
        delay,
        ease: SPRING_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

/** Viewport-triggered multi-directional organic fly-in for cards and sections. */
export function ViewportFly({
  vector = "up",
  delay = 0,
  className,
  children,
}: {
  vector?: FlyVector;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const offset = VECTOR_OFFSETS[vector];

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        x: offset.x,
        y: offset.y,
        rotate: offset.rotate,
        scale: offset.scale,
      }}
      whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.78,
        delay,
        ease: SPRING_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}
