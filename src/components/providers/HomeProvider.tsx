'use client';

import type { ReactNode } from 'react';
import { createContext, useContext } from 'react';
import type { HomeContent } from '@/data/home';
import { DEFAULT_HOME_CONTENT } from '@/data/home';

const HomeContext = createContext<HomeContent>(DEFAULT_HOME_CONTENT);

export function HomeProvider(props: { content: HomeContent; children: ReactNode }) {
  return <HomeContext.Provider value={props.content}>{props.children}</HomeContext.Provider>;
}

export function useHomeContent() {
  const content = useContext(HomeContext);

  const text = (key: string, fallback: string): string => {
    const val = content.copy[key];
    return val && val.trim() !== '' ? val : fallback;
  };

  return {
    copy: content.copy,
    media: content.media,
    text,
  };
}
