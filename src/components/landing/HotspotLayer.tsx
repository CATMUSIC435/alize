'use client';

import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { useUIStore } from '@/store/useUIStore';
import { Hotspot } from './Hotspot';

export function HotspotLayer() {
  const tRaw = useTranslations('Index');
  const { text } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
  const [activeHotspotId, setActiveHotspotId] = useState<number | null>(null);
  const [userExplicitlyClosed, setUserExplicitlyClosed] = useState(false);

  // Fade in only after the hero typography has faded out (past 200px to 340px)
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [200, 340], [0, 1]);

  const heroEndRef = useRef(1350);

  useEffect(() => {
    const updateHeroEnd = () => {
      const isMobile = window.innerWidth < 768;
      heroEndRef.current = isMobile ? window.innerHeight * 1.25 : window.innerHeight * 1.5;
    };
    updateHeroEnd();
    window.addEventListener('resize', updateHeroEnd, { passive: true });
    return () => {
      window.removeEventListener('resize', updateHeroEnd);
    };
  }, []);

  // Initial check on mount in case user is already scrolled past the hero typography
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    if (!isIntroComplete) {
      return;
    }
    const currentScroll = window.scrollY;
    if (currentScroll >= 300 && currentScroll < heroEndRef.current) {
      setActiveHotspotId(1);
    }
  }, [isIntroComplete]);

  // Auto-expand Hotspot 1 only after scrolling past the hero typography (latest >= 300).
  // Auto-close when leaving Section 1 or scrolling back up to the hero text (latest < 250).
  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (!useUIStore.getState().isIntroComplete) {
      return;
    }

    const isInHeroSection = latest >= 300 && latest < heroEndRef.current;

    if (isInHeroSection) {
      if (activeHotspotId === null && !userExplicitlyClosed) {
        setActiveHotspotId(1);
      }
    } else {
      if (activeHotspotId !== null) {
        setActiveHotspotId(null);
      }
      // Reset explicit close when scrolling back up so returning downwards shows it again
      if (latest < 250 && userExplicitlyClosed) {
        setUserExplicitlyClosed(false);
      }
    }
  });

  // Prevent clicks when invisible
  const pointerEvents = useTransform(opacity, (v) => (v > 0.2 ? 'auto' : 'none'));

  // Direct numeric transform for background parallax match
  const y = useTransform(scrollY, [0, 1000], ['0%', '-15%']);

  const projectOverview = {
    name: t('project_name'),
    subtitle: t('project_subtitle'),
    specs: [
      { label: t('project_developer_label'), value: t('project_developer_val'), colSpan: 1 },
      { label: t('project_operator_label'), value: t('project_operator_val'), colSpan: 1 },
      { label: t('project_location_label'), value: t('project_location_val'), colSpan: 2 },
      { label: t('project_area_label'), value: t('project_area_val'), colSpan: 1 },
      { label: t('project_scale_label'), value: t('project_scale_val'), colSpan: 1 },
      { label: t('project_handover_label'), value: t('project_handover_val'), colSpan: 1 },
      { label: t('project_total_units_label'), value: t('project_total_units_val'), colSpan: 1 },
      {
        label: t('project_product_types_label'),
        value: t('project_product_types_val'),
        colSpan: 2,
      },
    ],
  };

  if (!isIntroComplete) {
    return null;
  }

  return (
    <motion.div
      className="absolute inset-0 z-30 h-[120vh] w-full"
      style={{ opacity, pointerEvents, y, willChange: 'transform' }}
    >
      {/* Hotspot 1: Left Architectural Staircase - Alizé Project Overview */}
      <Hotspot
        x="18%"
        y="44%"
        overview={projectOverview}
        isOpen={activeHotspotId === 1}
        onHover={() => {
          if (!userExplicitlyClosed) {
            setActiveHotspotId(1);
          }
        }}
        onToggle={() => {
          if (activeHotspotId === 1) {
            setActiveHotspotId(null);
            setUserExplicitlyClosed(true);
          } else {
            setActiveHotspotId(1);
            setUserExplicitlyClosed(false);
          }
        }}
        onClose={() => {
          setActiveHotspotId(null);
          setUserExplicitlyClosed(true);
        }}
      />

      {/* Hotspot 2: Kitchen Island */}
      <Hotspot
        x="60%"
        y="38%"
        title={t('crafted')}
        description={t('stone_desc')}
        onHover={() => {
          setActiveHotspotId(null);
        }}
      />

      {/* Hotspot 3: Sunlit Outdoor Terrace */}
      <Hotspot
        x="82%"
        y="48%"
        title={t('crafted')}
        description={t('stone_desc')}
        onHover={() => {
          setActiveHotspotId(null);
        }}
      />
    </motion.div>
  );
}
