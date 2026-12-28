'use client';

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { useUIStore } from '@/store/useUIStore';
import { Hotspot, HotspotCardContent } from './Hotspot';

type HotspotItem = {
  id: string;
  positionClassName: string;
  isRightSide: boolean;
  title: string;
  description: string;
};

export function HotspotLayer() {
  const tRaw = useTranslations('Index');
  const { text } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLayerActive, setIsLayerActive] = useState(false);
  const heroEndRef = useRef(1800);

  useEffect(() => {
    const updateHeroEnd = () => {
      const isMobile = window.innerWidth < 768;
      heroEndRef.current = isMobile ? window.innerHeight * 1.65 : window.innerHeight * 2;
    };
    updateHeroEnd();
    window.addEventListener('resize', updateHeroEnd, { passive: true });
    return () => {
      window.removeEventListener('resize', updateHeroEnd);
    };
  }, []);

  // Fade in only after the hero typography has faded out (past 200px to 340px)
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [200, 340], [0, 1]);
  const pinPointerEvents = useTransform(opacity, (v): 'auto' | 'none' =>
    v > 0.2 ? 'auto' : 'none',
  );

  // Subtle parallax aligned with ProjectWaveOverview so mobile hotspots never drift into specs grid
  const y = useTransform(scrollY, [200, 1000], ['0%', '-5%']);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const inHero = latest >= 200 && latest < heroEndRef.current;
    if (inHero !== isLayerActive) {
      setIsLayerActive(inHero);
    }
    if (!inHero && activeId !== null) {
      setActiveId(null);
    }
  });

  if (!isIntroComplete) {
    return null;
  }

  const hotspots: HotspotItem[] = [
    {
      id: 'facade',
      // Mobile: clear tower band above spec grid; Desktop: right-side tower facade
      positionClassName: 'left-[78%] top-[34%] md:left-[86%] md:top-[35%]',
      isRightSide: true,
      title: t('crafted'),
      description: t('stone_desc'),
    },
    {
      id: 'loggia',
      // Mobile: centered mid-tower above spec grid; Desktop: mid-right balcony wave
      positionClassName: 'left-[48%] top-[42%] md:left-[90%] md:top-[50%]',
      isRightSide: true,
      title: t('hotspot_2_title'),
      description: t('hotspot_2_desc'),
    },
    {
      id: 'sky-pool',
      // Mobile: left coastal horizon above spec grid; Desktop: lower-right podium/ocean
      positionClassName: 'left-[20%] top-[38%] md:left-[86%] md:top-[65%]',
      isRightSide: true,
      title: t('hotspot_3_title'),
      description: t('hotspot_3_desc'),
    },
  ];

  const activeHotspot = hotspots.find((item) => item.id === activeId) ?? null;

  return (
    <>
      <motion.div
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
        style={{ opacity, y, willChange: 'transform' }}
      >
        {hotspots.map((item) => (
          <Hotspot
            key={item.id}
            positionClassName={item.positionClassName}
            isRightSide={item.isRightSide}
            isOpen={activeId === item.id}
            isActive={isLayerActive}
            pointerEvents={pinPointerEvents}
            title={item.title}
            description={item.description}
            onOpen={() => {
              setActiveId(item.id);
            }}
            onClose={() => {
              setActiveId((prev) => (prev === item.id ? null : prev));
            }}
            onToggle={() => {
              setActiveId((prev) => (prev === item.id ? null : item.id));
            }}
          />
        ))}
      </motion.div>

      {/* Mobile Floating Bottom Card (never clipped by overflow-hidden or colliding with specs) */}
      <AnimatePresence>
        {activeHotspot && (
          <div className="pointer-events-auto absolute inset-0 z-50 flex items-end justify-center p-4 pb-6 md:hidden">
            <motion.button
              type="button"
              aria-label="Close hotspot backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                setActiveId(null);
              }}
              className="absolute inset-0 bg-[#0D2D40]/40 backdrop-blur-[2px]"
            />
            <motion.div
              key={activeHotspot.id}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.96 }}
              transition={{ type: 'spring', damping: 26, stiffness: 260 }}
              className="bg-sand-card relative z-10 w-full max-w-[380px] rounded-2xl border border-[#D9CEBD]/90 p-5 shadow-[0_20px_50px_rgba(21,25,38,0.32)]"
            >
              <HotspotCardContent
                title={activeHotspot.title}
                description={activeHotspot.description}
                onClose={() => {
                  setActiveId(null);
                }}
                isMobile={true}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
