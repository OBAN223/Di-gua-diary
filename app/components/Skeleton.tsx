'use client';

import { motion } from 'framer-motion';

/** A single skeleton media card with paw-print decoration */
export function MediaCardSkeleton() {
  // Generate a random aspect ratio to mimic real masonry cards
  const ratios = ['aspect-[3/4]', 'aspect-[4/3]', 'aspect-[1/1]', 'aspect-[4/5]', 'aspect-[2/3]'];
  const ratio = ratios[Math.floor(Math.random() * ratios.length)];

  return (
    <div className="rounded-3xl overflow-hidden bg-white/60 shadow-card">
      {/* Image placeholder */}
      <div className={`${ratio} bg-warm-gray-light/10 relative overflow-hidden`}>
        {/* Shimmer effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          animate={{ x: ['-200%', '200%'] }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        {/* Paw print icon centered */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            className="text-3xl select-none"
            animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
          >
            🐾
          </motion.div>
        </div>
      </div>
      {/* Text placeholders */}
      <div className="p-4 space-y-2.5">
        <div className="h-3.5 bg-warm-gray-light/10 rounded-full w-3/4" />
        <div className="flex gap-2">
          <div className="h-5 bg-warm-gray-light/10 rounded-full w-14" />
          <div className="h-5 bg-warm-gray-light/10 rounded-full w-12" />
        </div>
      </div>
    </div>
  );
}

/** Grid of skeleton cards for initial page load */
export function MediaGallerySkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="masonry-grid sm:columns-2 lg:columns-2 xl:columns-3">
      {Array.from({ length: count }).map((_, i) => (
        <MediaCardSkeleton key={i} />
      ))}
    </div>
  );
}
