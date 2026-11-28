import { motion } from 'motion/react';

interface ApplicationSparkBurstProps {
  /** Unique key or submission ID to replay the spark burst per submission */
  burstKey: string;
  /** 'stage' renders a fuller celebratory burst for the centered confirmation hero */
  variant?: 'badge' | 'stage';
}

const SPARK_RAYS = Array.from({ length: 18 }, (_, idx) => {
  const angleDeg = idx * (360 / 18) + (idx % 2 === 0 ? -4 : 5);
  const rad = (angleDeg * Math.PI) / 180;
  const baseDistance = idx % 3 === 0 ? 74 : idx % 2 === 0 ? 58 : 44;
  return {
    id: idx,
    angleDeg,
    tx: Math.round(Math.cos(rad) * baseDistance),
    ty: Math.round(Math.sin(rad) * baseDistance),
    delay: (idx % 5) * 0.035,
    shape: idx % 3 === 0 ? 'star' : idx % 3 === 1 ? 'ray' : 'dot',
    color:
      idx % 4 === 0
        ? '#DFB44A'
        : idx % 4 === 1
          ? '#F6D77E'
          : idx % 4 === 2
            ? '#10B981'
            : '#0B1B34',
  };
});

const CONFETTI_RIBBONS = [
  { id: 'c1', x0: -10, x1: -118, y1: -44, rot: -58, color: '#DFB44A', delay: 0.04 },
  { id: 'c2', x0: 10, x1: 118, y1: -42, rot: 62, color: '#10B981', delay: 0.06 },
  { id: 'c3', x0: -6, x1: -92, y1: 38, rot: -110, color: '#F5D072', delay: 0.1 },
  { id: 'c4', x0: 6, x1: 96, y1: 34, rot: 115, color: '#C89524', delay: 0.08 },
  { id: 'c5', x0: -4, x1: -66, y1: -64, rot: -32, color: '#34D399', delay: 0.12 },
  { id: 'c6', x0: 4, x1: 68, y1: -62, rot: 36, color: '#DFB44A', delay: 0.14 },
  { id: 'c7', x0: -12, x1: -136, y1: 6, rot: -84, color: '#0B1B34', delay: 0.07 },
  { id: 'c8', x0: 12, x1: 136, y1: 8, rot: 82, color: '#F5D072', delay: 0.09 },
];

/**
 * Celebratory radial spark burst, diamond glints, expanding gold/emerald shockwave
 * rings, and floating confetti ribbons triggered upon successful application
 * submission or member registration.
 */
export function ApplicationSparkBurst({
  burstKey,
  variant = 'stage',
}: ApplicationSparkBurstProps) {
  const scaleFactor = variant === 'stage' ? 1 : 0.72;

  return (
    <div
      key={burstKey}
      data-testid="application-spark-burst"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {/* Warm luminous radial glow behind the badge */}
      <motion.span
        initial={{ scale: 0.4, opacity: 0.85 }}
        animate={{ scale: 2.2 * scaleFactor, opacity: 0 }}
        transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-1/2 left-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#DFB44A]/35 blur-md"
      />

      {/* Expanding gold & emerald shockwave rings */}
      <motion.span
        initial={{ scale: 0.5, opacity: 0.95 }}
        animate={{ scale: 2.6 * scaleFactor, opacity: 0 }}
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-1/2 left-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#DFB44A]"
      />
      <motion.span
        initial={{ scale: 0.55, opacity: 0.8 }}
        animate={{ scale: 2.15 * scaleFactor, opacity: 0 }}
        transition={{ duration: 0.82, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-1/2 left-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-emerald-400"
      />

      {/* Radial spark rays, 4-point diamond stars & luminous dots */}
      {SPARK_RAYS.map((spark) => (
        <motion.span
          key={spark.id}
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
          animate={{
            x: Math.round(spark.tx * scaleFactor),
            y: Math.round(spark.ty * scaleFactor),
            scale: [0.35, 1.3, 0.25],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: 1.05,
            delay: spark.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          {spark.shape === 'star' ? (
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              className="drop-shadow-[0_0_6px_rgba(223,180,74,0.85)]"
            >
              <path
                d="M7 0L8.6 5.4L14 7L8.6 8.6L7 14L5.4 8.6L0 7L5.4 5.4L7 0Z"
                fill={spark.color}
              />
            </svg>
          ) : spark.shape === 'ray' ? (
            <span
              className="block h-3 w-0.5 rounded-full shadow-[0_0_6px_rgba(223,180,74,0.75)]"
              style={{
                backgroundColor: spark.color,
                transform: `rotate(${spark.angleDeg + 90}deg)`,
              }}
            />
          ) : (
            <span
              className="block h-1.5 w-1.5 rounded-full shadow-[0_0_5px_rgba(223,180,74,0.75)]"
              style={{ backgroundColor: spark.color }}
            />
          )}
        </motion.span>
      ))}

      {/* Celebratory floating confetti ribbons for full stage variant */}
      {variant === 'stage' &&
        CONFETTI_RIBBONS.map((ribbon) => (
          <motion.span
            key={ribbon.id}
            initial={{ x: ribbon.x0, y: 0, rotate: 0, scale: 0.4, opacity: 0 }}
            animate={{
              x: [ribbon.x0, ribbon.x1],
              y: [0, ribbon.y1, ribbon.y1 + 26],
              rotate: [0, ribbon.rot, ribbon.rot * 1.45],
              scale: [0.4, 1.05, 0.85],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: 1.35,
              delay: ribbon.delay,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute top-1/2 left-1/2 h-2.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-[2px]"
            style={{ backgroundColor: ribbon.color }}
          />
        ))}

      {/* Persistent ambient golden stars flanking the celebration badge */}
      <motion.svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        initial={{ scale: 0, rotate: -25, opacity: 0 }}
        animate={{
          scale: [0, 1.2, 0.92, 1.12, 0.92],
          rotate: [0, 18, 0],
          opacity: [0, 1, 0.85, 1, 0.85],
        }}
        transition={{
          duration: 2.4,
          repeat: Infinity,
          repeatDelay: 1.2,
          ease: 'easeInOut',
        }}
        className="absolute -top-2.5 -right-2.5 drop-shadow-[0_0_8px_rgba(223,180,74,0.9)]"
      >
        <path
          d="M8 0.5L9.8 6.2L15.5 8L9.8 9.8L8 15.5L6.2 9.8L0.5 8L6.2 6.2L8 0.5Z"
          fill="#DFB44A"
        />
      </motion.svg>

      {variant === 'stage' && (
        <motion.svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          initial={{ scale: 0, rotate: 20, opacity: 0 }}
          animate={{
            scale: [0, 1.15, 0.85, 1.05, 0.85],
            rotate: [0, -16, 0],
            opacity: [0, 0.95, 0.7, 0.95, 0.7],
          }}
          transition={{
            duration: 2.6,
            delay: 0.35,
            repeat: Infinity,
            repeatDelay: 1.4,
            ease: 'easeInOut',
          }}
          className="absolute -bottom-1.5 -left-2.5 drop-shadow-[0_0_6px_rgba(16,185,129,0.75)]"
        >
          <path
            d="M6 0L7.4 4.6L12 6L7.4 7.4L6 12L4.6 7.4L0 6L4.6 4.6L6 0Z"
            fill="#10B981"
          />
        </motion.svg>
      )}
    </div>
  );
}
