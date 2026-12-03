'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { inter, playfair } from '@/utils/Fonts';

function HotspotCardContent(props: {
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
          className="absolute -top-1 -right-1 z-20 flex h-8 w-8 items-center justify-center rounded-full text-[#151926]/60 transition-colors hover:bg-black/5 hover:text-[#151926]"
        >
          <svg width="15" height="15" viewBox="0 0 14 14" fill="none">
            <path
              d="M1 1L13 13M1 13L13 1"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <h2
          className={`text-xl leading-snug tracking-tight text-[#151926] uppercase sm:text-4xl sm:leading-tight ${playfair.className}`}
        >
          {props.title}
        </h2>
        <p
          className={`mt-4 text-xs leading-[1.6] font-light text-[#2D3346] sm:mt-6 sm:text-[13px] ${inter.className}`}
        >
          {props.description}
        </p>
      </div>
    </>
  );
}

function HotspotBeacon(props: { isCardOpen: boolean }) {
  if (props.isCardOpen) {
    return (
      <motion.div
        key="active-beacon"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.6, opacity: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="relative flex h-10 w-10 items-center justify-center"
      >
        <div className="bg-sand-card absolute inset-0 rounded-full border-2 border-[#151926]/40 shadow-xl" />
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2 2L12 12M2 12L12 2"
            stroke="#151926"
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
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="pointer-events-none absolute flex h-10 w-10 items-center justify-center"
    >
      {[0, 0.6, 1.2].map((delay, index) => (
        <motion.div
          key={`ring-${index}`}
          className="absolute inset-0 rounded-full border border-white/60"
          animate={{ scale: [1, 2.5], opacity: [0.6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay }}
        />
      ))}
      <div className="absolute inset-0 rounded-full border border-white/80 bg-white/5 backdrop-blur-[1px]" />
      <div className="relative z-10 h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_10px_2px_rgba(255,255,255,0.8)]" />
    </motion.div>
  );
}

export function Hotspot(props: { x: string; y: string; title?: string; description?: string }) {
  const [isHovered, setIsHovered] = useState(false);

  const xPercent = Number.parseFloat(props.x) || 0;
  const isRightSide = xPercent > 50;

  return (
    <div
      className="pointer-events-auto absolute z-40"
      style={{ left: props.x, top: props.y, transform: 'translate(-50%, -50%)' }}
      onMouseEnter={() => {
        setIsHovered(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
      }}
    >
      {/* Interaction target (Dot or Active state) */}
      <button
        type="button"
        onClick={() => {
          setIsHovered((prev) => !prev);
        }}
        aria-label={isHovered ? 'Close hotspot' : 'Open hotspot'}
        className="relative flex h-14 w-14 cursor-pointer items-center justify-center focus:outline-none"
      >
        <AnimatePresence mode="wait">
          <HotspotBeacon isCardOpen={isHovered} />
        </AnimatePresence>
      </button>

      {/* Desktop Popup Card */}
      <div className="hidden md:block">
        <AnimatePresence>
          {isHovered && (
            <div
              className={`pointer-events-auto absolute top-1/2 z-50 -translate-y-1/2 ${
                isRightSide ? 'right-10 left-auto' : 'right-auto left-10'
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
                className="bg-sand-card relative flex min-h-[340px] w-[380px] cursor-default flex-col justify-between rounded-sm border border-[#D9CEBD]/90 p-8 shadow-[0_24px_70px_rgba(21,25,38,0.22)]"
              >
                <HotspotCardContent
                  title={props.title}
                  description={props.description}
                  onClose={() => {
                    setIsHovered(false);
                  }}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Card */}
      {isHovered && (
        <div
          className="pointer-events-auto absolute top-[calc(100%+14px)] z-40 block md:hidden"
          style={{
            left: `calc(50vw - ${xPercent}vw + 28px)`,
            transform: 'translateX(-50%)',
            width: 'calc(100vw - 32px)',
            maxWidth: '380px',
          }}
        >
          <div className="bg-sand-card relative flex w-full cursor-default flex-col justify-between rounded-2xl border border-[#D9CEBD]/90 p-3.5 pb-3.5 shadow-[0_20px_50px_rgba(21,25,38,0.25)]">
            <HotspotCardContent
              title={props.title}
              description={props.description}
              onClose={() => {
                setIsHovered(false);
              }}
              isMobile={true}
            />
          </div>
        </div>
      )}
    </div>
  );
}
