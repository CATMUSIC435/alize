'use client';

import { motion } from 'framer-motion';
import { BougainvilleaAccent } from '@/components/ui/BougainvilleaAccent';

export function FlowerOverlay() {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-0 hidden opacity-80 md:block"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2, delay: 1 }}
    >
      {/* 01: Top-Left corner (Concept Section) */}
      <BougainvilleaAccent
        variant="01"
        swayDuration="7.5s"
        className="absolute top-[1%] left-[1%] w-[50vw] max-w-[600px] -translate-x-[15%] -translate-y-[15%]"
      />

      {/* 02: Middle Right (Between Image and Timeline) */}
      <BougainvilleaAccent
        variant="02"
        swayDuration="8.4s"
        swayDelay="-1.8s"
        className="absolute top-[14%] right-[-4%] w-[50vw] max-w-[750px] translate-x-[20%] rotate-90 md:w-[60vw] lg:top-0"
      />

      <BougainvilleaAccent
        variant="02"
        swayDuration="8.8s"
        swayDelay="-3.2s"
        className="absolute top-[16%] left-[-8%] w-[50vw] max-w-[750px] translate-x-[20%] rotate-90 rotate-x-[-180deg] md:w-[60vw] lg:top-[8%] lg:hidden"
      />

      <BougainvilleaAccent
        variant="03"
        swayDuration="7.8s"
        swayDelay="-2.4s"
        className="absolute top-[52%] left-[-9%] w-[50vw] max-w-[750px] rotate-z-[-40deg] lg:top-[45%]"
      />

      {/* 04: Bottom Left (Timeline end) */}
      <BougainvilleaAccent
        variant="03"
        swayDuration="9s"
        swayDelay="-4.1s"
        className="absolute bottom-[2%] left-0 w-[50vw] max-w-[700px] -translate-x-[20%] -scale-y-100 rotate-180 rotate-y-[-180deg] rotate-z-[-25deg]"
      />
    </motion.div>
  );
}
