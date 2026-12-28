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
  const activeId = useUIStore((state) => state.activeHotspotId);
  const setActiveId = useUIStore((state) => state.setActiveHotspotId);
  const [isLayerActive, setIsLayerActive] = useState(false);
  const heroEndRef = useRef(1800);

  useEffect(() => {
    const updateHeroEnd = () => {
      const isMobile = window.innerWidth < 768;
      heroEndRef.current = isMobile ? window.innerHeight * 1.85 : window.innerHeight * 2;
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

  // Subtle parallax aligned with ProjectWaveOverview
  const y = useTransform(scrollY, [200, 1000], ['0%', '-3%']);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const inHero = latest >= 200 && latest < heroEndRef.current;
    setIsLayerActive((prev) => (prev === inHero ? prev : inHero));
    if (!inHero && useUIStore.getState().activeHotspotId !== null) {
      setActiveId(null);
    }
  });

  if (!isIntroComplete) {
    return null;
  }

  const hotspots: HotspotItem[] = [
    {
      id: 'facade',
      // Desktop/Tablet: right-side tower facade clear of overview copy & spec strip
      positionClassName: 'md:left-[86%] md:top-[28%] lg:top-[35%]',
      isRightSide: true,
      title: t('crafted'),
      description: t('stone_desc'),
    },
    {
      id: 'loggia',
      // Desktop/Tablet: mid-right balcony wave
      positionClassName: 'md:left-[90%] md:top-[42%] lg:top-[50%]',
      isRightSide: true,
      title: t('hotspot_2_title'),
      description: t('hotspot_2_desc'),
    },
    {
      id: 'sky-pool',
      // Desktop/Tablet: lower-right podium/ocean clear of 2-row tablet spec grid
      positionClassName: 'md:left-[86%] md:top-[56%] lg:top-[65%]',
      isRightSide: true,
      title: t('hotspot_3_title'),
      description: t('hotspot_3_desc'),
    },
  ];

  const activeHotspot = hotspots.find((item) => item.id === activeId) ?? null;

  return (
    <>
      {/* Spatial Floating Beacons: Tablet & Desktop only (mobile uses non-overlapping pills in ProjectWaveOverview) */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-30 hidden h-full w-full md:block"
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
              if (useUIStore.getState().activeHotspotId === item.id) {
                setActiveId(null);
              }
            }}
            onToggle={() => {
              setActiveId(useUIStore.getState().activeHotspotId === item.id ? null : item.id);
            }}
          />
        ))}
      </motion.div>

      {/* Mobile Floating Bottom Card (triggered from ProjectWaveOverview highlight pills) */}
      <AnimatePresence>
        {activeHotspot && (
          <div className="pointer-events-auto absolute inset-0 z-50 flex items-end justify-center p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] md:hidden">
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
