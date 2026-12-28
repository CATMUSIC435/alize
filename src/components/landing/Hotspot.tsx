'use client';

import type { MotionValue } from 'framer-motion';
import { AnimatePresence, motion } from 'framer-motion';
import { inter, playfair } from '@/utils/Fonts';

export function HotspotCardContent(props: {
  title?: string;
  description?: string;
  onClose: () => void;
  isMobile?: boolean;
}) {
  return (
    <>
      {/* Inner Decorative Border */}
      {props.isMobile ? (
        <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#C5B49C]/50" />
      ) : (
        <div
          className="pointer-events-none absolute inset-2 bg-[#C5B49C]/50 sm:inset-3"
          style={{
            clipPath:
              'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)',
          }}
        >
          <div
            className="bg-sand-card absolute inset-[1px]"
            style={{
              clipPath:
                'polygon(15px 0, calc(100% - 15px) 0, 100% 15px, 100% calc(100% - 15px), calc(100% - 15px) 100%, 15px 100%, 0 calc(100% - 15px), 0 15px)',
            }}
          />
        </div>
      )}

      <div className="relative z-10 flex h-full flex-col justify-between">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            props.onClose();
          }}
          aria-label="Close"
          className="group/close absolute -top-2 -right-2 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[#0D2D40]/70 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#0D2D40]/8 hover:text-[#0D2D40] active:scale-90"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 14 14"
            fill="none"
            className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/close:rotate-90"
          >
            <path
              d="M1 1L13 13M1 13L13 1"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <h2
          className={`pr-8 text-lg leading-snug tracking-[0.02em] text-[#0D2D40] uppercase sm:text-3xl sm:leading-tight md:text-4xl ${playfair.className}`}
        >
          {props.title}
        </h2>
        <p
          className={`mt-3 text-xs leading-[1.7] font-normal text-[#0D2D40]/85 sm:mt-5 sm:text-[13.5px] ${inter.className}`}
        >
          {props.description}
        </p>
      </div>
    </>
  );
}

export function HotspotBeacon(props: { isCardOpen: boolean; isActive: boolean }) {
  if (props.isCardOpen) {
    return (
      <motion.div
        key="active-beacon"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.6, opacity: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="relative flex h-8 w-8 items-center justify-center md:h-10 md:w-10"
      >
        <div className="bg-sand-card absolute inset-0 rounded-full border-2 border-[#0D2D40]/35 shadow-xl" />
        <svg
          width="13"
          height="13"
          viewBox="0 0 14 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2 2L12 12M2 12L12 2"
            stroke="#0D2D40"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>
    );
  }

  return (
    <motion.div
      key="dot"
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.5, opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none absolute flex h-7 w-7 items-center justify-center md:h-10 md:w-10"
    >
      {props.isActive &&
        [0, 0.7, 1.4].map((delay, index) => (
          <motion.div
            key={`ring-${index}`}
            className="absolute inset-0 rounded-full border border-[#B2D4CD]/80"
            animate={{ scale: [1, 2.05], opacity: [0.68, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut', delay }}
          />
        ))}
      <div className="absolute inset-0 rounded-full border border-[#F0EBE1]/85 bg-[#0D2D40]/42 transition-[transform,border-color] duration-300 group-hover/pin:scale-110 group-hover/pin:border-[#B2D4CD]" />
      <div className="relative z-10 h-2 w-2 rounded-full bg-[#F0EBE1] shadow-[0_0_10px_2px_rgba(178,212,205,0.9)] md:h-2.5 md:w-2.5 md:shadow-[0_0_12px_3px_rgba(178,212,205,0.9)]" />
    </motion.div>
  );
}

export function Hotspot(props: {
  positionClassName: string;
  isRightSide?: boolean;
  isOpen: boolean;
  isActive: boolean;
  pointerEvents: MotionValue<'auto' | 'none'>;
  title?: string;
  description?: string;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
}) {
  const isRightSide = props.isRightSide ?? true;
  const fallbackLabel = props.isOpen ? 'Close hotspot' : 'Open hotspot';
  const ariaLabel = props.title ?? fallbackLabel;

  return (
    <motion.div
      style={{ pointerEvents: props.pointerEvents }}
      className={`absolute -translate-x-1/2 -translate-y-1/2 ${
        props.isOpen ? 'z-50' : 'z-40'
      } ${props.positionClassName}`}
      onMouseEnter={() => {
        if (typeof window !== 'undefined' && window.innerWidth >= 768) {
          props.onOpen();
        }
      }}
      onMouseLeave={() => {
        if (typeof window !== 'undefined' && window.innerWidth >= 768) {
          props.onClose();
        }
      }}
    >
      {/* Interaction target (44px+ touch area on mobile, 56px on desktop) */}
      <motion.button
        type="button"
        tabIndex={props.isActive ? 0 : -1}
        aria-hidden={!props.isActive}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        onClick={props.onToggle}
        aria-expanded={props.isOpen}
        aria-label={ariaLabel}
        className="group/pin relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B2D4CD] md:h-14 md:w-14"
      >
        <AnimatePresence mode="wait">
          <HotspotBeacon isCardOpen={props.isOpen} isActive={props.isActive} />
        </AnimatePresence>
      </motion.button>

      {/* Desktop Popup Card */}
      <div className="hidden md:block">
        <AnimatePresence>
          {props.isOpen && (
            <div
              className={`pointer-events-auto absolute top-1/2 z-50 -translate-y-1/2 ${
                isRightSide ? 'right-12 left-auto' : 'right-auto left-12'
              }`}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 12 }}
                transition={{
                  type: 'spring',
                  damping: 26,
                  stiffness: 240,
                  mass: 0.8,
                }}
                className="bg-sand-card relative flex min-h-[300px] w-[380px] cursor-default flex-col justify-between rounded-sm border border-[#D9CEBD]/90 p-8 shadow-[0_24px_70px_rgba(21,25,38,0.22)]"
              >
                <HotspotCardContent
                  title={props.title}
                  description={props.description}
                  onClose={props.onClose}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
