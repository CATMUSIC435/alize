'use client';

import { motion } from 'framer-motion';
import { BougainvilleaAccent } from '@/components/ui/BougainvilleaAccent';

export function FlowerOverlay() {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-0 hidden opacity-70 md:block"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.4, delay: 0.3 }}
    >
      {/* 01: Top-Left surging triple wave burst framing The Concept */}
      <BougainvilleaAccent
        variant="01"
        swayDuration="7.4s"
        className="absolute top-[1%] left-[-4%] w-[38vw] max-w-[460px]"
      />

      {/* 02: Middle-Right mirrored twin ocean swell surging inward */}
      <BougainvilleaAccent
        variant="02"
        swayDuration="8.4s"
        swayDelay="-1.8s"
        className="absolute top-[22%] right-[-4%] w-[40vw] max-w-[480px] -scale-x-100"
      />

      {/* 03: Mid-Left surging triple wave beside the vertical timeline */}
      <BougainvilleaAccent
        variant="03"
        swayDuration="7.8s"
        swayDelay="-2.4s"
        className="absolute top-[54%] left-[-4%] w-[38vw] max-w-[460px]"
      />

      {/* 04: Bottom-Right mirrored twin swell closing the timeline */}
      <BougainvilleaAccent
        variant="04"
        swayDuration="8.8s"
        swayDelay="-3.6s"
        className="absolute right-[-4%] bottom-[3%] w-[40vw] max-w-[480px] -scale-x-100"
      />
    </motion.div>
  );
}
