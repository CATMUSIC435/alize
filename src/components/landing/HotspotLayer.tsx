'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { useUIStore } from '@/store/useUIStore';
import { Hotspot } from './Hotspot';

export function HotspotLayer() {
  const tRaw = useTranslations('Index');
  const { text } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);

  // Fade in only after the hero typography has faded out (past 200px to 340px)
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [200, 340], [0, 1]);

  // Prevent clicks when invisible
  const pointerEvents = useTransform(opacity, (v) => (v > 0.2 ? 'auto' : 'none'));

  // Direct numeric transform for background parallax match
  const y = useTransform(scrollY, [0, 1000], ['0%', '-15%']);

  if (!isIntroComplete) {
    return null;
  }

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-30 h-[120vh] w-full"
      style={{ opacity, pointerEvents, y, willChange: 'transform' }}
    >
      {/* Hotspot 1: Left Architectural Staircase */}
      <Hotspot x="18%" y="44%" title={t('crafted')} description={t('stone_desc')} />

      {/* Hotspot 2: Kitchen Island */}
      <Hotspot x="60%" y="38%" title={t('crafted')} description={t('stone_desc')} />

      {/* Hotspot 3: Sunlit Outdoor Terrace */}
      <Hotspot x="82%" y="48%" title={t('crafted')} description={t('stone_desc')} />
    </motion.div>
  );
}
