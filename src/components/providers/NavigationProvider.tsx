'use client';

import { MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';
import { createContext, useContext } from 'react';
import type { NavigationConfig } from '@/data/navigation';
import { getDefaultNavigation } from '@/data/navigation';

const NavigationContext = createContext<NavigationConfig | null>(null);

export function NavigationProvider(props: { navigation: NavigationConfig; children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <NavigationContext.Provider value={props.navigation}>
        {props.children}
      </NavigationContext.Provider>
    </MotionConfig>
  );
}

export function useNavigation(fallbackLocale = 'vi'): NavigationConfig {
  const ctx = useContext(NavigationContext);
  if (ctx) {
    return ctx;
  }
  return getDefaultNavigation(fallbackLocale);
}
